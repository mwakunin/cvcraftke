import { beforeEach, describe, expect, it } from "vitest";
import { callbackUrl, isValidCallbackSecret } from "./callback-url";

const SECRET = "a".repeat(32);
const PAYMENT_ID = "0b0e7f2c-1f0f-4a52-9d53-0f6c2f0f9a11";

beforeEach(() => {
  process.env.MPESA_CALLBACK_SECRET = SECRET;
  process.env.MPESA_CALLBACK_URL =
    "https://example.test/api/payments/mpesa/callback";
});

describe("isValidCallbackSecret", () => {
  it("accepts the exact secret", () => {
    expect(isValidCallbackSecret(SECRET)).toBe(true);
  });

  it.each([
    ["a".repeat(31), "too short"],
    ["a".repeat(33), "too long"],
    ["b".repeat(32), "right length, wrong value"],
    ["", "empty"],
  ])("rejects %s (%s)", (candidate) => {
    expect(isValidCallbackSecret(candidate)).toBe(false);
  });

  it("rejects a correct prefix — the whole secret must match", () => {
    expect(isValidCallbackSecret("a".repeat(16) + "b".repeat(16))).toBe(false);
  });
});

describe("callbackUrl", () => {
  it("appends the secret and the payment id as path segments", () => {
    expect(callbackUrl(PAYMENT_ID)).toBe(
      `https://example.test/api/payments/mpesa/callback/${SECRET}/${PAYMENT_ID}`
    );
  });

  it("does not double up the slash", () => {
    process.env.MPESA_CALLBACK_URL =
      "https://example.test/api/payments/mpesa/callback/";
    expect(callbackUrl(PAYMENT_ID)).not.toContain("//api");
    expect(callbackUrl(PAYMENT_ID)).toBe(
      `https://example.test/api/payments/mpesa/callback/${SECRET}/${PAYMENT_ID}`
    );
  });

  it("throws rather than building an unprotected URL", () => {
    delete process.env.MPESA_CALLBACK_SECRET;
    expect(() => callbackUrl(PAYMENT_ID)).toThrow(/MPESA_CALLBACK_SECRET/);
  });
});
