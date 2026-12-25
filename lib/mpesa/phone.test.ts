import { describe, expect, it } from "vitest";
import { isValidKenyanPhone, maskPhone, normalizeKenyanPhone } from "./phone";

describe("normalizeKenyanPhone", () => {
  it.each([
    ["0712345678", "254712345678"],
    ["0110345678", "254110345678"],
    ["+254712345678", "254712345678"],
    ["254712345678", "254712345678"],
    ["712345678", "254712345678"],
    ["254708374149", "254708374149"], // Safaricom sandbox test MSISDN
  ])("normalizes %s", (input, expected) => {
    expect(normalizeKenyanPhone(input)).toBe(expected);
  });

  it.each([
    ["0712 345 678"],
    ["+254 712-345-678"],
    ["(0712) 345678"],
  ])("strips formatting from %s", (input) => {
    expect(normalizeKenyanPhone(input)).toBe("254712345678");
  });

  it.each([
    ["0812345678", "invalid prefix"],
    ["071234567", "too short"],
    ["07123456789", "too long"],
    ["", "empty"],
    ["not a phone", "not numeric"],
  ])("rejects %s (%s)", (input) => {
    expect(normalizeKenyanPhone(input)).toBeNull();
  });
});

describe("isValidKenyanPhone", () => {
  it("agrees with normalize", () => {
    expect(isValidKenyanPhone("0712345678")).toBe(true);
    expect(isValidKenyanPhone("0812345678")).toBe(false);
  });
});

describe("maskPhone", () => {
  it("hides the middle digits", () => {
    expect(maskPhone("254712345678")).toBe("2547****5678");
  });

  it("does not leak short input", () => {
    expect(maskPhone("123")).toBe("****");
  });
});
