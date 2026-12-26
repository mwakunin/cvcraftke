# CVCraft Kenya

An AI job-application service for the Kenyan market: build a CV, download it as a PDF, write a cover
letter for a job, and publish a portfolio site. Paid for by M-Pesa.

Built with Next.js 16, React 19, Drizzle on Neon Postgres, Better Auth, and Claude on AWS Bedrock.

## Running it

You need Node 22 or later, pnpm, and a [Neon](https://neon.tech) database.

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm db:migrate              # create the tables
pnpm db:seed                 # add the CV templates; without them no CV can be made
pnpm dev                     # http://localhost:3000
```

`.env.example` explains each setting. The app checks the required ones when it starts, and names any
that are missing. Without the M-Pesa settings payments are switched off, and without the S3 settings
profile pictures are.

M-Pesa has to reach your machine to confirm a payment, so testing one locally needs a public HTTPS
tunnel (`cloudflared` or `ngrok`) in `MPESA_CALLBACK_URL`.

## Checking a change

```bash
pnpm typecheck
pnpm lint
pnpm test
```

The tests need no database or keys, but `pnpm test` ends by driving the app in a browser, so it needs
Chrome or Chromium installed. CI runs these and a build on every pull request.

## Deploying

1. Set the variables from `.env.example` on the host, with the real address in `NEXT_PUBLIC_APP_URL`
   and `BETTER_AUTH_URL`.
2. Run `pnpm db:migrate` and `pnpm db:seed` against the production database.
3. Turn on the payment sweep, which rescues payments whose confirmation never arrived. In the GitHub
   repository, set the secrets `APP_URL` and `CRON_SECRET`, then run
   `gh workflow enable reconcile.yml`.

## More

- [CLAUDE.md](CLAUDE.md): how the code is organised, and the rules it depends on
- [AUDIT.md](AUDIT.md): what was wrong, what was fixed, and what is still open
