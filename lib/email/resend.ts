// lib/email/resend.ts
import * as Sentry from "@sentry/nextjs";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  react: React.ReactElement;
  from?: string;
  replyTo?: string;
}

export async function sendEmail({
  to,
  subject,
  react,
  from = `CVCraft <${process.env.RESEND_FROM_EMAIL || "hello@cvcraft.co.ke"}>`,
  replyTo,
}: SendEmailOptions) {
  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      react,
      replyTo,
    });

    if (error) {
      console.error("Error sending email:", error);
      throw error;
    }

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email:", error);
    // Better Auth swallows what its callbacks throw, so report it here or a
    // sign-up that never got its email goes unnoticed.
    Sentry.captureException(error);
    throw error;
  }
}

// Batch email sending
export async function sendBatchEmails(
  emails: Array<{
    to: string;
    subject: string;
    react: React.ReactElement;
  }>
) {
  try {
    const results = await Promise.allSettled(
      emails.map((email) =>
        sendEmail({
          to: email.to,
          subject: email.subject,
          react: email.react,
        })
      )
    );

    return results;
  } catch (error) {
    console.error("Failed to send batch emails:", error);
    throw error;
  }
}
