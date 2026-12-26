// lib/subscription.ts
import { and, desc, eq, gt, inArray, isNull, or } from "drizzle-orm";
import { db, type DbExecutor } from "@/lib/db";
import { cvUnlocks, subscriptions, templates } from "@/lib/db/schema";

export type Tier = "free" | "starter" | "premium" | "annual" | "lifetime";

const PAID_TIERS: readonly Tier[] = [
  "starter",
  "premium",
  "annual",
  "lifetime",
];

export interface CurrentPlan {
  tier: Tier;
  /** Null when it doesn't end: the free plan, or a lifetime one. */
  endDate: Date | null;
}

/**
 * Resolve the plan a user is on now.
 *
 * Tier lives on the `subscriptions` table, NOT on the Better Auth session — a
 * previous version of this code read `session.user.tier`, which is always
 * `undefined`, so every user was silently treated as premium.
 */
export async function getPlan(userId: string): Promise<CurrentPlan> {
  const [subscription] = await db
    .select({ tier: subscriptions.tier, endDate: subscriptions.endDate })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.userId, userId),
        inArray(subscriptions.status, ["active", "trial"]),
        // A null endDate means it does not expire (e.g. lifetime).
        or(
          isNull(subscriptions.endDate),
          gt(subscriptions.endDate, new Date())
        )
      )
    )
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);

  return subscription ?? { tier: "free", endDate: null };
}

export async function getUserTier(userId: string): Promise<Tier> {
  return (await getPlan(userId)).tier;
}

export function isPaidTier(tier: Tier): boolean {
  return PAID_TIERS.includes(tier);
}

/** Convenience for route handlers gating a premium-only feature. */
export async function isPaidUser(userId: string): Promise<boolean> {
  return isPaidTier(await getUserTier(userId));
}

/**
 * Grant or extend a paid subscription after a confirmed payment.
 *
 * Called only from `fulfilPayment`, inside its transaction and with the buyer's
 * row locked — it reads the current end date and then writes a later one, so two
 * unlocked callers would lose one of the extensions. Renewing early extends from
 * the existing `endDate` rather than from now, so a user is never penalised for
 * paying before they lapse.
 */
export async function activateSubscription(
  tx: DbExecutor,
  params: {
    userId: string;
    tier: Tier;
    durationDays: number;
    amountKes: number;
    mpesaReceiptNumber: string | null;
  }
): Promise<Date> {
  const now = new Date();

  const [existing] = await tx
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.userId, params.userId),
        inArray(subscriptions.status, ["active", "trial"])
      )
    )
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);

  const extendFrom =
    existing?.endDate && existing.endDate > now ? existing.endDate : now;

  const endDate = new Date(extendFrom);
  endDate.setDate(endDate.getDate() + params.durationDays);

  const values = {
    tier: params.tier,
    status: "active" as const,
    amount: params.amountKes,
    mpesaTransactionId: params.mpesaReceiptNumber,
    endDate,
    updatedAt: now,
  };

  if (existing) {
    await tx
      .update(subscriptions)
      .set(values)
      .where(eq(subscriptions.id, existing.id));
  } else {
    await tx.insert(subscriptions).values({
      userId: params.userId,
      startDate: now,
      ...values,
    });
  }

  return endDate;
}

// ---------------------------------------------------------------------------
// CV unlocks — the KES 200 one-off
// ---------------------------------------------------------------------------

/** Credits bought but not yet spent on a CV. */
export async function countUnspentCvCredits(userId: string): Promise<number> {
  const rows = await db
    .select({ id: cvUnlocks.id })
    .from(cvUnlocks)
    .where(and(eq(cvUnlocks.userId, userId), isNull(cvUnlocks.cvId)));

  return rows.length;
}

/** Every CV of this user's that has had a credit spent on it. */
export async function listUnlockedCvIds(userId: string): Promise<Set<string>> {
  const rows = await db
    .select({ cvId: cvUnlocks.cvId })
    .from(cvUnlocks)
    .where(eq(cvUnlocks.userId, userId));

  return new Set(rows.flatMap(({ cvId }) => cvId ?? []));
}

/** Whether this specific CV has had a credit spent on it. */
export async function isCvUnlocked(cvId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: cvUnlocks.id })
    .from(cvUnlocks)
    .where(eq(cvUnlocks.cvId, cvId))
    .limit(1);

  return Boolean(row);
}

/**
 * Bind the oldest unspent credit to a CV. Returns false when the user has none.
 *
 * The update is conditional on `cvId IS NULL`, so two concurrent requests
 * cannot spend the same credit twice — the loser updates zero rows.
 */
export async function spendCvCredit(
  userId: string,
  cvId: string
): Promise<boolean> {
  if (await isCvUnlocked(cvId)) return true; // already paid for; nothing to do

  const [credit] = await db
    .select({ id: cvUnlocks.id })
    .from(cvUnlocks)
    .where(and(eq(cvUnlocks.userId, userId), isNull(cvUnlocks.cvId)))
    .orderBy(cvUnlocks.createdAt)
    .limit(1);

  if (!credit) return false;

  const bound = await db
    .update(cvUnlocks)
    .set({ cvId, spentAt: new Date() })
    .where(and(eq(cvUnlocks.id, credit.id), isNull(cvUnlocks.cvId)))
    .returning({ id: cvUnlocks.id });

  return bound.length > 0;
}

/** Record a purchased credit. Called from `fulfilPayment`, in its transaction. */
export async function grantCvCredits(
  tx: DbExecutor,
  params: { userId: string; paymentId: string; credits: number }
): Promise<void> {
  await tx.insert(cvUnlocks).values(
    Array.from({ length: params.credits }, () => ({
      userId: params.userId,
      paymentId: params.paymentId,
    }))
  );
}

// ---------------------------------------------------------------------------
// Template entitlement
// ---------------------------------------------------------------------------

async function isPremiumTemplate(templateId: string): Promise<boolean | null> {
  const [template] = await db
    .select({ isPremium: templates.isPremium })
    .from(templates)
    .where(eq(templates.id, templateId))
    .limit(1);

  return template ? template.isPremium : null;
}

/**
 * Whether a user may build a CV on a given template.
 *
 * Template access is the product's actual paywall — free users get the one
 * basic template, everything else is premium. This must be checked server-side
 * on every write path: the lock icon in TemplateStep is presentation only, and
 * a client can post any templateId it likes.
 *
 * `cvId` scopes the check to an existing CV, which matters for the KES 200
 * unlock: that buys one *specific* CV, not the user's whole account.
 */
export async function canUseTemplate(
  userId: string,
  templateId: string,
  cvId?: string
): Promise<boolean> {
  const premium = await isPremiumTemplate(templateId);

  // Unknown template: reject rather than silently allow.
  if (premium === null) return false;
  if (!premium) return true;

  if (await isPaidUser(userId)) return true;
  if (cvId && (await isCvUnlocked(cvId))) return true;

  return false;
}

export type TemplateAccess =
  | { allowed: true; spendCredit: boolean }
  | { allowed: false; hasCredit: false };

/**
 * Same question as `canUseTemplate`, but for a CV that does not exist yet, and
 * it also reports whether granting access will consume a credit — so the caller
 * can bind that credit to the row it is about to create.
 */
export async function resolveTemplateAccess(
  userId: string,
  templateId: string
): Promise<TemplateAccess> {
  const premium = await isPremiumTemplate(templateId);

  if (premium === null) return { allowed: false, hasCredit: false };
  if (!premium) return { allowed: true, spendCredit: false };

  if (await isPaidUser(userId)) return { allowed: true, spendCredit: false };

  if ((await countUnspentCvCredits(userId)) > 0) {
    return { allowed: true, spendCredit: true };
  }

  return { allowed: false, hasCredit: false };
}

/** Whether a CV's PDF should be watermarked. */
export async function shouldWatermark(
  userId: string,
  cvId: string
): Promise<boolean> {
  if (await isPaidUser(userId)) return false;
  return !(await isCvUnlocked(cvId));
}
