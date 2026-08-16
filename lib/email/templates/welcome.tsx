// lib/email/templates/welcome.tsx
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface WelcomeEmailProps {
  userName: string;
  loginUrl?: string;
}

export function WelcomeEmail({
  userName,
  loginUrl = "https://cvcraft.co.ke/login",
}: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to CVCraft - Let&apos;s build your perfect CV!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img
            src="https://cvcraft.co.ke/logo.png"
            width="150"
            height="50"
            alt="CVCraft"
            style={logo}
          />

          <Heading style={heading}>Welcome to CVCraft, {userName}! 🎉</Heading>

          <Text style={paragraph}>
            We&apos;re excited to have you on board! CVCraft helps thousands of Kenyan
            job seekers create professional, ATS-friendly CVs that land interviews.
          </Text>

          <Section style={buttonContainer}>
            <Button style={button} href={loginUrl}>
              Get Started
            </Button>
          </Section>

          <Text style={paragraph}>Here&apos;s what you can do with CVCraft:</Text>

          <ul style={list}>
            <li style={listItem}>
              ✨ <strong>AI-Powered Enhancement</strong> - Transform your content
              into powerful achievements
            </li>
            <li style={listItem}>
              🎨 <strong>15+ Professional Templates</strong> - All ATS-friendly and
              customizable
            </li>
            <li style={listItem}>
              📄 <strong>Cover Letter Generator</strong> - Create personalized cover
              letters in seconds
            </li>
            <li style={listItem}>
              🌐 <strong>Portfolio Websites</strong> - Generate a beautiful online
              presence (Premium)
            </li>
          </ul>

          <Hr style={hr} />

          <Text style={paragraph}>
            Need help getting started?{" "}
            <Link href="https://cvcraft.co.ke/help" style={link}>
              Check out our guide
            </Link>{" "}
            or reply to this email.
          </Text>

          <Text style={footer}>
            Best regards,
            <br />
            The CVCraft Team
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

const logo = {
  margin: "0 auto",
  marginBottom: "32px",
};

const heading = {
  fontSize: "32px",
  lineHeight: "1.3",
  fontWeight: "700",
  color: "#484848",
  padding: "0 48px",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#484848",
  padding: "0 48px",
};

const buttonContainer = {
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
  display: "block",
  padding: "12px 20px",
};

const list = {
  paddingLeft: "48px",
  paddingRight: "48px",
};

const listItem = {
  marginBottom: "16px",
  fontSize: "16px",
  lineHeight: "26px",
  color: "#484848",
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
  padding: "0 48px",
  marginTop: "32px",
};
