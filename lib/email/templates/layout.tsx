import type { ReactNode } from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
} from "@react-email/components";

/** The page an email is written on. `preview` shows beside the subject. */
export function EmailLayout({
  preview,
  heading,
  children,
}: {
  preview: string;
  heading: string;
  children: ReactNode;
}) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: "#f6f9fc",
          fontFamily:
            '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
        }}
      >
        <Container
          style={{
            backgroundColor: "#ffffff",
            margin: "0 auto",
            padding: "32px 40px 48px",
            maxWidth: "600px",
          }}
        >
          <Heading
            style={{
              color: "#1f2937",
              fontSize: "24px",
              fontWeight: "bold",
              margin: "0 0 24px",
            }}
          >
            {heading}
          </Heading>
          {children}
        </Container>
      </Body>
    </Html>
  );
}

export function EmailButton({
  href,
  colour = "#2563eb",
  children,
}: {
  href: string;
  colour?: string;
  children: ReactNode;
}) {
  return (
    <Button
      href={href}
      style={{
        backgroundColor: colour,
        borderRadius: "6px",
        color: "#ffffff",
        display: "inline-block",
        fontSize: "16px",
        fontWeight: "600",
        margin: "8px 0",
        padding: "12px 24px",
        textDecoration: "none",
      }}
    >
      {children}
    </Button>
  );
}

export const text = {
  color: "#1f2937",
  fontSize: "16px",
  lineHeight: "26px",
};
