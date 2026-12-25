// emails/PasswordChangedEmail.tsx
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from "@react-email/components";

interface PasswordChangedEmailProps {
  name: string;
  changedAt: string;
}

export default function PasswordChangedEmail({
  name,
  changedAt,
}: PasswordChangedEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your CVCraft password has been changed</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Password Changed Successfully ✅</Heading>
          
          <Text style={text}>
            Hi {name},
          </Text>

          <Text style={text}>
            This is a confirmation that your password was changed on {changedAt}.
          </Text>

          <Text style={warning}>
            ⚠️ If you didn&apos;t make this change, please contact our support team immediately at{" "}
            <Link href="mailto:security@cvcraft.co.ke" style={link}>
              security@cvcraft.co.ke
            </Link>
          </Text>

          <Text style={text}>
            For your security, we recommend:
          </Text>

          <ul style={list}>
            <li>Using a strong, unique password</li>
            <li>Enabling two-factor authentication (coming soon)</li>
            <li>Not sharing your password with anyone</li>
          </ul>

          <Text style={footer}>
            CVCraft Security Team<br />
            Nairobi, Kenya
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
  maxWidth: "600px",
};

const h1 = {
  color: "#333",
  fontSize: "24px",
  fontWeight: "bold",
  margin: "40px 0",
  padding: "0 40px",
  textAlign: "center" as const,
};

const text = {
  color: "#333",
  fontSize: "16px",
  lineHeight: "26px",
  padding: "0 40px",
  marginBottom: "10px",
};

const list = {
  padding: "0 40px",
  color: "#333",
  fontSize: "16px",
  lineHeight: "26px",
};

const link = {
  color: "#3b82f6",
  textDecoration: "underline",
};

const warning = {
  color: "#dc2626",
  fontSize: "14px",
  lineHeight: "22px",
  padding: "20px 40px",
  backgroundColor: "#fee2e2",
  borderRadius: "5px",
  margin: "20px 40px",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  lineHeight: "16px",
  padding: "0 40px",
  marginTop: "32px",
};
