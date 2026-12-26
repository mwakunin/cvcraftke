# CLAUDE.md

Guidance for Claude Code (and humans returning after a long gap) working in this repo.

## What this is

**CVCraft Kenya** — an AI job-application SaaS for the Kenyan market. Its product surfaces:

| Surface | Route | State |
|---|---|---|
| Marketing landing page | `/` | Complete |
| Auth (email+password, Google, verify, reset, delete account) | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/delete-account` | Working |
| CVs (list, 7-step wizard → PDF) | `/dashboard`, `/dashboard/cvs/…` | Full CRUD + duplicate |
| ATS scanner | on the CV detail page | Bedrock-scored, premium-gated |
| Cover letters (AI) | `/dashboard/cover-letters` | Write, edit, list, PDF, delete |
| Portfolio sites | `/portfolio/[subdomain]`, `/dashboard/portfolios` | Create, edit, publish, unpublish, delete |
| Analytics | `/dashboard/analytics` | Portfolio visits and own AI use |
| Subscriptions (M-Pesa STK Push) | `/dashboard/subscription` | Working against Daraja sandbox |
| Account (plan, profile, sign-in, visits, sign out) | `/account` | Links to the pages above and below it |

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

The project sat untouched between **2025-11-14** and **2026-08-16**, and had never once built. It was
revived on `fix/revive`, then made ready to launch on `fix/launch-readiness`. `AUDIT.md` records what
was wrong and what remains.

It has **never been deployed**, so nothing here has met a real user, a real M-Pesa payment, or a real
inbox. The tests run against an in-memory Postgres with outside services mocked. *Not built yet*, at
the end, lists what is absent.

## Stack

- **Next.js 16** (App Router) · **React 19** · TypeScript strict
- **Drizzle ORM** + **Neon** serverless Postgres (PGlite in tests)
- **Better Auth** — email+password and Google OAuth
- **AWS Bedrock** (Claude) for all AI generation
- **Resend** + React Email for transactional mail · **React-PDF** for CVs and letters
- **Arcjet** for rate limiting and shield
- **Sentry** + **PostHog** for errors and analytics · **Vitest** and **Playwright** for tests
- **shadcn/ui** (new-york) + **Tailwind v4** · Recharts · Zod v4 · sonner

## Commands

```bash
pnpm dev            # dev server on :3000
pnpm build          # production build
pnpm typecheck      # tsc --noEmit — keep this at zero
pnpm lint           # eslint — keep at zero errors
pnpm test           # everything below: vitest, then the browser tests
pnpm test:browser   # playwright: sign up, build a CV, download it, in a real browser

pnpm db:generate    # generate SQL migrations from lib/db/schema.ts
pnpm db:push        # push schema straight to the database
pnpm db:migrate     # apply generated migrations
pnpm db:studio      # Drizzle Studio
pnpm db:seed        # copy the template catalog into the database; safe to repeat

pnpm templates:preview   # redraw public/templates/ from the real PDF renderer
```

A new database needs `db:migrate`, then `db:seed`: with no template rows, every CV is refused.

`pnpm install` needs `pnpm-workspace.yaml`'s `allowBuilds` entries — `sharp`, `esbuild`, and
`unrs-resolver` are non-functional without their install scripts.

## Repo map

```
proxy.ts             session redirects, and name.<portfolio domain> rewrites
app/
  (auth)/            login, register, forgot/reset password, verify email, delete account
  (dashboard)/       authenticated pages; layout.tsx does the session redirect
  (legal)/           privacy, terms, refund
  api/               route handlers, with their tests beside them
  portfolio/[subdomain]/   public portfolio sites
components/
  landing/           marketing page sections
  start/             the sheet whose first two lines are inputs (see *Starting a CV*)
  cv-builder/        7-step wizard (steps/ holds each step) and the on-screen preview
  cover-letter/      form and editor
  portfolio/         builder, public site renderer, contact form
  account/           account deletion
  analytics/         charts
  dashboard/         DashboardNav.tsx: header links on a laptop, tab bar on a phone
  ui/                shadcn primitives + Icons barrel
lib/
  ai/bedrock.ts      Bedrock client — generateText(), parseJsonResponse()
  ai/prompts.ts      prompt templates
  ai/suggestions.ts  what both CV suggestion routes share: daily limit, call, usage record
  allowance.ts       what a free account has left today and this week
  arcjet.ts          rate limit rules
  api-error.ts       route handler helpers (see Conventions)
  request.ts         the browser's side of those: request(), messageOf()
  auth/              Better Auth server config + client hooks
  db/                client, withTransaction(), schema.ts, seed.ts, migrations/
  email/             notifications.ts + templates/ (one system)
  mpesa/             Daraja client, phone normalization, settle/fulfil
  plans.ts           product catalog — the only place prices live
  templates.ts       template catalog — the only place a CV design is described
  cv-document.ts     a CV as sections, shared by the PDF, preview, and portfolio
  cv-progress.ts     which parts of a CV are still missing
  start-details.ts   the name and job typed before signing up, kept in the browser
  cover-letter.ts    composeLetter(): everything in a letter that isn't AI
  portfolio.ts       portfolio settings, and what a portfolio may show in public
  portfolio-url.ts   portfolio addresses, both kinds
  pdf/               generator.tsx (CVs), letter.tsx, fonts/
  kenyan-time.ts     days and dates as they are in Kenya
  time-buckets.ts    chart periods
  storage.ts         S3-compatible object storage for avatars
  subscription.ts    tier + CV-unlock entitlement helpers
  test/              createTestDb(), signing in, PDF reading
e2e/                 browser tests, and the stand-ins for Neon and Resend they run on
```

### Traps

- **`lib/pdf/generator.tsx` is `.tsx`, not `.ts`** — it contains JSX. It shipped as `.ts` and
  produced 206 of the original 217 errors. Don't rename it back.
- **`CVsList` lives at `components/cv/CVsList.tsx`**, not `components/dashboard/cvs/`.
- **`/portfolio` must never be added to `proxy.ts`'s `protectedRoutes`** — it serves the *public*
  portfolio sites, and protecting it redirects every visitor to login. (`proxy.ts` is what Next 16
  calls `middleware.ts`.)
- **`usePlural: true` in `lib/auth/auth.ts` is load-bearing.** The schema exports `users`, `sessions`,
  and so on; without it Better Auth looks for `user` and **nobody can register or sign in**. The
  project shipped that way. `lib/auth/auth.test.ts` signs in for real to keep it fixed.
- **A route that draws a PDF needs an entry in `next.config.ts`'s `outputFileTracingIncludes`**, or
  the deployment has no fonts and every download fails. It works locally either way.
- **Use `page-width`, not Tailwind's `container`,** which no longer centres itself in v4.
- **A plain class doesn't override a responsive one.** `p-6` loses to `sm:pt-0`, so the base classes in
  `components/ui/` have no breakpoints.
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

Order is always **session → validate → authorize → act**. In the browser, call these routes with
`request()` from `lib/request.ts` and show failures with `messageOf(error)`: it returns the message
the route wrote for the user, or a plain fallback, and never a raw exception.

### Design

The look is in `app/globals.css`: colours, type sizes, and the `heading-page`, `heading-section`,
`heading-block`, `quiet-link`, and `shadow-sheet` classes. Use those instead of new colours or sizes.

- One typeface, Familjen Grotesk. CVs and portfolio sites keep their own.
- `laptop:` (900px) is where the phone layout ends. Design the phone first.
- The highlighter colour (`bg-highlight`) means "this is where you start, or carry on". Don't
  decorate with it.
- Write labels the way people talk, in sentence case. The signed-in pages say "website" for a
  portfolio. A button names what it does and has no arrow.

### Starting a CV

The landing page, the sign-up page, and an empty dashboard show the same sheet with the same two
lines to fill in. `lib/start-details.ts` carries what was typed to the first CV. It stays in the
browser: never put it in a URL. It is forgotten once a CV is saved, the person signs out or deletes
their account, or a week has passed. Signing up by email takes it out of the tab, because at a cyber
café the same tab serves the next customer.

The job goes in `personalInfo.headline`, and falls back to the latest position. It may be a job they
only want, so the cover letter prompt doesn't get it.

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
- `db` talks HTTP: one request per query, **no interactive transactions and no row locks**. For work
  that must be all-or-nothing use `withTransaction()` from `lib/db`, which opens a WebSocket
  connection for that call.
- Change `schema.ts`, then run `pnpm db:generate` and commit the SQL. The tests build their database
  from the migrations, so a forgotten one fails there.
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
- `maxTokens` covers the model's thinking as well as its answer. Too low, and the JSON is cut short.
- Limit the length of any text a user can send to the model (`lib/validations/ai.ts`), and check it
  before spending their daily allowance.
- Always parse model JSON with `parseJsonResponse`, never bare `JSON.parse` — it strips markdown
  fences and preamble.
- `generateText` returns real Bedrock token counts; write those to `aiUsage`, don't estimate.
- **Prompts must forbid invention.** This text goes to employers under the user's name. Ask only for
  facts from what the user gave, and never for figures "where possible": that gets made-up ones.
- The model writes only the paragraphs of a cover letter. Names, date, greeting, and sign-off come
  from `composeLetter()`, so they are always right.

### Free allowance

`lib/allowance.ts` counts the free plan's suggestions and letters from `aiUsage`, which is written
only when the model has answered, so a failure costs nothing. The routes and the dashboard both ask
it, so they always agree. Arcjet only limits how fast someone may try. The day starts at midnight in
Kenya.

The model takes seconds to answer, so a route counts twice: before asking, and again as it records the
use, after `takeTurns()`. Without the second, requests sent together would all get the last one.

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

**Two invariants keep KES 200 from buying unlimited CVs.** Both have been broken once already, and
`app/api/cv/cv.test.ts` now covers them:

1. **Deleting an unlocked CV must not refund the credit.** `cv_unlocks.cvId` is `ON DELETE CASCADE`,
   deliberately not `SET NULL` — otherwise: create premium CV, download clean, delete, repeat.
2. **A duplicate of an unlocked CV is locked.** `POST /api/cv/[id]/duplicate` re-checks entitlement
   and spends a second credit if there is one.

Prices live in `lib/plans.ts` and nowhere else. Never accept an amount from the client; take a
`planId` and look it up. `Product` is a discriminated union — branch on `kind`
(`"subscription"` | `"cv_unlock"`) so a new product can't silently take the subscription path.

### CV templates

`lib/templates.ts` describes each design: layout, font, headings, dates. The PDF renderer, the
on-screen preview, the landing page, and the seed all read it. To add one, add an entry, run
`pnpm db:seed`, then `pnpm templates:preview`. Never write the number of templates into copy; use
`TEMPLATES.length`.

### Portfolios

A site is always at `/portfolio/<name>`. Set `NEXT_PUBLIC_PORTFOLIO_DOMAIN` and it is also at
`<name>.<that domain>`, which needs a wildcard DNS record and certificate. Build addresses with
`portfolioUrl()`, never by hand. Reserved names live in `lib/portfolio-url.ts`; add to that list
before using a new subdomain yourself.

`buildPublicProfile()` in `lib/portfolio.ts` decides what the public sees. A phone number or email
address must never reach it. Publishing needs a paid plan, but a site already online stays online
when the plan ends.

### Payments (M-Pesa)

`lib/mpesa/` wraps Safaricom Daraja: `client.ts` (OAuth token caching, STK push, STK query),
`phone.ts` (MSISDN normalization — Daraja needs `2547XXXXXXXX` and fails quietly otherwise), and
`callback-url.ts` (the secret path segment).

Three rules govern `app/api/payments/mpesa/callback/[secret]/[paymentId]/route.ts`, and none are optional —
**Safaricom does not sign callbacks**, so it is an unauthenticated public POST:

1. **Never trust the body** for user, plan, or amount. Look the payment up by the id in the path and
   read those back from the `payments` row. The body supplies only the result code and receipt.
2. **Be idempotent.** Safaricom retries, and the callback, the polling browser, and the sweep can all
   arrive together. `fulfilPayment()` is the only thing that grants a purchase: it locks the row,
   grants, and stamps `fulfilledAt` in one transaction, so it is safe to call any number of times.
3. **Always answer 200.** A non-2xx just makes Safaricom retry a request that is already broken.

**Assume the callback may never arrive** — the user ignores the prompt, or delivery is lost. That is
why `settlePendingPayment()` (`lib/mpesa/settle.ts`) exists and is shared by the polled status
endpoint and `POST /api/payments/reconcile`.

A payment that is `success` with no `fulfilledAt` was paid for and not delivered. The sweep retries
those too.

`payments.userId` is `ON DELETE SET NULL`: deleting an account keeps its payment records, as the
privacy policy says.

The reconcile sweep runs from **`.github/workflows/reconcile.yml`** every 15 minutes. It needs two
repository secrets — `APP_URL` (deployment origin, no trailing slash) and `CRON_SECRET` (matching
the deployment's). Run it by hand from the Actions tab to smoke-test those. The route answers both
`POST` and `GET` on the same secret, because several hosted cron services can only issue `GET`; a
scheduler that silently 405s is worse than an unfashionable verb.

Without that sweep, a payment whose callback was lost sits `pending` and the user gets nothing for
their money — the status endpoint only rescues them while their browser is still polling.

Local development needs a public HTTPS tunnel (`cloudflared` / `ngrok`) — Safaricom cannot reach
`localhost`. Sandbox test MSISDN is `254708374149`, shortcode `174379`.

### Accounts

Account deletion goes through Better Auth's `deleteUser` with an emailed link. Everything the user
owns is removed by foreign keys; `afterDelete` removes their picture from storage. A new table
holding user data needs `ON DELETE CASCADE` to `users`.

Change a user's own details with `auth.api.updateUser`. `auth.api.changePassword` starts a new session
for this device, so pass its cookies on with `withCookies()`.

Don't turn on Better Auth's `cookieCache`. Each device then keeps its own copy of the session, so one
that a password reset has just signed out carries on, and a saved profile looks unsaved.

Signing in with the right password and an unconfirmed address emails a new link. Better Auth hides a
failed email at sign-up, so without that a person whose email was lost could never get in.

### Marketing copy

Claim only what the code does or the refund policy promises. The page used to quote invented
customers and sell features that didn't exist. Take prices, limits, and counts from `lib/plans.ts`
and `lib/templates.ts`.

`app/opengraph-image.tsx` draws the picture that WhatsApp and others show beside a link, from the
same catalogs. Keep it under 600 KB. Don't fade parts of the landing page in: they stay invisible
until every script has loaded.

### Tests

Route tests mock `@/lib/db` with `createTestDb()`, a real Postgres built from the migrations. It has
one connection, so it can show that a guard holds but not that two servers can't deadlock. When you
mock `@/lib/arcjet`, list every export the route uses.

The browser tests in `e2e/` run the real app against stand-ins: `use-stand-ins.mjs` sends every
request the server makes to an outside service to `stand-ins.ts`, which answers as Neon (PGlite) and
Resend (an inbox the test can read). Every setting in your `.env` files is blanked, so they can't
reach a real service. They use the Chrome or Chromium already installed, need ports 3100 and 3101,
and fail on any error in the browser console. They build into `.next/browser-tests`, so `pnpm dev`
can stay running. Each run compiles every page again, which takes minutes on a slow disk.

`e2e/pages.spec.ts` checks every main page on a 360px phone: nothing scrolls sideways, and axe finds
no WCAG A or AA problem. Add new pages to its lists. Import `test` from `e2e/test.ts`, not from
Playwright: that one watches the console.

CI runs typecheck, lint, test, and build on every pull request.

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

Optional: `NEXT_PUBLIC_PORTFOLIO_DOMAIN`, `BEDROCK_MODEL_ID`, `S3_BUCKET`/`S3_PUBLIC_URL`/`S3_ENDPOINT` (avatar uploads return 503
without these), `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY`.

`.env.example` leaves optional settings blank, and a blank one arrives as `""`, not `undefined`. Give
defaults with `||`, never `??`.

`drizzle-kit` runs outside Next.js, so `drizzle.config.ts` loads `.env.local` via dotenv itself.

## Not built yet

- **Production M-Pesa.** Sandbox only, until there is a registered Paybill/Till and a Go-Live review.
- **Automated refunds.** `/refund` states the policy; processing is manual.
- **Auto-renewal.** Subscriptions end. Nothing reminds the user.
- **Banning.** `users.isBanned` exists and nothing reads it.
- **An admin area.** Support means `pnpm db:studio`.
- **Certifications and projects in the wizard.** The schema, PDFs, and portfolios handle both, but no
  step asks for them.
- **Custom domains for portfolios.** `portfolios.customDomain` is unused.

See `AUDIT.md` for the full findings list and remaining work.
