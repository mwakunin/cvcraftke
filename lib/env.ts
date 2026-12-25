// lib/env.ts
import { z } from "zod";

const envSchema = z.object({
  // App
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  // Host only, e.g. "cvcraft.me". See lib/portfolio-url.ts.
  NEXT_PUBLIC_PORTFOLIO_DOMAIN: z
    .string()
    .regex(/^[a-z0-9.-]+(:\d+)?$/i, "Host only, without https:// or a path")
    .optional()
    .or(z.literal("")),

  // Database
  DATABASE_URL: z.string().url(),

  // Auth
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),

  // AWS Bedrock
  AWS_REGION: z.string().default("us-east-1"),
  AWS_ACCESS_KEY_ID: z.string(),
  AWS_SECRET_ACCESS_KEY: z.string(),
  BEDROCK_MODEL_ID: z.string().optional(),

  // Object storage (avatar uploads)
  S3_BUCKET: z.string().optional(),
  S3_PUBLIC_URL: z.string().url().optional(),
  S3_ENDPOINT: z.string().url().optional(),

  // Arcjet
  ARCJET_KEY: z.string(),

  // Sentry
  NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
  SENTRY_ORG: z.string().optional(),
  SENTRY_PROJECT: z.string().optional(),
  SENTRY_AUTH_TOKEN: z.string().optional(),

  // PostHog
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),

  // Resend
  RESEND_API_KEY: z.string(),
  RESEND_FROM_EMAIL: z.string().email(),

  // M-Pesa
  MPESA_ENV: z.enum(["sandbox", "production"]).default("sandbox"),
  MPESA_CONSUMER_KEY: z.string().optional(),
  MPESA_CONSUMER_SECRET: z.string().optional(),
  MPESA_PASSKEY: z.string().optional(),
  MPESA_SHORTCODE: z.string().optional(),
  MPESA_CALLBACK_URL: z.string().url().optional(),
  MPESA_CALLBACK_SECRET: z.string().min(16).optional(),
  // B2C / reversals only — unused by STK Push
  MPESA_INITIATOR_NAME: z.string().optional(),
  MPESA_SECURITY_CREDENTIAL: z.string().optional(),

  // Scheduled reconciliation sweep
  CRON_SECRET: z.string().optional(),

  // Feature Flags
  NEXT_PUBLIC_ENABLE_PORTFOLIO: z.string().default("true"),
  NEXT_PUBLIC_ENABLE_ATS_SCANNER: z.string().default("true"),
});

// Parse environment variables with better error messages
// `S3_PUBLIC_URL=` left blank, as in .env.example, means "not set", not a bad URL.
const parsed = envSchema.safeParse(
  Object.fromEntries(Object.entries(process.env).filter(([, value]) => value))
);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(JSON.stringify(parsed.error.format(), null, 2));
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;
export type Env = z.infer<typeof envSchema>;
