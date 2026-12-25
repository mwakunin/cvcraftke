# CLAUDE.md

Guidance for Claude Code (and humans returning after a long gap) working in this repo.

## What this is

**CVCraft Kenya** — an AI job-application SaaS for the Kenyan market. Five product surfaces:

| Surface | Route | State |
|---|---|---|
| Marketing landing page | `/` | Complete |
| Auth (email+password, Google, verify, reset) | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | Working |
| CV builder (7-step wizard → PDF) | `/dashboard/cvs` | Full CRUD + duplicate |
| ATS scanner | on the CV detail page | Bedrock-scored, premium-gated |
| Cover letter generator (AI) | `/dashboard/cover-letters/new` | Working |
| Portfolio microsites + analytics | `/portfolio/[subdomain]`, `/dashboard/portfolios/new` | Working |
| Subscriptions (M-Pesa STK Push) | `/dashboard/subscription` | Working against Daraja sandbox |

**Business model — three ways to pay, all via M-Pesa STK push:**

| | Price | Grants |
|---|---|---|
| Single CV | KES 200 once | One *specific* CV: any template, no watermark, never expires |
| Premium | KES 999 / 30 days | Everything, account-wide, for the period |
| Annual | KES 6,999 / 365 days | Same, cheaper per month |

No free trial — the free tier *is* the trial: one template (`classic-professional`), watermarked
PDFs, 3 AI suggestions/day, 1 cover letter/week. Subscriptions never auto-renew; `endDate` governs
access. A single-CV unlock is consumed, not rented — see *Entitlements*.

**Going live needs production Daraja credentials** — a registered Paybill/Till plus a Go-Live
review. Sandbox works today.

## Status

The project sat untouched between **2025-11-14** and **2026-08-16**. During that gap it had
never once built: 217 TypeScript errors, no migrations, empty `.next/`. It now builds, typechecks
clean, lints clean, has 47 tests running in CI, and takes payments. `AUDIT.md` records what was
wrong and what remains. Treat anything under *Not built yet* as genuinely absent rather than
merely broken.

## Stack

- **Next.js 16** (App Router) · **React 19** · TypeScript strict
- **Drizzle ORM** + **Neon** serverless Postgres
- **Better Auth** — email+password and Google OAuth
- **AWS Bedrock** (Claude) for all AI generation
- **Resend** + React Email for transactional mail
- **Arcjet** for rate limiting and shield
- **Sentry** + **PostHog** for errors and analytics · **Vitest** for tests
- **shadcn/ui** (new-york) + **Tailwind v4** · TanStack Query · Zod v4 · sonner

## Commands

```bash
pnpm dev            # dev server on :3000
pnpm build          # production build
pnpm typecheck      # tsc --noEmit — keep this at zero
pnpm lint           # eslint — keep at zero errors
pnpm test           # vitest unit tests

pnpm db:generate    # generate SQL migrations from lib/db/schema.ts
pnpm db:push        # push schema straight to the database
pnpm db:migrate     # apply generated migrations
pnpm db:studio      # Drizzle Studio
pnpm db:seed        # seed CV templates (lib/db/seed.ts)

pnpm email:dev      # React Email preview on :3001
```

`pnpm install` needs `pnpm-workspace.yaml`'s `allowBuilds` entries — `sharp`, `esbuild`, and
`unrs-resolver` are non-functional without their install scripts.

## Repo map

```
app/
  (auth)/            login, register, forgot/reset password, verify email
  (dashboard)/       authenticated pages; layout.tsx does the session redirect
  (legal)/           privacy, terms, refund
  api/               route handlers
  portfolio/[subdomain]/   public portfolio microsites
components/
  landing/           marketing page sections
  cv-builder/        7-step wizard (steps/ holds each step)
  portfolio/         builder, preview, public site renderer
  dashboard/         nav, sidebar, stats, activity
  ui/                shadcn primitives + Icons barrel
lib/
  ai/bedrock.ts      Bedrock client — generateText(), parseJsonResponse()
  ai/prompts.ts      prompt templates
  arcjet.ts          rate limit rules
  api-error.ts       route handler helpers (see Conventions)
  auth/              Better Auth server config + client hooks
  db/                schema.ts, seed.ts, migrations/
  email/             notifications.ts + templates/ (one system)
  mpesa/             Daraja client, phone normalization, settle/fulfil
  plans.ts           product catalog — the only place prices live
  pdf/generator.tsx  React-PDF CV renderer
  storage.ts         S3-compatible object storage for avatars
  subscription.ts    tier + CV-unlock entitlement helpers
```

### Traps

- **`lib/pdf/generator.tsx` is `.tsx`, not `.ts`** — it contains JSX. It shipped as `.ts` and
  produced 206 of the original 217 errors. Don't rename it back.
- **`CVsList` lives at `components/cv/CVsList.tsx`**, not `components/dashboard/cvs/`.
- **`/portfolio` must never be added to `middleware.ts`'s `protectedRoutes`** — it serves the
  *public* portfolio microsites, and protecting it redirects every visitor to login. This was a live
  bug once the middleware started loading.
- **`lib/env.ts` is imported from `instrumentation.ts`** so it runs at server boot. Never import it
  from a client component — it reads server-only secrets and will crash the bundle.

## Conventions

### Route handlers

Use the helpers in `lib/api-error.ts` rather than hand-rolling responses:

```ts
export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(req.headers);      // throws ApiError(401)
    const data = await validateBody(req, someZodSchema);  // throws ZodError
    // ...authorize, then act
    return successResponse({ id }, 201);
  } catch (error) {
    return handleApiError(error);                         // maps Zod/ApiError/unknown
  }
}
```

Order is always **session → validate → authorize → act**. Most routes still use the older
inline `NextResponse.json` style; migrate them opportunistically when you touch one.

### Next.js 16 specifics

- **`params` is a Promise.** Every dynamic route must `const { id } = await params;` and type the
  prop as `{ params: Promise<{ id: string }> }`.
- Server components call `auth.api.getSession({ headers: await headers() })`.

### Zod v4

`ZodError` exposes **`.issues`**, not `.errors`. The v3 spelling typechecks nowhere and throws at
runtime.

### Database

- Query with Drizzle's SQL-like builder. There is no `db.raw` — use the `sql` tagged template.
- `cvs.id` is `uuid`; any FK pointing at it must also be `uuid`.
- Ownership is checked in the handler (`eq(table.userId, session.user.id)`), not by RLS.

### Subscriptions and gating

**Tier is not on the session.** `session.user.tier` is always `undefined` — reading it was a live
paywall bypass. Always resolve through `lib/subscription.ts` (see *Entitlements* below):

```ts
import { isPaidUser } from "@/lib/subscription";

if (!(await isPaidUser(session.user.id))) { /* 403 */ }
```

### AI

All generation goes through `lib/ai/bedrock.ts`:

```ts
const result = await generateText(prompt, { maxTokens: 1000, effort: "low" });
const parsed = parseJsonResponse<Shape>(result.text);
```

- Default model is `anthropic.claude-opus-5`; override with `BEDROCK_MODEL_ID` if your AWS account
  routes through a cross-region inference profile (`us.anthropic.…`).
- **Do not pass `temperature`/`top_p`/`top_k`** — current Claude models reject them. Use `effort`
  (`low` … `max`) to trade depth against cost.
- Always parse model JSON with `parseJsonResponse`, never bare `JSON.parse` — it strips markdown
  fences and preamble.
- `generateText` returns real Bedrock token counts; write those to `aiUsage`, don't estimate.

### Entitlements

Template access is the paywall, and there are **two ways to hold it** — an active subscription
(account-wide) or a spent CV unlock (that one CV only). Everything lives in `lib/subscription.ts`:

| Question | Use |
|---|---|
| Can this user create a CV on this template? | `resolveTemplateAccess(userId, templateId)` — also reports whether saying yes will spend a credit |
| Can this user put this template on *this existing* CV? | `canUseTemplate(userId, templateId, cvId)` |
| Should this CV's PDF be watermarked? | `shouldWatermark(userId, cvId)` |
| How many unlocks do they have left? | `countUnspentCvCredits(userId)` |

Call these on **every write path** that accepts a `templateId` — the lock icon in `TemplateStep` is
presentation only and a client can post anything. Both `POST /api/cv` and `PATCH /api/cv/[id]` check,
or a free user could create on the free template and then edit their way onto a premium one.

**Two invariants keep KES 200 from buying unlimited CVs**, and both have been broken once already:

1. **Deleting an unlocked CV must not refund the credit.** `cv_unlocks.cvId` is `ON DELETE CASCADE`,
   deliberately not `SET NULL` — otherwise: create premium CV, download clean, delete, repeat.
2. **A duplicate of an unlocked CV is locked.** `POST /api/cv/[id]/duplicate` re-checks entitlement
   and spends a second credit if there is one.

Prices live in `lib/plans.ts` and nowhere else. Never accept an amount from the client; take a
`planId` and look it up. `Product` is a discriminated union — branch on `kind`
(`"subscription"` | `"cv_unlock"`) so a new product can't silently take the subscription path.

### Payments (M-Pesa)

`lib/mpesa/` wraps Safaricom Daraja: `client.ts` (OAuth token caching, STK push, STK query),
`phone.ts` (MSISDN normalization — Daraja needs `2547XXXXXXXX` and fails quietly otherwise), and
`callback-url.ts` (the secret path segment).

Three rules govern `app/api/payments/mpesa/callback/[secret]/route.ts`, and none are optional —
**Safaricom does not sign callbacks**, so it is an unauthenticated public POST:

1. **Never trust the body** for user, plan, or amount. Look the payment up by `CheckoutRequestID`
   and read those back from the `payments` row. The body supplies only the result code and receipt.
2. **Be idempotent.** Safaricom retries; a row already in a terminal state is a no-op. Double-applying
   would extend a subscription twice.
3. **Always answer 200.** A non-2xx just makes Safaricom retry a request that is already broken.

**Assume the callback may never arrive** — the user ignores the prompt, or delivery is lost. That is
why `settlePendingPayment()` (`lib/mpesa/settle.ts`) exists and is shared by the polled status
endpoint and `POST /api/payments/reconcile`.

The reconcile sweep runs from **`.github/workflows/reconcile.yml`** every 15 minutes. It needs two
repository secrets — `APP_URL` (deployment origin, no trailing slash) and `CRON_SECRET` (matching
the deployment's). Run it by hand from the Actions tab to smoke-test those. The route answers both
`POST` and `GET` on the same secret, because several hosted cron services can only issue `GET`; a
scheduler that silently 405s is worse than an unfashionable verb.

Without that sweep, a payment whose callback was lost sits `pending` and the user gets nothing for
their money — the status endpoint only rescues them while their browser is still polling.

Local development needs a public HTTPS tunnel (`cloudflared` / `ngrok`) — Safaricom cannot reach
`localhost`. Sandbox test MSISDN is `254708374149`, shortcode `174379`.

### Passwords

Never hash or compare passwords directly. Better Auth uses scrypt; a previous version of the
change-password route used bcrypt and silently corrupted credentials. Use `auth.api.changePassword`.

## Environment

Copy `.env.example` to `.env.local`. Required: `DATABASE_URL`, `BETTER_AUTH_SECRET` (32+ chars),
`BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `GOOGLE_CLIENT_ID`/`SECRET`, `AWS_*`, `ARCJET_KEY`,
`RESEND_API_KEY`, `RESEND_FROM_EMAIL`.

Payments need `MPESA_ENV`, `MPESA_CONSUMER_KEY`/`SECRET`, `MPESA_PASSKEY`, `MPESA_SHORTCODE`,
`MPESA_CALLBACK_URL` (public HTTPS — a tunnel in dev, never localhost) and `MPESA_CALLBACK_SECRET`
(`openssl rand -hex 32`). Without them the payment routes return 503 rather than failing obscurely.
`CRON_SECRET` guards the reconciliation sweep. `MPESA_INITIATOR_NAME`/`MPESA_SECURITY_CREDENTIAL`
are B2C/reversal fields and are unused by STK push.

Optional: `BEDROCK_MODEL_ID`, `S3_BUCKET`/`S3_PUBLIC_URL`/`S3_ENDPOINT` (avatar uploads return 503
without these), `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY`.

`drizzle-kit` runs outside Next.js, so `drizzle.config.ts` loads `.env.local` via dotenv itself.

## Not built yet

Do not assume these exist — they are advertised in the UI but have no implementation:

- **Cover letter and portfolio index pages.** Only `/new` exists for each; the sidebar links there.
- **Automated refunds.** `/refund` states the policy; processing is manual.
- **CV read/update/delete API.** Only `POST /api/cv` exists. CVs cannot be edited after creation
  and there is no `/cvs/[id]` page.
- **Sentry wiring.** No `instrumentation.ts`, no `withSentryConfig`. Every `captureException` is a
  no-op.
- **Tests and CI.** None.

See `AUDIT.md` for the full findings list and remaining work.

## Git

`origin/main` carries a merged PR #1 ("Fix critical issues and improve error handling") that
introduced `lib/api-error.ts`. Revival work (phases A–C of `AUDIT.md`) landed on `fix/revive`.
