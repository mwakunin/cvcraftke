// lib/email/templates/payment-success.tsx
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface PaymentSuccessEmailProps {
  userName: string;
  plan: string;
  amount: number;
  transactionId: string;
  nextBillingDate: string;
}

export function PaymentSuccessEmail({
  userName,
  plan,
  amount,
  transactionId,
  nextBillingDate,
}: PaymentSuccessEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Payment confirmed - Welcome to CVCraft {plan}!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={successBadge}>
            <Text style={successIcon}>✓</Text>
          </Section>

          <Heading style={heading}>Payment Successful! 🎉</Heading>

          <Text style={paragraph}>Hi {userName},</Text>

          <Text style={paragraph}>
            Thank you for upgrading to CVCraft <strong>{plan}</strong>! Your
            payment has been processed successfully.
          </Text>

          <Section style={detailsBox}>
            <Text style={detailRow}>
              <span style={detailLabel}>Plan:</span>
              <span style={detailValue}>{plan}</span>
            </Text>
            <Text style={detailRow}>
              <span style={detailLabel}>Amount:</span>
              <span style={detailValue}>KES {amount.toLocaleString()}</span>
            </Text>
            <Text style={detailRow}>
              <span style={detailLabel}>Transaction ID:</span>
              <span style={detailValue}>{transactionId}</span>
            </Text>
            <Text style={detailRow}>
              <span style={detailLabel}>Next Billing:</span>
              <span style={detailValue}>{nextBillingDate}</span>
            </Text>
          </Section>

          <Text style={paragraph}>
            You now have access to all premium features:
          </Text>

          <ul style={featureList}>
            <li style={featureItem}>✨ Unlimited AI enhancements</li>
            <li style={featureItem}>🎨 All 15+ premium templates</li>
            <li style={featureItem}>📄 Unlimited cover letters</li>
            <li style={featureItem}>🌐 Portfolio website generator</li>
            <li style={featureItem}>🎯 ATS optimization scanner</li>
            <li style={featureItem}>💬 Priority support</li>
          </ul>

          <Section style={buttonContainer}>
            <Button style={button} href="https://cvcraft.co.ke/dashboard">
              Go to Dashboard
            </Button>
          </Section>

          <Hr style={hr} />

          <Text style={footer}>
            Need help? Reply to this email or visit our{" "}
            <a href="https://cvcraft.co.ke/help" style={link}>
              help center
            </a>
            .
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
};

const successBadge = {
  textAlign: "center" as const,
  marginBottom: "24px",
};

const successIcon = {
  fontSize: "48px",
  color: "#10b981",
  backgroundColor: "#d1fae5",
  borderRadius: "50%",
  width: "80px",
  height: "80px",
  lineHeight: "80px",
  margin: "0 auto",
  display: "inline-block",
};

const heading = {
  fontSize: "28px",
  lineHeight: "1.3",
  fontWeight: "700",
  color: "#484848",
  textAlign: "center" as const,
  marginBottom: "24px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#484848",
  padding: "0 48px",
};

const detailsBox = {
  backgroundColor: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  padding: "24px",
  margin: "24px 48px",
};

const detailRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "12px",
  fontSize: "16px",
};

const detailLabel = {
  color: "#64748b",
  fontWeight: "500",
};

const detailValue = {
  color: "#1e293b",
  fontWeight: "600",
};

const featureList = {
  paddingLeft: "48px",
  paddingRight: "48px",
  marginTop: "16px",
};

const featureItem = {
  fontSize: "16px",
  lineHeight: "28px",
  color: "#484848",
};

const buttonContainer = {
  textAlign: "center" as const,
  padding: "27px 48px",
};

const button = {
  backgroundColor: "#3b82f6",
  borderRadius: "8px",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 32px",
};

const hr = {
  borderColor: "#e6ebf1",
  margin: "32px 48px",
};

const link = {
  color: "#3b82f6",
  textDecoration: "underline",
};

const footer = {
  color: "#8898aa",
  fontSize: "14px",
  lineHeight: "24px",
  textAlign: "center" as const,
  marginTop: "32px",
};
