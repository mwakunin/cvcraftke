import { beforeEach, describe, expect, it } from "vitest";
import { callbackUrl, isValidCallbackSecret } from "./callback-url";

const SECRET = "a".repeat(32);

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
  it("appends the secret as a path segment", () => {
    expect(callbackUrl()).toBe(
      `https://example.test/api/payments/mpesa/callback/${SECRET}`
    );
  });

  it("does not double up the slash", () => {
    process.env.MPESA_CALLBACK_URL =
      "https://example.test/api/payments/mpesa/callback/";
    expect(callbackUrl()).not.toContain("//api");
    expect(callbackUrl()).toBe(
      `https://example.test/api/payments/mpesa/callback/${SECRET}`
    );
  });

  it("throws rather than building an unprotected URL", () => {
    delete process.env.MPESA_CALLBACK_SECRET;
    expect(() => callbackUrl()).toThrow(/MPESA_CALLBACK_SECRET/);
  });
});
