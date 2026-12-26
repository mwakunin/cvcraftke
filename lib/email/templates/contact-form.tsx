// lib/email/templates/contact-form.tsx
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

interface ContactFormEmailProps {
  ownerName: string;
  senderName: string;
  senderEmail: string;
  message: string;
  portfolioUrl: string;
}

export function ContactFormEmail({
  ownerName,
  senderName,
  senderEmail,
  message,
  portfolioUrl,
}: ContactFormEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>New message from {senderName} via your portfolio</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>New Portfolio Message 📬</Heading>

          <Text style={paragraph}>Hi {ownerName},</Text>

          <Text style={paragraph}>
            You&apos;ve received a new message through your portfolio website at{" "}
            <a href={portfolioUrl} style={link}>
              {portfolioUrl}
            </a>
          </Text>

          <Section style={messageBox}>
            <Text style={label}>From:</Text>
            <Text style={value}>
              {senderName} ({senderEmail})
            </Text>

            <Hr style={divider} />

            <Text style={label}>Message:</Text>
            <Text style={messageText}>{message}</Text>
          </Section>

          <Section style={buttonContainer}>
            <Button style={button} href={`mailto:${senderEmail}`}>
              Reply to {senderName}
            </Button>
          </Section>

          <Hr style={hr} />

          <Text style={footer}>
            This message was sent via your CVCraft portfolio. You can manage your
            portfolio settings in your{" "}
            <a
              href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard/portfolios`}
              style={link}
            >
              dashboard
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

const heading = {
  fontSize: "28px",
  lineHeight: "1.3",
  fontWeight: "700",
  color: "#484848",
  padding: "0 48px",
  marginBottom: "24px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#484848",
  padding: "0 48px",
};

const messageBox = {
  backgroundColor: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: "8px",
  padding: "24px",
  margin: "24px 48px",
};

const label = {
  fontSize: "12px",
  fontWeight: "600",
  color: "#64748b",
  textTransform: "uppercase" as const,
  letterSpacing: "0.5px",
  marginBottom: "8px",
};

const value = {
  fontSize: "16px",
  color: "#1e293b",
  marginTop: "4px",
  marginBottom: "16px",
};

const messageText = {
  fontSize: "16px",
  lineHeight: "24px",
  color: "#1e293b",
  marginTop: "8px",
  whiteSpace: "pre-wrap" as const,
};

const divider = {
  borderColor: "#e2e8f0",
  margin: "16px 0",
};

const buttonContainer = {
  padding: "27px 48px",
};

const button = {
  backgroundColor: "#1f3ed8",
  borderRadius: "8px",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  padding: "12px 20px",
};

const hr = {
  borderColor: "#e6ebf1",
  margin: "32px 48px",
};

const link = {
  color: "#1f3ed8",
  textDecoration: "underline",
};

const footer = {
  color: "#8898aa",
  fontSize: "14px",
  lineHeight: "24px",
  padding: "0 48px",
  marginTop: "32px",
};
