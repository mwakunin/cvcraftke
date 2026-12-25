import { Text } from "@react-email/components";
import { formatKes, type Product } from "@/lib/plans";
import { TEMPLATES } from "@/lib/templates";
import { EmailButton, EmailLayout, text } from "./layout";

export interface PaymentSuccessEmailProps {
  userName: string;
  product: Product;
  /** What was paid, which an old payment may show at an old price. */
  amountKes: number;
  receipt: string;
  /** When a subscription runs out. A CV unlock never does. */
  endDate: Date | null;
}

const INCLUDED: Record<Product["kind"], string[]> = {
  subscription: [
    `All ${TEMPLATES.length} templates, without a watermark`,
    "Unlimited AI suggestions and cover letters",
    "The ATS scanner",
    "A portfolio site",
  ],
  cv_unlock: [
    `Any of the ${TEMPLATES.length} templates, for one CV you choose`,
    "No watermark on that CV, for good",
    "The ATS scanner for that CV",
  ],
};

export function PaymentSuccessEmail({
  userName,
  product,
  amountKes,
  receipt,
  endDate,
}: PaymentSuccessEmailProps) {
  return (
    <EmailLayout
      preview={`We received your KES ${formatKes(amountKes)}`}
      heading="Payment received"
    >
      <Text style={text}>Hi {userName},</Text>
      <Text style={text}>
        Thank you. Here is your receipt, and what you can use now.
      </Text>
      <Text style={text}>
        <strong>Bought:</strong> {product.name}
        <br />
        <strong>Paid:</strong> KES {formatKes(amountKes)} by M-Pesa
        <br />
        <strong>Reference:</strong> {receipt}
        <br />
        <strong>Lasts:</strong>{" "}
        {endDate
          ? `until ${endDate.toLocaleDateString("en-GB", {
              dateStyle: "long",
              timeZone: "Africa/Nairobi",
            })}. It doesn't renew by itself.`
          : "until you use it, with no time limit"}
      </Text>
      <ul style={{ ...text, paddingLeft: "20px" }}>
        {INCLUDED[product.kind].map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <EmailButton href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard/cvs`}>
        Go to your CVs
      </EmailButton>
      <Text style={text}>
        Something not right? Write to support@cvcraft.co.ke and include the
        reference above.
      </Text>
    </EmailLayout>
  );
}
