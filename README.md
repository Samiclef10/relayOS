# RelayOS

**Business Workflow Intelligence and Reliability Platform** by IHEETII TECHNOLOGIES LIMITED.

RelayOS helps teams observe connected business workflows, detect failures and delays, understand what happened, and recover safely.

## Stack
- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL
- Vercel

## Local setup
1. Install Node.js 20.9 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add your Supabase project URL and publishable key.
5. Run `npm run dev`.

## Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Never put a Supabase secret key or service role key in a `NEXT_PUBLIC_` variable or browser code.

## Current stage
Foundation only. Authentication and live dashboard data are being connected. No production event ingestion or workflow processing is active yet.
