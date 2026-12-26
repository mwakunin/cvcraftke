import { describe, expect, it } from "vitest";
import { render } from "@react-email/components";
import { PRODUCTS } from "@/lib/plans";
import { PaymentSuccessEmail } from "./templates/payment-success";

const receipt = (props: Partial<Parameters<typeof PaymentSuccessEmail>[0]>) =>
  render(
    PaymentSuccessEmail({
      userName: "Wanjirũ",
      product: PRODUCTS.premium,
      amountKes: 999,
      receipt: "ABC123",
      endDate: null,
      ...props,
    }),
    { plainText: true }
  );

describe("the payment receipt", () => {
  it("gives a subscriber their end date, in Kenya", async () => {
    const text = await receipt({ endDate: new Date("2027-01-23T22:00:00Z") });
    expect(text).toContain("until 24 January 2027");
    expect(text).toContain("portfolio");
  });

  it("doesn't promise subscriber features to someone who unlocked one CV", async () => {
    const text = await receipt({ product: PRODUCTS.single_cv, amountKes: 200 });
    expect(text).toContain("KES 200");
    expect(text).toContain("no time limit");
    expect(text).not.toMatch(/portfolio|unlimited/i);
  });
});
