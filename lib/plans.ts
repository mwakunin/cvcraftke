// lib/plans.ts
import type { Tier } from "@/lib/subscription";

/**
 * The product catalog — the single source of truth for what things cost.
 *
 * Amounts are integer KES because that is what M-Pesa accepts. The API takes a
 * product id and looks the price up here; it never accepts an amount from the
 * client. `components/landing/Pricing.tsx` renders from this module so the
 * marketing copy and the charge can't drift apart.
 *
 * Two shapes of product, deliberately a discriminated union: a subscription
 * grants a tier for a period, a one-off grants a consumable credit. Branching
 * on `kind` keeps the payment callback exhaustive, so a future product cannot
 * silently fall through the subscription path.
 */

interface BaseProduct {
  id: ProductId;
  name: string;
  /** Integer KES. M-Pesa rejects decimals. */
  amountKes: number;
  description: string;
  /** Shown on the M-Pesa statement; Safaricom truncates around 12 chars. */
  accountReference: string;
}

export interface SubscriptionPlan extends BaseProduct {
  kind: "subscription";
  tier: Tier;
  /** How long one payment buys. */
  durationDays: number;
  period: string;
}

export interface OneOffProduct extends BaseProduct {
  kind: "cv_unlock";
  /** Credits granted per purchase. */
  credits: number;
}

export type Product = SubscriptionPlan | OneOffProduct;

/** Tuple (not array) so `z.enum(PRODUCT_IDS)` narrows to ProductId. */
export const PRODUCT_IDS = ["single_cv", "premium", "annual"] as const;

export type ProductId = (typeof PRODUCT_IDS)[number];

/**
 * Typed per key, not as `Record<ProductId, Product>` — otherwise every lookup
 * widens to the union and callers lose access to `period`, `tier`, etc. without
 * narrowing. It still satisfies `Record<ProductId, Product>` structurally.
 */
export const PRODUCTS: {
  single_cv: OneOffProduct;
  premium: SubscriptionPlan;
  annual: SubscriptionPlan;
} = {
  single_cv: {
    kind: "cv_unlock",
    id: "single_cv",
    name: "Single CV",
    amountKes: 200,
    credits: 1,
    description: "One CV for good: any design, no watermark",
    accountReference: "CVCraftONE",
  },
  premium: {
    kind: "subscription",
    id: "premium",
    name: "Premium",
    tier: "premium",
    amountKes: 999,
    durationDays: 30,
    period: "month",
    description: "Everything, for 30 days",
    accountReference: "CVCraftPRM",
  },
  annual: {
    kind: "subscription",
    id: "annual",
    name: "Annual",
    tier: "annual",
    amountKes: 6999,
    durationDays: 365,
    period: "year",
    description: "Everything, for 42% less than paying monthly",
    accountReference: "CVCraftANN",
  },
};

export function isProductId(value: unknown): value is ProductId {
  return typeof value === "string" && value in PRODUCTS;
}

export function getProduct(id: ProductId): Product {
  return PRODUCTS[id];
}

/** The two recurring plans, for the pricing page. */
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  PRODUCTS.premium,
  PRODUCTS.annual,
];

/** Format for display, e.g. 6999 -> "6,999". */
export function formatKes(amount: number): string {
  return amount.toLocaleString("en-KE");
}

/**
 * Free-tier allowances, as advertised on the pricing page. lib/arcjet.ts enforces
 * the suggestions, and app/api/cover-letter/route.ts the letters.
 */
export const FREE_TIER_LIMITS = {
  aiSuggestionsPerDay: 3,
  coverLettersPerWeek: 1,
} as const;

/** The one template free users may use. Everything else requires payment. */
export const FREE_TEMPLATE_ID = "classic-professional";
