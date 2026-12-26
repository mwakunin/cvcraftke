// lib/auth/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createAuthMiddleware } from "better-auth/api";
import * as Sentry from "@sentry/nextjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { EmailNotifications } from "@/lib/email/notifications";
import { avatarFolder, deleteFolder } from "@/lib/storage";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
    // schema.ts exports `users`, `sessions`, …; without this Better Auth looks
    // for `user` and every sign-in, sign-up, and session check fails.
    usePlural: true,
  }),
  
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,

    // Complexity (uppercase/lowercase/number/symbol) is enforced at the API
    // boundary by registerSchema/resetPasswordSchema in lib/validations/auth.ts.
    sendResetPassword: async ({
      user,
      url,
    }: {
      user: { email: string; name: string };
      url: string;
    }) => {
      await EmailNotifications.sendPasswordReset(user.email, user.name, url);
    },
    resetPasswordTokenExpiresIn: 60 * 60, // 1 hour
    // Someone resetting a password may be locking out whoever knows the old one.
    revokeSessionsOnPasswordReset: true,
  },
  
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  
  user: {
    /**
     * Deleting the row takes the CVs, letters, portfolios, and subscriptions
     * with it, by foreign key. Payment records stay, no longer tied to anyone.
     */
    deleteUser: {
      enabled: true,
      // An emailed link rather than a password: Google users have no password.
      sendDeleteAccountVerification: async ({ user, token }) => {
        await EmailNotifications.sendDeleteAccount(user.email, user.name, token);
      },
      afterDelete: async (user) => {
        try {
          await deleteFolder(avatarFolder(user.id));
        } catch (error) {
          // The account is already gone, so report it for a manual clean-up.
          console.error("Account deleted, but its pictures were not:", error);
          Sentry.captureException(error, { extra: { userId: user.id } });
        }
      },
    },
    // `input: false` keeps a field out of sign-up and update requests. Without
    // it, anyone could set these on their own account.
    additionalFields: {
      phone: {
        type: "string",
        required: false,
      },
      location: {
        type: "string",
        required: false,
      },
      bio: {
        type: "string",
        required: false,
      },
      website: {
        type: "string",
        required: false,
      },
      isActive: {
        type: "boolean",
        required: true,
        defaultValue: true,
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: true,
        defaultValue: false,
        input: false,
      },
      banReason: {
        type: "string",
        required: false,
        input: false,
      },
      lastLoginAt: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },
  
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
    // No `cookieCache`: it lets a device that has been signed out, by a password
    // reset for one, carry on until its copy of the session runs out.
  },
  
  emailVerification: {
    sendOnSignUp: true,
    expiresIn: 60 * 60 * 24, // 24 hours
    sendVerificationEmail: async ({
      user,
      url,
    }: {
      user: { email: string; name: string };
      url: string;
    }) => {
      await EmailNotifications.sendVerification(user.email, user.name, url);
    },
  },


  rateLimit: {
    enabled: true,
    window: 60, // 1 minute
    max: 10, // 10 requests per window
  },
  
  advanced: {
    cookiePrefix: "cvcraft",
    crossSubDomainCookies: {
      enabled: false,
    },
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  
  // Hooks — `after` is a single middleware, so branch on ctx.path inside it.
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      const isSignIn =
        ctx.path === "/sign-in/email" || ctx.path === "/sign-in/social";
      if (!isSignIn) return;

      const userId = ctx.context.newSession?.user?.id;
      if (!userId) return;

      await db
        .update(schema.users)
        .set({ lastLoginAt: new Date() })
        .where(eq(schema.users.id, userId));
    }),
  },
});

export type Session = typeof auth.$Infer.Session;
