// app/api/payments/mpesa/initiate/route.ts
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema";
import { auth } from "@/lib/auth/auth";
import { aj, paymentRateLimiter } from "@/lib/arcjet";
import { getProduct, PRODUCT_IDS } from "@/lib/plans";
import {
  isMpesaConfigured,
  StkPushNotSentError,
  stkPush,
  type StkPushResult,
} from "@/lib/mpesa/client";
import { maskPhone, normalizeKenyanPhone } from "@/lib/mpesa/phone";
import { callbackUrl } from "@/lib/mpesa/callback-url";
import * as Sentry from "@sentry/nextjs";

const initiateSchema = z.object({
  planId: z.enum(PRODUCT_IDS),
  phone: z.string().min(1, "Phone number is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isMpesaConfigured()) {
      return NextResponse.json(
        { error: "Payments are not configured on this server" },
        { status: 503 }
      );
    }

    // An STK push rings a real phone — throttle so this can't be used to spam.
    const decision = await aj
      .withRule(paymentRateLimiter)
      .protect(req, { userId: session.user.id, requested: 1 });

    if (decision.isDenied()) {
      return NextResponse.json(
        { error: "Too many payment attempts. Please wait a moment." },
        { status: 429 }
      );
    }

    const parsed = initiateSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const phone = normalizeKenyanPhone(parsed.data.phone);

    if (!phone) {
      return NextResponse.json(
        { error: "Enter a valid Kenyan mobile number, e.g. 0712345678" },
        { status: 400 }
      );
    }

    // Price comes from our catalog, never from the request body.
    const product = getProduct(parsed.data.planId);

    // Record what we intend to sell before anything reaches the phone. If this
    // fails, no one has been asked for money.
    const [payment] = await db
      .insert(payments)
      .values({
        userId: session.user.id,
        planId: product.id,
        amount: product.amountKes,
        phone,
        status: "pending",
      })
      .returning({ id: payments.id });

    let push: StkPushResult;

    try {
      push = await stkPush({
        phone,
        amount: product.amountKes,
        accountReference: product.accountReference,
        description: product.name,
        callbackUrl: callbackUrl(payment.id),
      });
    } catch (error) {
      if (error instanceof StkPushNotSentError) {
        await db
          .update(payments)
          .set({
            status: "failed",
            resultDesc: "The payment prompt was not sent",
            completedAt: new Date(),
          })
          .where(eq(payments.id, payment.id));
      }
      // Otherwise the prompt may be ringing: leave the row pending so that the
      // callback, which carries the payment id, can still settle it.
      throw error;
    }

    // Without this id the poll and the sweep can't ask Safaricom what happened,
    // and only the callback is left. So it is worth more than one try.
    for (let triesLeft = 2; triesLeft >= 0; triesLeft--) {
      try {
        await db
          .update(payments)
          .set({
            checkoutRequestId: push.checkoutRequestId,
            merchantRequestId: push.merchantRequestId,
          })
          .where(eq(payments.id, payment.id));
        break;
      } catch (error) {
        if (triesLeft > 0) continue;
        // The prompt is on the customer's phone, so carry on: the callback
        // finds the row by our own id.
        Sentry.captureException(error, {
          extra: { paymentId: payment.id, checkoutRequestId: push.checkoutRequestId },
        });
        console.error("Could not save the CheckoutRequestID:", error);
      }
    }

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      message: push.customerMessage,
      phone: maskPhone(phone),
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("M-Pesa initiate error:", error);

    return NextResponse.json(
      { error: "Could not start the payment. Please try again." },
      { status: 502 }
    );
  }
}
