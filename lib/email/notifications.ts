// lib/email/notifications.ts
import { sendEmail } from "./resend";
import { WelcomeEmail } from "./templates/welcome";
import { PaymentSuccessEmail } from "./templates/payment-success";
import { CVDownloadReminderEmail } from "./templates/cv-download-reminder";
import { ContactFormEmail } from "./templates/contact-form";
import VerificationEmail from "./templates/verification";
import PasswordResetEmail from "./templates/password-reset";
import PasswordChangedEmail from "./templates/password-changed";
import { DeleteAccountEmail } from "./templates/delete-account";

/**
 * The single email surface. There used to be two — this module plus a separate
 * lib/email/index.ts with its own Resend client and a different `from` address,
 * each defining its own welcome email. Everything now goes through
 * `sendEmail` in ./resend.ts.
 */
export const EmailNotifications = {
  // Welcome email on signup
  sendWelcome: async (userEmail: string, userName: string) => {
    return sendEmail({
      to: userEmail,
      subject: "Welcome to CVCraft! 🎉",
      react: WelcomeEmail({ userName }),
    });
  },

  // Payment success
  sendPaymentSuccess: async (
    userEmail: string,
    data: {
      userName: string;
      plan: string;
      amount: number;
      transactionId: string;
      nextBillingDate: string;
    }
  ) => {
    return sendEmail({
      to: userEmail,
      subject: `Payment Confirmed - Welcome to CVCraft ${data.plan}!`,
      react: PaymentSuccessEmail(data),
    });
  },

  // CV download reminder
  sendCVDownloadReminder: async (
    userEmail: string,
    data: {
      userName: string;
      cvTitle: string;
      cvUrl: string;
    }
  ) => {
    return sendEmail({
      to: userEmail,
      subject: `Your CV "${data.cvTitle}" is ready!`,
      react: CVDownloadReminderEmail(data),
    });
  },

  // Portfolio contact form
  sendContactFormNotification: async (
    ownerEmail: string,
    data: {
      ownerName: string;
      senderName: string;
      senderEmail: string;
      message: string;
      portfolioUrl: string;
    }
  ) => {
    return sendEmail({
      to: ownerEmail,
      subject: `New message from ${data.senderName} via your portfolio`,
      react: ContactFormEmail(data),
      replyTo: data.senderEmail,
    });
  },

  // ---- Auth ----

  sendVerification: async (
    userEmail: string,
    name: string,
    verificationUrl: string
  ) => {
    return sendEmail({
      to: userEmail,
      subject: "Verify your email address - CVCraft",
      react: VerificationEmail({ name, verificationUrl }),
    });
  },

  sendPasswordReset: async (
    userEmail: string,
    name: string,
    resetUrl: string
  ) => {
    return sendEmail({
      to: userEmail,
      subject: "Reset your password - CVCraft",
      react: PasswordResetEmail({ name, resetUrl }),
    });
  },

  sendPasswordChanged: async (userEmail: string, name: string) => {
    const changedAt = new Date().toLocaleString("en-KE", {
      dateStyle: "full",
      timeStyle: "short",
    });

    return sendEmail({
      to: userEmail,
      subject: "Your password has been changed - CVCraft",
      react: PasswordChangedEmail({ name, changedAt }),
    });
  },

  sendDeleteAccount: async (userEmail: string, name: string, token: string) => {
    return sendEmail({
      to: userEmail,
      subject: "Confirm that you want to delete your CVCraft account",
      react: DeleteAccountEmail({
        name,
        // Our own page, not Better Auth's link: that one shows raw JSON when
        // it is opened in a browser that isn't signed in.
        confirmUrl: `${process.env.NEXT_PUBLIC_APP_URL}/delete-account?token=${token}`,
      }),
    });
  },
};
