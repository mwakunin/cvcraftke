# CVCraft Kenya — Code Audit

Audit of the codebase after ~9 months untouched (last commit 2025-11-14, audited 2026-08-16).

**Headline finding: the project had never successfully built.** `tsc --noEmit` reported **217
errors**, `.next/` contained only `types/`, and `lib/db/migrations/` was empty — no migration had
ever been generated.

All phases below are **done**; what is left is listed under *Still open* at the end.

| | Before | After |
|---|---|---|
| TypeScript errors | 217 | **0** |
| ESLint problems | 89 | **0 errors** (1 external-library warning) |
| `pnpm build` | never succeeded | **succeeds** |
| Tests | none | **47 passing**, running in CI |
| Migrations generated | 0 | **13 tables**, tracked in git |
| Ways to pay | none | **3** — KES 200 one-off, 999/mo, 6,999/yr |

---

## ✅ Phase A — Build blockers (done)

- [x] **1. `lib/pdf/generator.ts` contained JSX under a `.ts` extension** — 206 of the 217 errors.
      Renamed to `.tsx`.
- [x] **2. Truncated `<a` tag** at `components/cover-letter/CoverLetterForm.tsx:283` — the opening
      tag had been lost, leaving a bare `href=`. 11 errors.
- [x] **3. Seven imported modules did not exist.** Created:
  - `lib/ai/bedrock.ts` — the Bedrock client. **The entire AI feature had no implementation**;
    all three AI routes imported a `generateText` that was never written.
  - `lib/arcjet.ts` — `aj` + token-bucket rules.
  - `lib/analytics/posthog.tsx` — `PostHogProvider`, imported by `app/layout.tsx` (broke every page).
  - `components/ui/sonner.tsx`, `table.tsx`, `accordion.tsx` — generated via the shadcn CLI.
  - Fixed the `CVsList` import path (file lives at `components/cv/`, not `components/dashboard/cvs/`).
- [x] **4. Missing icons and imports** — `Icons.x`/`lock`/`github`/`refresh` were used but never
      exported; `Icons`, `Badge`, `Textarea`, and drizzle's `and` were used without imports.
- [x] **5. Two more truncated files** — `SkillsStep.tsx:37` had a `useState` missing its generic
      opening bracket; `cv-download-reminder.tsx` referenced a styles block that was never written
      ("// Styles similar to above...") and was missing its `Section` import.
- [x] **6. Housekeeping** — added `typecheck` script; deleted the stray `package.json.tmp`; removed
      the junk packages `icons@1.0.0` and `textarea@0.3.0` (npm squatters, never imported); moved
      `shadcn` to devDependencies; declared the undeclared `dotenv` and `tsx`.

## ✅ Phase B — Runtime breakage (done)

- [x] **7. All 6 dynamic routes used sync `params`.** Next 15+ makes `params` a Promise, so every
      `params.id` was wrong. Migrated the API routes and `portfolio/[subdomain]/page.tsx`.
- [x] **8. `error.errors` on ZodError in 5 places** — Zod v4 renamed it to `.issues`. This included
      the brand-new `lib/api-error.ts`, i.e. PR #1 introduced the bug into the very utility meant
      to standardise error handling.
- [x] **9. `db.raw()` does not exist in Drizzle** — `portfolio/[id]/track` used
      `db.raw("views + 1")`. Replaced with the `sql` tagged template.
- [x] **10. `contact/route.ts` imported `user`** from the schema; the export is `users`.
- [x] **11. `resetPasswordSchema` had no `token` field** yet the route destructured `token` from
      the parse result — it was always `undefined`, so **password reset could never work**. Also
      corrected the Better Auth call shape (`newPassword`, not `password`).
- [x] **12. Tailwind v3 config on a v4 install.** `globals.css` mixed v3 `@tailwind` directives
      with v4 `@plugin`/`@custom-variant` and carried *two* conflicting token sets. Rewritten as
      CSS-first v4 (`@import "tailwindcss"`); deleted `tailwind.config.ts`. Primary was restored to
      the CVCraft blue rather than shadcn's default near-black.
- [x] **13. `drizzle.config.ts` used removed keys** (`driver: "pg"`, `connectionString`). Updated to
      `dialect`/`url` for drizzle-kit 0.31.
- [x] **14. FK type mismatch** — `cvs.id` is `uuid` but `coverLetters.cvId`/`portfolios.cvId` were
      `text`, which blocked migration generation. Also tightened defaulted `cvs` columns to
      `notNull()` so the types match reality.
- [x] **15. `lib/auth/auth.ts` used several non-existent Better Auth options** — `passwordStrength`,
      a top-level `resetPassword` block, and an array-shaped `hooks.after`. Rewritten against the
      real API (`sendResetPassword`, `createAuthMiddleware`).

## ✅ Phase C — Security (done)

- [x] **16. The premium paywall was completely bypassed.** Eight call sites read
      `(session.user as any).tier`, but tier lives on the `subscriptions` table and is never added
      to the session — so it was always `undefined`, `tier === "free"` was always false, and
      **every user was treated as premium**. Added `lib/subscription.ts` (`getUserTier` /
      `isPaidUser`) and routed all gating through it.
- [x] **17. Password changes silently corrupted credentials.** The route hashed and compared with
      **bcrypt** while Better Auth uses **scrypt**: verification always failed, and a "successful"
      change wrote a hash Better Auth could never read. Replaced with `auth.api.changePassword`.
- [x] **18. Mass assignment on `PATCH /api/portfolio/[id]`** — the raw request body was spread into
      the UPDATE, letting a client set `views`, `userId`, `isPublished`, or `customDomain`. Now
      validated against a strict Zod allowlist.
- [x] **19. Two unauthenticated endpoints had no abuse protection.** `/track` (inflates a public
      view counter) and `/contact` (**sends email — an open spam relay** aimed at the portfolio
      owner) now carry Arcjet token buckets, and contact input is Zod-validated.
- [x] **20. Removed the non-viable `checkRateLimit`** from `lib/api-error.ts` — an in-memory
      `global` Map is per-instance and resets on every cold start, so it cannot rate-limit on
      serverless. It was also never called.
- [x] **21. Avatar uploads wrote to the local filesystem** (`public/avatars/`, a directory that did
      not exist) — impossible on a read-only serverless FS. Moved to S3-compatible object storage
      via `lib/storage.ts`; returns 503 when unconfigured. Re-encoding through sharp now also
      validates that the bytes are genuinely an image, rather than trusting the client MIME type.
- [x] **22. AI cost tracking was fabricated** — `tokensUsed: text.length / 4` with a hardcoded
      `cost`. Now records real Bedrock token counts and the actual model ID.
- [x] **23. Unguarded `JSON.parse` on raw model output** — one markdown fence and the route 500s.
      Added `parseJsonResponse`, which strips fences and preamble.

---

## ✅ Phase E — Monetization (done)

Two findings surfaced while planning this phase, both meaning **premium cost nothing to obtain**:

- [x] **E1. Template gating was UI-only.** `TemplateStep.tsx:85` drew a lock icon, but
      `POST /api/cv` accepted any `templateId` with no check — a free user could `curl` a premium
      template straight into a CV. Since template access *is* the monetization model, this was the
      product's actual paywall and it was bypassable. Added `canUseTemplate()` to
      `lib/subscription.ts` and enforced it server-side.
- [x] **E2. The advertised watermark did not exist.** The Free plan promises "PDF download with
      watermark"; `lib/pdf/generator.tsx` had no watermark logic and the download route had no tier
      check at all. Free users got clean PDFs. Added a `watermark` option, applied when
      `isPaidUser()` is false.
- [x] **E3. Plan prices lived only as display strings** in `Pricing.tsx` (`"6,999"`, with a comma) —
      not chargeable. Added `lib/plans.ts` as the single source of truth; the API takes a plan id and
      never a client-supplied amount, and `Pricing.tsx` renders from it.
- [x] **E4. Rate limits contradicted the pricing page.** Advertised 3/day AI and 1 cover letter per
      week; the code granted 5/day across all AI endpoints with no cover-letter rule. Split into
      separate buckets matching `FREE_TIER_LIMITS`.
- [x] **E5. M-Pesa STK Push implemented** — `lib/mpesa/` (OAuth with token caching, STK push, STK
      query, MSISDN normalization), a `payments` table keyed on a unique `checkoutRequestId`, and
      `initiate` / `callback` / `status` / `reconcile` routes.
- [x] **E6. Callback hardened.** Safaricom does not sign callbacks, so the handler never trusts the
      body for user/plan/amount (it reads them back from the `payments` row), is idempotent against
      retries, and sits behind an unguessable secret path segment.
- [x] **E7. Dropped callbacks no longer strand paying users.** The status endpoint and the
      reconciliation sweep both settle via STK Query, so an ignored prompt or a lost callback still
      resolves instead of sitting `pending` forever.
- [x] **E8. `/dashboard/subscription` built** — it was a 404, and it is where the (now working)
      paywall redirects.
- [x] **E9. `db:seed` never loaded `.env.local`**, so it crashed on a missing `DATABASE_URL` —
      the same class of bug `drizzle.config.ts` had. Fixed with `tsx --env-file`.

**Still required before this earns money:** production Daraja credentials (a registered Paybill/Till
plus Go-Live review), and a scheduler pointed at `POST /api/payments/reconcile`.

## ✅ Phase F — Single-CV product + backlog cleared

### The KES 200 one-off

- [x] **F1. New product: KES 200 unlocks one CV** — any premium template on that CV, watermark-free
      downloads, permanently. A different entitlement shape from the subscriptions (no tier, no
      expiry, attaches to a *specific CV*), so `lib/plans.ts` became a discriminated union — a
      `Product` is either a `SubscriptionPlan` or a `OneOffProduct`, and the payment path switches
      on `kind` so a future product can't silently take the subscription branch.
- [x] **F2. `cv_unlocks` table** — one row per purchased credit; `cvId` null until spent, unique so
      one CV can't consume two. Two ways to spend: implicitly when creating a CV on a premium
      template, or explicitly via `POST /api/cv/[id]/unlock` for a CV that already exists.
- [x] **F3. Closed two leaks that would have made KES 200 buy unlimited CVs:**
      **(a)** the FK was originally `ON DELETE SET NULL`, so deleting an unlocked CV handed the
      credit back — create premium CV, download clean, delete, repeat. Now `CASCADE`: spending is
      final. **(b)** duplicating an unlocked CV would have produced an unlocked copy; the duplicate
      route now re-checks entitlement and the copy is locked.
- [x] **F4. Entitlement checks are CV-aware.** `canUseTemplate` takes an optional `cvId` and
      `shouldWatermark(userId, cvId)` replaces the account-wide `isPaidUser` check at download.
      A lapsed subscriber gets watermarks back — except on a CV they bought outright.

### Backlog

- [x] **25. ATS scanner built** — `POST /api/cv/[id]/ats` wires the already-written
      `ATS_OPTIMIZATION_PROMPT` through Bedrock, persists `atsScore`/`atsLastChecked`, and records
      real token spend. Gated to subscribers or an unlocked CV, behind its own Arcjet bucket (it is
      the most expensive call in the app). Surfaced in a new `AtsPanel` on the CV detail page.
- [x] **26. CV CRUD built.** Worse than the audit recorded: `CVsList` was already calling
      `DELETE /api/cv/[id]` and `POST /api/cv/[id]/duplicate` and linking to two pages —
      **none of the four existed**, so every action on the CV list failed. Added the route
      (GET/PATCH/DELETE), duplicate, and the view + edit pages. PATCH re-checks template
      entitlement, so a free user can't edit their way onto a premium template.
- [x] **27. Routes unified and dead links removed.** `/cvs` moved to `/dashboard/cvs` to match the
      ~13 links already pointing there. Real `/privacy`, `/terms`, `/refund` pages written for a
      Kenyan M-Pesa SaaS. Links to `/blog`, `/careers`, `/examples`, `/about`, `/cookies`,
      `/dashboard/help`, `/dashboard/templates` removed rather than stubbed.
- [x] **27b. Live middleware bug found and fixed** — `/portfolio` was in `protectedRoutes`, so once
      PR #1 repaired the middleware filename, **every public portfolio visitor would have been
      redirected to login**, defeating the entire feature. It was latent only because the
      middleware had never loaded.
- [x] **28. One email system.** `lib/email/index.ts` (its own Resend client, different `from`,
      duplicate welcome email) deleted; the `emails/` templates moved into `lib/email/templates/`
      and are served through `EmailNotifications`.
- [x] **29. Sentry configured** — `instrumentation.ts`, client/server/edge configs, and
      `withSentryConfig`. Session replay is deliberately off: CV builder screens hold personal data.
- [x] **30. Env validation runs** — `lib/env.ts` is imported from `instrumentation.ts`, so a
      misconfigured deploy fails at boot rather than at the first request that needs the variable.
- [x] **31. Migrations tracked** — removed from `.gitignore` and committed.
- [x] **32. ESLint clean** — 89 problems to **0 errors**. Not blanket-silenced: `generateCVPDF(cv as
      any)` was hiding a genuine shape mismatch (it was typed `CVFormData` but every caller passes a
      DB row), now correctly typed. One warning remains, from the React Compiler about
      `react-hook-form`'s `watch()` — external library, not fixable here.
- [x] **32b. Removed fabricated dashboard data.** `ActivityFeed` shipped a hardcoded list —
      "Enhanced 3 bullet points", "For Safaricom application" — shown to every user regardless of
      what they had done, and `stats.portfolios` was hardcoded `0`. Both now use real data.
- [x] **33. Tests + CI** — Vitest with 47 unit tests over the load-bearing pure logic (phone
      normalization, callback-secret comparison, LLM JSON parsing, plan catalog). GitHub Actions
      runs typecheck → lint → test → build.
- [x] **34. `setup.sh` deleted** — half-truncated, undefined shell vars, deprecated CLI.
- [x] **35. `bcryptjs` + `@types/bcryptjs` dropped** — unused since the password route moved to
      Better Auth.
- [x] **35b. `db:seed` never loaded `.env.local`** and crashed on a missing `DATABASE_URL` — the
      same class of bug `drizzle.config.ts` had. Fixed with `tsx --env-file`.

---

## ⬜ Still open

- [ ] **Production M-Pesa credentials.** Everything works against the Daraja sandbox; going live
      needs a registered Paybill/Till and a Go-Live review.
- [x] **Reconciliation is scheduled** — `.github/workflows/reconcile.yml` calls the sweep every 15
      minutes and fails the run on a non-200 so a broken deployment is noisy rather than silent.
      Set the `APP_URL` and `CRON_SECRET` repository secrets to arm it. The route now answers `GET`
      as well as `POST`, since several hosted cron services can only issue `GET` — pointing one at a
      `POST`-only route would have 405'd on every firing.
- [ ] **Cover letter and portfolio list pages.** The sidebar now points at `/new` for both, because
      no index page exists.
- [ ] **M-Pesa Ratiba** (auto-renew standing orders) and **automated refunds** via the B2C API —
      `/refund` documents the policy, but processing is manual.

---

## Verified clean

- `.env.local` is correctly gitignored and was never committed — **no secret leakage** in git history.
- Ownership checks on CV download, portfolio update/delete, and portfolio analytics were already
  correct.
- The dashboard was never actually unprotected: `app/(dashboard)/layout.tsx` does a server-side
  session redirect, so the inert middleware (its filename had a leading space, so Next never loaded
  it — fixed in PR #1) was not an open door.
