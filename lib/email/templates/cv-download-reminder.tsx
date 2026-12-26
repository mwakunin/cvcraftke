// lib/email/templates/cv-download-reminder.tsx
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface CVDownloadReminderProps {
  userName: string;
  cvTitle: string;
  cvUrl: string;
}

export function CVDownloadReminderEmail({
  userName,
  cvTitle,
  cvUrl,
}: CVDownloadReminderProps) {
  return (
    <Html>
      <Head />
      <Preview>Your CV is ready to download!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Your CV is Ready! 📄</Heading>

          <Text style={paragraph}>Hi {userName},</Text>

          <Text style={paragraph}>
            Great news! Your CV &quot;<strong>{cvTitle}</strong>&quot; is ready to download.
          </Text>

          <Section style={buttonContainer}>
            <Button style={button} href={cvUrl}>
              Download CV
            </Button>
          </Section>

          <Text style={tip}>
            💡 <strong>Pro Tip:</strong> Make sure to tailor your CV for each job
            application by emphasizing relevant skills and experience.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "32px 24px",
  marginBottom: "64px",
  borderRadius: "8px",
  maxWidth: "580px",
};

const heading = {
  fontSize: "24px",
  fontWeight: "700",
  color: "#1a1a1a",
  marginBottom: "24px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#3c4149",
};

const buttonContainer = {
  textAlign: "center" as const,
  margin: "32px 0",
};

const button = {
  backgroundColor: "#1356ed",
  borderRadius: "6px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: "600",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "inline-block",
  padding: "12px 24px",
};

const tip = {
  fontSize: "14px",
  lineHeight: "22px",
  color: "#6b7280",
  backgroundColor: "#f9fafb",
  padding: "16px",
  borderRadius: "6px",
  marginTop: "24px",
};
