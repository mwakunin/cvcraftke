import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { cvUnlocks, payments, subscriptions, users } from "@/lib/db/schema";
import type { TestDbModule } from "@/lib/test/db";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  stkPush: vi.fn(),
  stkQuery: vi.fn(),
  sendPaymentSuccess: vi.fn(),
  captureException: vi.fn(),
}));

vi.mock("@/lib/db", async () =>
  (await import("@/lib/test/db")).createTestDb()
);
vi.mock("@/lib/auth/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/arcjet", () => ({
  aj: {
    withRule: () => ({ protect: async () => ({ isDenied: () => false }) }),
  },
  paymentRateLimiter: {},
}));
vi.mock("@/lib/mpesa/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/mpesa/client")>()),
  stkPush: mocks.stkPush,
  stkQuery: mocks.stkQuery,
}));
vi.mock("@/lib/email/notifications", () => ({
  EmailNotifications: { sendPaymentSuccess: mocks.sendPaymentSuccess },
}));
vi.mock("@sentry/nextjs", () => ({ captureException: mocks.captureException }));

import * as dbModule from "@/lib/db";
import { StkPushNotSentError } from "@/lib/mpesa/client";
import { POST as initiate } from "./mpesa/initiate/route";
import { POST as callback } from "./mpesa/callback/[secret]/[paymentId]/route";
import { GET as status } from "./mpesa/status/route";
import { POST as reconcile } from "./reconcile/route";

const { db, reset } = dbModule as unknown as TestDbModule;

const SECRET = "s".repeat(32);
const USER = "user-1";
const CHECKOUT = "ws_CO_1";
const DAY = 24 * 60 * 60 * 1000;

const PAID = { resultCode: 0, resultDesc: "ok" };

function sendCallback(
  paymentId: string,
  {
    code = 0,
    receipt = "RCPT123" as string | null,
    checkoutRequestId = CHECKOUT,
    secret = SECRET,
  } = {}
) {
  return callback(
    new NextRequest("https://app.test/callback", {
      method: "POST",
      body: JSON.stringify({
        Body: {
          stkCallback: {
            CheckoutRequestID: checkoutRequestId,
            ResultCode: code,
            ResultDesc: "desc",
            ...(code === 0 && receipt
              ? {
                  CallbackMetadata: {
                    Item: [
                      // Deliberately wrong: the amount must come from our row.
                      { Name: "Amount", Value: 1 },
                      { Name: "MpesaReceiptNumber", Value: receipt },
                      { Name: "Balance" },
                    ],
                  },
                }
              : {}),
          },
        },
      }),
    }),
    { params: Promise.resolve({ secret, paymentId }) }
  );
}

const poll = (paymentId: string) =>
  status(new NextRequest(`https://app.test/status?paymentId=${paymentId}`)).then(
    (res) => res.json()
  );

const sweep = () =>
  reconcile(
    new NextRequest("https://app.test/reconcile", {
      method: "POST",
      headers: { authorization: "Bearer cron" },
    })
  ).then((res) => res.json());

const startPayment = (planId = "premium") =>
  initiate(
    new NextRequest("https://app.test/initiate", {
      method: "POST",
      body: JSON.stringify({ planId, phone: "0712345678", amount: 1 }),
    })
  );

async function addPayment(values: Partial<typeof payments.$inferInsert> = {}) {
  const [row] = await db
    .insert(payments)
    .values({
      userId: USER,
      checkoutRequestId: CHECKOUT,
      planId: "premium",
      amount: 999,
      phone: "254712345678",
      ...values,
    })
    .returning();
  return row;
}

const daysAgo = (days: number) => new Date(Date.now() - days * DAY);

const getPayment = async (id: string) =>
  (await db.select().from(payments).where(eq(payments.id, id)))[0];

const daysLeft = async () => {
  const [sub] = await db.select().from(subscriptions);
  return sub ? Math.round((sub.endDate!.getTime() - Date.now()) / DAY) : null;
};

beforeEach(async () => {
  vi.resetAllMocks();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});

  process.env.MPESA_CALLBACK_SECRET = SECRET;
  process.env.MPESA_CALLBACK_URL = "https://app.test/callback";
  process.env.MPESA_CONSUMER_KEY = "k";
  process.env.MPESA_CONSUMER_SECRET = "s";
  process.env.MPESA_PASSKEY = "p";
  process.env.MPESA_SHORTCODE = "174379";
  process.env.CRON_SECRET = "cron";

  await reset();
  await db.insert(users).values({
    id: USER,
    name: "Wanjiru",
    email: "wanjiru@example.com",
    emailVerified: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  mocks.getSession.mockResolvedValue({ user: { id: USER } });
});

describe("starting a payment", () => {
  it("records the payment before the phone rings", async () => {
    let rowsWhenPushed = 0;
    mocks.stkPush.mockImplementation(async () => {
      rowsWhenPushed = (await db.select().from(payments)).length;
      return {
        checkoutRequestId: CHECKOUT,
        merchantRequestId: "m",
        customerMessage: "Check your phone",
      };
    });

    const body = await (await startPayment()).json();

    expect(rowsWhenPushed).toBe(1);
    expect(await getPayment(body.paymentId)).toMatchObject({
      status: "pending",
      amount: 999, // the catalog price, not the 1 the client sent
      checkoutRequestId: CHECKOUT,
    });
    expect(mocks.stkPush.mock.calls[0][0].callbackUrl).toBe(
      `https://app.test/callback/${SECRET}/${body.paymentId}`
    );
  });

  it("tries again to save the id it needs for asking Safaricom", async () => {
    mocks.stkPush.mockResolvedValue({
      checkoutRequestId: CHECKOUT,
      merchantRequestId: "m",
      customerMessage: "ok",
    });
    const update = vi.spyOn(db, "update").mockImplementationOnce(() => {
      throw new Error("connection lost");
    });

    const { paymentId } = await (await startPayment()).json();

    update.mockRestore();
    expect((await getPayment(paymentId)).checkoutRequestId).toBe(CHECKOUT);
  });

  it("closes the payment when Safaricom refuses the push", async () => {
    mocks.stkPush.mockRejectedValue(new StkPushNotSentError("rejected"));

    expect((await startPayment()).status).toBe(502);
    expect((await db.select().from(payments))[0].status).toBe("failed");
  });

  it("keeps it open when the push timed out, and the callback settles it", async () => {
    mocks.stkPush.mockRejectedValue(new Error("socket hang up"));

    expect((await startPayment()).status).toBe(502);
    const [row] = await db.select().from(payments);
    expect(row).toMatchObject({ status: "pending", checkoutRequestId: null });

    await sendCallback(row.id);
    expect(await getPayment(row.id)).toMatchObject({
      status: "success",
      checkoutRequestId: CHECKOUT,
      mpesaReceiptNumber: "RCPT123",
    });
    expect(await daysLeft()).toBe(30);
  });
});

describe("the callback", () => {
  it("delivers once however many times Safaricom sends it", async () => {
    const { id } = await addPayment();

    for (let i = 0; i < 3; i++) await sendCallback(id);

    expect(await daysLeft()).toBe(30);
    expect(mocks.sendPaymentSuccess).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["a wrong secret", { secret: "x".repeat(32) }, 404],
    ["another payment's CheckoutRequestID", { checkoutRequestId: "ws_CO_2" }, 200],
  ])("grants nothing for %s", async (_name, overrides, expected) => {
    const { id } = await addPayment();

    expect((await sendCallback(id, overrides)).status).toBe(expected);
    expect((await getPayment(id)).status).toBe("pending");
    expect(await daysLeft()).toBeNull();
  });

  it("acknowledges an unknown payment, a malformed id, and a junk body", async () => {
    expect((await sendCallback(crypto.randomUUID())).status).toBe(200);
    expect((await sendCallback("not-a-uuid")).status).toBe(200);

    const junk = await callback(
      new NextRequest("https://app.test/callback", { method: "POST", body: "{" }),
      { params: Promise.resolve({ secret: SECRET, paymentId: "x" }) }
    );
    expect(junk.status).toBe(200);
  });

  it("grants nothing for a cancelled prompt, but honours money that comes later", async () => {
    const { id } = await addPayment();

    await sendCallback(id, { code: 1032 });
    expect((await getPayment(id)).status).toBe("cancelled");
    expect(await daysLeft()).toBeNull();

    await sendCallback(id);
    expect((await getPayment(id)).status).toBe("success");
    expect(await daysLeft()).toBe(30);
  });

  it("never downgrades a successful payment", async () => {
    const { id } = await addPayment();
    await sendCallback(id);
    await sendCallback(id, { code: 1037 });
    expect((await getPayment(id)).status).toBe("success");
  });

  it("extends from the current end date when paying again early", async () => {
    await sendCallback((await addPayment()).id);
    const second = await addPayment({ checkoutRequestId: "ws_CO_2" });
    await sendCallback(second.id, { checkoutRequestId: "ws_CO_2" });
    expect(await daysLeft()).toBe(60);
  });
});

describe("polling", () => {
  it("does not grant twice when the callback lands during the query", async () => {
    const { id } = await addPayment({ planId: "single_cv", amount: 200 });
    mocks.stkQuery.mockImplementation(async () => {
      await sendCallback(id);
      return PAID;
    });

    expect(await poll(id)).toMatchObject({
      status: "success",
      delivered: true,
      mpesaReceiptNumber: "RCPT123",
    });
    expect(await db.select().from(cvUnlocks)).toHaveLength(1);
    expect(mocks.sendPaymentSuccess).toHaveBeenCalledTimes(1);
  });

  it("does not grant twice when two polls overlap", async () => {
    const { id } = await addPayment();
    mocks.stkQuery.mockResolvedValue(PAID);

    await Promise.all([poll(id), poll(id), poll(id)]);

    expect(await daysLeft()).toBe(30);
  });

  it("keeps the receipt number when the callback arrives after the poll settled it", async () => {
    const { id } = await addPayment();
    mocks.stkQuery.mockResolvedValue(PAID);

    expect((await poll(id)).mpesaReceiptNumber).toBeNull();
    await sendCallback(id);

    expect((await getPayment(id)).mpesaReceiptNumber).toBe("RCPT123");
    expect(await daysLeft()).toBe(30);
  });

  it.each([4999, NaN])(
    "leaves the payment open on result code %s, which is not a final answer",
    async (resultCode) => {
      const { id } = await addPayment();
      mocks.stkQuery.mockResolvedValue({ resultCode, resultDesc: "processing" });
      expect((await poll(id)).status).toBe("pending");
    }
  );

  it("does not show one user another user's payment", async () => {
    const { id } = await addPayment();
    mocks.getSession.mockResolvedValue({ user: { id: "someone-else" } });
    expect(await poll(id)).toEqual({ error: "Payment not found" });
  });
});

describe("a payment that was taken but not delivered", () => {
  it("keeps the payment, grants nothing by halves, and is retried", async () => {
    // Unknown product: recording succeeds, delivery throws.
    const { id } = await addPayment({ planId: "discontinued" });

    expect((await sendCallback(id)).status).toBe(200);
    expect(await getPayment(id)).toMatchObject({
      status: "success",
      mpesaReceiptNumber: "RCPT123",
      fulfilledAt: null,
    });
    expect(mocks.captureException).toHaveBeenCalled();
    expect(await poll(id)).toMatchObject({ status: "success", delivered: false });

    await db.update(payments).set({ planId: "premium" }).where(eq(payments.id, id));

    expect(await sweep()).toMatchObject({ undeliveredFound: 1, delivered: 1 });
    expect(await daysLeft()).toBe(30);
    expect(await sweep()).toMatchObject({ undeliveredFound: 0 });
    expect(await daysLeft()).toBe(30);
  });

  it("still counts as delivered when only the receipt email fails", async () => {
    const { id } = await addPayment();
    mocks.sendPaymentSuccess.mockRejectedValue(new Error("mail is down"));
    await sendCallback(id);
    expect((await getPayment(id)).fulfilledAt).not.toBeNull();
    expect(await daysLeft()).toBe(30);
  });
});

describe("the reconciliation sweep", () => {
  it("rejects a caller without the secret", async () => {
    const res = await reconcile(
      new NextRequest("https://app.test/reconcile", { method: "POST" })
    );
    expect(res.status).toBe(401);
  });

  it("settles a payment whose callback was lost", async () => {
    await addPayment({ createdAt: new Date(Date.now() - 10 * 60_000) });
    mocks.stkQuery.mockResolvedValue(PAID);
    expect(await sweep()).toMatchObject({ settled: 1, delivered: 1 });
    expect(await daysLeft()).toBe(30);
  });

  it("leaves a prompt that is still on screen alone", async () => {
    await addPayment();
    expect(await sweep()).toMatchObject({ pendingChecked: 0 });
    expect(mocks.stkQuery).not.toHaveBeenCalled();
  });

  it("gives up after a day on a push it can't ask about, and a late callback still counts", async () => {
    const { id } = await addPayment({ createdAt: daysAgo(2), checkoutRequestId: null });

    expect(await sweep()).toMatchObject({ pendingChecked: 0, abandoned: 1 });
    expect((await getPayment(id)).status).toBe("failed");

    await sendCallback(id);
    expect((await getPayment(id)).status).toBe("success");
    expect(await daysLeft()).toBe(30);
  });

  it("keeps asking for a week while Safaricom has no answer", async () => {
    const { id } = await addPayment({ createdAt: daysAgo(2) });
    mocks.stkQuery.mockRejectedValueOnce(new Error("Daraja is down"));
    expect(await sweep()).toMatchObject({ pendingChecked: 1, abandoned: 0 });

    mocks.stkQuery.mockResolvedValueOnce(PAID);
    expect(await sweep()).toMatchObject({ settled: 1, delivered: 1 });
    expect((await getPayment(id)).status).toBe("success");
  });

  it("never gives up on a payment it didn't get round to asking about", async () => {
    // One more than a sweep looks at, oldest first.
    for (let i = 0; i <= 100; i++) {
      await addPayment({ checkoutRequestId: `ws_${i}`, createdAt: daysAgo(200 - i) });
    }
    mocks.stkQuery.mockRejectedValue(new Error("no answer"));

    expect(await sweep()).toMatchObject({ pendingChecked: 100, abandoned: 100 });

    mocks.stkQuery.mockResolvedValue(PAID);
    expect(await sweep()).toMatchObject({ pendingChecked: 1, settled: 1 });
  });
});

describe("deleting an account", () => {
  it("keeps the payment record, detached from the person", async () => {
    const { id } = await addPayment();
    await sendCallback(id);

    await db.delete(users).where(eq(users.id, USER));

    expect(await getPayment(id)).toMatchObject({
      userId: null,
      amount: 999,
      mpesaReceiptNumber: "RCPT123",
    });
    expect(await db.select().from(subscriptions)).toHaveLength(0);
  });
});
