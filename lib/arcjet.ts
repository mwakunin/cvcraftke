// lib/arcjet.ts
import arcjet, { shield, tokenBucket } from "@arcjet/next";

/**
 * Base Arcjet instance. `userId` is declared as a characteristic so the token
 * bucket rules below bucket per signed-in user rather than per IP — several
 * users behind one office NAT would otherwise share a quota.
 */
export const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ["userId"],
  rules: [shield({ mode: "LIVE" })],
});

/**
 * For pages anyone can open. There is no user to count by, so its rules count
 * by visitor IP. Counting by portfolio, as these once did, let one visitor use
 * up the allowance and lock everybody else out.
 */
export const publicAj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [shield({ mode: "LIVE" })],
});

/**
 * Free tier: 3 AI suggestions per day — the number advertised on the pricing
 * page (FREE_TIER_LIMITS.aiSuggestionsPerDay in lib/plans.ts).
 */
export const aiRateLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 3,
  interval: 86_400,
  capacity: 3,
});

/**
 * Free tier: tries at a cover letter, whether or not they work. The advertised
 * one a week is counted in app/api/cover-letter/route.ts, since a bucket can't
 * give back what a failed generation took.
 */
export const coverLetterAttemptLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 5,
  interval: 86_400,
  capacity: 5,
});

/** Paid tiers: generous ceiling, still bounded to contain runaway cost. */
export const aiRateLimiterPremium = tokenBucket({
  mode: "LIVE",
  refillRate: 100,
  interval: 3_600,
  capacity: 200,
});

/**
 * ATS scans. The single most expensive call in the app — a full CV in, a long
 * structured analysis out — so it gets its own bucket rather than sharing the
 * AI-suggestion allowance.
 */
export const atsRateLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 10,
  interval: 86_400,
  capacity: 10,
});

/**
 * Payment initiation. Each attempt rings a real phone with an STK prompt, so
 * keep this tight — it is a harassment vector as much as a cost one.
 */
export const paymentRateLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 5,
  interval: 3_600,
  capacity: 5,
});

/** Portfolio view counting — cheap, so a fairly generous ceiling. */
export const portfolioViewRateLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 20,
  interval: 60,
  capacity: 30,
});

/** CV downloads from a portfolio — each one renders a PDF. */
export const resumeRateLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 10,
  interval: 3_600,
  capacity: 10,
});

/** Public contact form — sends email, so keep this tight. */
export const contactFormRateLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 3,
  interval: 3_600,
  capacity: 5,
});

/** Forgotten passwords. The address in the form can be anybody's. */
export const passwordResetRateLimiter = tokenBucket({
  mode: "LIVE",
  refillRate: 5,
  interval: 3_600,
  capacity: 5,
});
