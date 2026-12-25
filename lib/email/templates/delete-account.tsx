import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";

interface DeleteAccountEmailProps {
  name: string;
  confirmUrl: string;
}

export function DeleteAccountEmail({
  name,
  confirmUrl,
}: DeleteAccountEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>The link works for 24 hours</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Delete your CVCraft account?</Heading>
          <Text style={text}>Hi {name},</Text>
          <Text style={text}>
            Someone signed in to your account asked to delete it. That removes
            your CVs, cover letters, and portfolio sites for good, along with
            any Premium time or CV unlocks you have left.
          </Text>
          <Button style={button} href={confirmUrl}>
            Continue to delete
          </Button>
          <Text style={text}>
            Open the link in the browser where you are signed in. It works for
            24 hours.
          </Text>
          <Text style={text}>
            If this wasn&apos;t you, don&apos;t open the link. Your account stays
            as it is, but change your password.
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
  padding: "32px 40px 48px",
  maxWidth: "600px",
};

const heading = {
  color: "#1f2937",
  fontSize: "24px",
  fontWeight: "bold",
  margin: "0 0 24px",
};

const text = {
  color: "#1f2937",
  fontSize: "16px",
  lineHeight: "26px",
};

const button = {
  backgroundColor: "#dc2626",
  borderRadius: "6px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "16px",
  fontWeight: "600",
  margin: "8px 0",
  padding: "12px 24px",
  textDecoration: "none",
};
