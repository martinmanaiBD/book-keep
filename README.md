# Book-Keep

Book-Keep is a small family payment tracker for monthly collections from
Felicia, Michel, Mark, Martin, and Maurice. It starts tracking from May 2026
and stores payment records in Neon Postgres.

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local env file:

```bash
cp .env.example .env.local
```

Fill in:

```bash
DATABASE_URL="postgresql://..."
STATUS_USERNAME="family"
STATUS_PASSWORD="change-this-password"
STATUS_SESSION_SECRET="replace-with-a-long-random-string"
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Neon Setup

1. Create a free [Neon](https://neon.tech) project (Postgres 17 recommended).
2. Run the SQL files in `db/migrations/` in number order against the database.
3. Copy the pooled connection string into `DATABASE_URL` in `.env.local`.

If you use the Neon CLI, you can also run:

```bash
npx neonctl@latest init
npx neonctl@latest env pull
```

The app connects to Postgres from server actions only. Keep `DATABASE_URL`
server-side in `.env.local` or Vercel — never expose it to the browser.

## Features

- `/` records a payment for a sibling, actual payment date, month covered,
  amount, and optional remarks. The covered month can be up to 12 months ahead.
- `/status` requires the shared username/password, then shows who has paid
  and who has not for the selected month, plus a 12-month collection chart.
- Each sibling can only be recorded once per month.
- The default payment amount is RM144.

## Verification

Run the automated checks:

```bash
npm test
npm run lint
npm run build
```

Manual flow to check after Neon is configured:

1. Submit a May 2026 payment for one sibling.
2. Open `/status?month=2026-05-01`, sign in, and confirm that sibling appears under paid.
3. Submit the same sibling and month again and confirm the duplicate message.
4. Submit a June 2026 payment and confirm May and June status stay separate.

## Deploy

Deploy to Vercel and add `DATABASE_URL` plus the status-login environment
variables in the Vercel project settings. Use Neon's pooled connection string
for serverless deployments.
