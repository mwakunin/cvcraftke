// lib/db/schema.ts
import { pgTable, text, timestamp, uuid, boolean, integer, jsonb, pgEnum, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// ============================================
// ENUMS
// ============================================

export const subscriptionTierEnum = pgEnum('subscription_tier', [
  'free',
  'starter',
  'premium',
  'annual',
  'lifetime'
]);

export const templateCategoryEnum = pgEnum('template_category', [
  'professional',
  'creative',
  'tech',
  'modern',
  'academic'
]);

export const subscriptionStatusEnum = pgEnum('subscription_status', [
  'active',
  'cancelled',
  'expired',
  'trial'
]);

export const paymentStatusEnum = pgEnum('payment_status', [
  'pending',
  'success',
  'failed',
  'cancelled'
]);

// ============================================
// AUTH TABLES
// ============================================

export const users = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull(),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
  
  // Additional profile fields
  phone: text('phone'),
  location: text('location'),
  bio: text('bio'),
  website: text('website'),
  
  // Account status
  isActive: boolean('is_active').notNull().default(true),
  isBanned: boolean('is_banned').notNull().default(false),
  banReason: text('ban_reason'),
  lastLoginAt: timestamp('last_login_at'),
}, (table) => ({
  emailIdx: index('email_idx').on(table.email),
}));

export const sessions = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
}, (table) => ({
  tokenIdx: index('session_token_idx').on(table.token),
}));

export const accounts = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull(),
  updatedAt: timestamp('updatedAt').notNull(),
});

export const verifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt'),
  updatedAt: timestamp('updatedAt'),
});

// ============================================
// SUBSCRIPTION TABLES
// ============================================

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tier: subscriptionTierEnum('tier').notNull().default('free'),
  status: subscriptionStatusEnum('status').notNull().default('active'),
  
  // Payment info
  mpesaTransactionId: text('mpesa_transaction_id'),
  amount: integer('amount'), // in KES
  
  // Subscription dates
  startDate: timestamp('start_date').defaultNow(),
  endDate: timestamp('end_date'),
  trialEndsAt: timestamp('trial_ends_at'),
  
  // Renewal
  autoRenew: boolean('auto_renew').default(false),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('subscription_user_id_idx').on(table.userId),
}));

// ============================================
// PAYMENTS (M-Pesa STK Push)
// ============================================

/**
 * One row per STK push attempt.
 *
 * An STK push is asynchronous: it can succeed, fail, time out, or be abandoned
 * at the PIN prompt, and the result arrives later on an unauthenticated
 * callback. The row's own `id` is in the callback URL we give Safaricom, and
 * `checkoutRequestId` must match too. The callback body is never trusted for
 * amount, plan, or user; those are read back from this row.
 */
export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),

  // SET NULL, not CASCADE: transaction records are kept for seven years (see
  // the privacy policy), so they have to outlive a deleted account.
  userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),

  // Safaricom correlation IDs. Null until the push is accepted — the row is
  // written first, so a payment can never exist that we have no record of.
  checkoutRequestId: text('checkout_request_id').unique(),
  merchantRequestId: text('merchant_request_id'),

  // What we intended to sell — the source of truth on callback
  planId: text('plan_id').notNull(),
  amount: integer('amount').notNull(), // integer KES
  phone: text('phone').notNull(),      // normalised 2547XXXXXXXX

  status: paymentStatusEnum('status').notNull().default('pending'),

  // Populated from the callback / STK query
  mpesaReceiptNumber: text('mpesa_receipt_number'),
  resultCode: integer('result_code'),
  resultDesc: text('result_desc'),
  completedAt: timestamp('completed_at'),

  // When the buyer actually received what they paid for. `success` with this
  // still null means "paid but not delivered", and the sweep retries it.
  fulfilledAt: timestamp('fulfilled_at'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}, (table) => ({
  userIdIdx: index('payment_user_id_idx').on(table.userId),
  statusIdx: index('payment_status_idx').on(table.status),
}));

// ============================================
// CV UNLOCKS (the KES 200 one-off)
// ============================================

/**
 * One row per purchased CV unlock — a consumable credit.
 *
 * `cvId` null means bought but not yet spent; binding it to a CV spends it and
 * permanently unlocks that CV (any template, no watermark). Unlike a
 * subscription this never expires, and it does not follow the user — it follows
 * the single CV it was spent on. Duplicating an unlocked CV therefore produces
 * a locked copy, or KES 200 would buy unlimited CVs.
 */
export const cvUnlocks = pgTable('cv_unlocks', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),

  // Null until spent. Unique so one CV can never consume two credits.
  //
  // CASCADE, deliberately not SET NULL: if deleting the CV released the credit,
  // a user could create a premium CV, download it clean, delete it, and get the
  // credit back — making one KES 200 payment buy unlimited CVs. Spending is
  // final; the payment record itself lives on in `payments`.
  cvId: uuid('cv_id').unique().references(() => cvs.id, { onDelete: 'cascade' }),

  // Which payment minted this credit — makes double-granting detectable if a
  // callback is ever replayed past the idempotency guard.
  paymentId: uuid('payment_id').references(() => payments.id, { onDelete: 'set null' }),

  spentAt: timestamp('spent_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index('cv_unlock_user_id_idx').on(table.userId),
}));

// ============================================
// CV TABLES
// ============================================

export const cvs = pgTable('cvs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  // Basic info
  title: text('title').notNull(),
  templateId: text('template_id').notNull(),
  accentColor: text('accent_color').notNull().default('#3b82f6'),
  isDefault: boolean('is_default').notNull().default(false),
  
  // Personal Info
  personalInfo: jsonb('personal_info').$type<{
    fullName: string;
    headline?: string;
    email: string;
    phone: string;
    location: string;
    linkedIn?: string;
    website?: string;
    github?: string;
  }>().notNull(),
  
  // Professional Summary
  summary: text('summary'),
  summaryEnhanced: text('summary_enhanced'),
  
  // Work Experience
  experience: jsonb('experience').$type<Array<{
    id: string;
    company: string;
    position: string;
    location: string;
    startDate: string;
    endDate?: string;
    current: boolean;
    description: string;
    descriptionEnhanced?: string;
    achievements: string[];
  }>>().default([]),
  
  // Education
  education: jsonb('education').$type<Array<{
    id: string;
    institution: string;
    degree: string;
    field: string;
    location: string;
    startDate: string;
    endDate?: string;
    grade?: string;
    achievements?: string[];
  }>>().default([]),
  
  // Skills
  skills: jsonb('skills').$type<{
    technical: string[];
    soft: string[];
    languages: Array<{
      language: string;
      proficiency: 'native' | 'fluent' | 'intermediate' | 'basic';
    }>;
  }>().default({ technical: [], soft: [], languages: [] }),
  
  // Certifications
  certifications: jsonb('certifications').$type<Array<{
    id: string;
    name: string;
    issuer: string;
    date: string;
    expiryDate?: string;
    credentialId?: string;
    url?: string;
  }>>().default([]),
  
  // Projects (optional, for tech roles)
  projects: jsonb('projects').$type<Array<{
    id: string;
    name: string;
    description: string;
    technologies: string[];
    url?: string;
    github?: string;
  }>>().default([]),
  
  // ATS Score
  atsScore: integer('ats_score'),
  atsLastChecked: timestamp('ats_last_checked'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}, (table) => ({
  userIdIdx: index('cv_user_id_idx').on(table.userId),
}));

// ============================================
// COVER LETTER TABLES
// ============================================

// lib/db/schema.ts (addition)
export const coverLetters = pgTable("cover_letters", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // cvs.id is uuid — this FK must match or migration generation fails.
  cvId: uuid("cv_id").references(() => cvs.id, { onDelete: "set null" }),
  
  jobTitle: text("job_title").notNull(),
  companyName: text("company_name").notNull(),
  hiringManagerName: text("hiring_manager_name"),
  jobDescription: text("job_description"),
  
  content: text("content").notNull(),
  tone: text("tone").notNull().default("professional"),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),

}, (table) => ({
  userIdIdx: index('cover_letter_user_id_idx').on(table.userId),
}));

// ============================================
// PORTFOLIO TABLES
// ============================================

export const portfolios = pgTable("portfolios", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  cvId: uuid("cv_id")
    .notNull()
    .references(() => cvs.id, { onDelete: "cascade" }),
  
  subdomain: text("subdomain").notNull().unique(),
  customDomain: text("custom_domain").unique(),
  
  theme: text("theme").notNull().default("modern"),
  primaryColor: text("primary_color").notNull().default("#3b82f6"),
  fontFamily: text("font_family").notNull().default("Inter"),
  
  showContactForm: boolean("show_contact_form").notNull().default(true),
  showSocialLinks: boolean("show_social_links").notNull().default(true),
  showResume: boolean("show_resume").notNull().default(true),
  
  isPublished: boolean("is_published").notNull().default(false),
  views: integer("views").notNull().default(0),
  
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  ogImage: text("og_image"),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}, (table) => ({
  userIdIdx: index("portfolio_user_id_idx").on(table.userId),
}));

export const portfolioAnalytics = pgTable("portfolio_analytics", {
  id: text("id").primaryKey().$defaultFn(() => nanoid()),
  portfolioId: text("portfolio_id")
    .notNull()
    .references(() => portfolios.id, { onDelete: "cascade" }),
  
  event: text("event").notNull(), // view, contact_form, resume_download
  // No longer written: the privacy policy promises visitors aren't identified.
  metadata: jsonb("metadata"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  /** The hostname of the site the visitor came from, never the full address. */
  referrer: text("referrer"),
  
  createdAt: timestamp("created_at").notNull().defaultNow(),

}, (table) => ({
  portfolioCreatedIdx: index("portfolio_analytics_portfolio_created_idx").on(
    table.portfolioId,
    table.createdAt
  ),
}));

// ============================================
// AI USAGE TRACKING
// ============================================

export const aiUsage = pgTable('ai_usage', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  
  type: text('type').notNull(), // 'summary', 'experience', 'cover_letter', 'ats_scan'
  tokensUsed: integer('tokens_used').notNull(),
  model: text('model').notNull(), // 'claude-3.5-sonnet', 'llama-3.1'
  cost: integer('cost'), // in cents
  
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('ai_usage_user_id_idx').on(table.userId),
  createdAtIdx: index('ai_usage_created_at_idx').on(table.createdAt),
}));

// ============================================
// TEMPLATES
// ============================================

export const templates = pgTable('templates', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  category: templateCategoryEnum('category').notNull(),
  isPremium: boolean('is_premium').default(false),
  previewImage: text('preview_image'),
  
  // Template config
  config: jsonb('config').$type<{
    layout: 'single-column' | 'two-column' | 'sidebar';
    fontFamily: string;
    fontSize: number;
    lineHeight: number;
    sectionSpacing: number;
  }>(),
  
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ============================================
// RELATIONS
// ============================================

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  cvs: many(cvs),
  coverLetters: many(coverLetters),
  portfolios: many(portfolios),
  subscriptions: many(subscriptions),
  payments: many(payments),
  cvUnlocks: many(cvUnlocks),
  aiUsage: many(aiUsage),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
}));

export const cvUnlocksRelations = relations(cvUnlocks, ({ one }) => ({
  user: one(users, {
    fields: [cvUnlocks.userId],
    references: [users.id],
  }),
  cv: one(cvs, {
    fields: [cvUnlocks.cvId],
    references: [cvs.id],
  }),
  payment: one(payments, {
    fields: [cvUnlocks.paymentId],
    references: [payments.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const cvsRelations = relations(cvs, ({ one, many }) => ({
  user: one(users, {
    fields: [cvs.userId],
    references: [users.id],
  }),
  coverLetters: many(coverLetters),
  portfolios: many(portfolios),
}));

export const coverLettersRelations = relations(coverLetters, ({ one }) => ({
  user: one(users, {
    fields: [coverLetters.userId],
    references: [users.id],
  }),
  cv: one(cvs, {
    fields: [coverLetters.cvId],
    references: [cvs.id],
  }),
}));

export const portfoliosRelations = relations(portfolios, ({ one }) => ({
  user: one(users, {
    fields: [portfolios.userId],
    references: [users.id],
  }),
  cv: one(cvs, {
    fields: [portfolios.cvId],
    references: [cvs.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));

export const aiUsageRelations = relations(aiUsage, ({ one }) => ({
  user: one(users, {
    fields: [aiUsage.userId],
    references: [users.id],
  }),
}));
