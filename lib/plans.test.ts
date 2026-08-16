import { describe, expect, it } from "vitest";
import {
  PRODUCTS,
  PRODUCT_IDS,
  SUBSCRIPTION_PLANS,
  formatKes,
  getProduct,
  isProductId,
} from "./plans";

describe("product catalog", () => {
  it("charges the agreed prices", () => {
    expect(PRODUCTS.single_cv.amountKes).toBe(200);
    expect(PRODUCTS.premium.amountKes).toBe(999);
    expect(PRODUCTS.annual.amountKes).toBe(6999);
  });

  it("uses integer KES — M-Pesa rejects decimals", () => {
    for (const id of PRODUCT_IDS) {
      expect(Number.isInteger(PRODUCTS[id].amountKes)).toBe(true);
      expect(PRODUCTS[id].amountKes).toBeGreaterThan(0);
    }
  });

  it("keeps account references within Daraja's 12-char limit", () => {
    for (const id of PRODUCT_IDS) {
      expect(PRODUCTS[id].accountReference.length).toBeLessThanOrEqual(12);
    }
  });

  it("separates subscriptions from one-offs", () => {
    expect(PRODUCTS.single_cv.kind).toBe("cv_unlock");
    expect(SUBSCRIPTION_PLANS.map((p) => p.id)).toEqual(["premium", "annual"]);
    for (const plan of SUBSCRIPTION_PLANS) {
      expect(plan.durationDays).toBeGreaterThan(0);
    }
  });

  it("prices annual below twelve months of premium", () => {
    expect(PRODUCTS.annual.amountKes).toBeLessThan(
      PRODUCTS.premium.amountKes * 12
    );
  });
});

describe("isProductId", () => {
  it("accepts every catalog id", () => {
    for (const id of PRODUCT_IDS) expect(isProductId(id)).toBe(true);
  });

  it.each([["free"], ["premium_v2"], [""], [null], [undefined], [999]])(
    "rejects %s",
    (value) => {
      expect(isProductId(value)).toBe(false);
    }
  );
});

describe("getProduct", () => {
  it("round-trips through the catalog", () => {
    expect(getProduct("single_cv").name).toBe("Single CV");
  });
});

describe("formatKes", () => {
  it("groups thousands", () => {
    expect(formatKes(6999)).toBe("6,999");
    expect(formatKes(200)).toBe("200");
  });
});
