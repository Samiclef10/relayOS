# RelayOS

**Business Workflow Intelligence and Reliability Platform** by IHEETII TECHNOLOGIES LIMITED.

RelayOS helps teams observe connected business workflows, detect failures and delays, understand what happened, and recover safely.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL
- Vercel

## Current capabilities

- Email magic-link authentication through Supabase
- Workspace creation with owner membership
- Tenant-scoped dashboard metrics
- Secure endpoint creation with one-time endpoint secrets
- Event ingestion at `POST /api/v1/events`
- SHA-256 endpoint secret verification
- 256 KB event payload limit
- 120 event requests per minute per endpoint
- Idempotent event storage when `external_event_id` is supplied
- Workflow monitor configuration with trigger and expected event types
- Event correlation using a shared `correlation_id`
- Automatic workflow completion when expected events arrive
- Timeout detection every minute with incident creation
- Per-endpoint ingestion limit of 120 events per minute

## Event ingestion

Send a POST request to `/api/v1/events` with these headers:

- `Content-Type: application/json`
- `x-relayos-endpoint: YOUR_ENDPOINT_PUBLIC_ID`
- `Authorization: Bearer YOUR_ENDPOINT_SECRET`

Example body:

```json
{
  "event_type": "lead.created",
  "source": "website",
  "correlation_id": "lead-123",
  "external_event_id": "evt-123",
  "payload": {
    "email": "customer@example.com"
  }
}
```

A successful request returns HTTP 202 and an event ID. Supplying the same external event ID again for the same endpoint returns the existing event ID rather than storing a duplicate.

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

## Roadmap

Workflow monitor configuration, event correlation, automatic completion and timeout incident creation are now implemented. AI-assisted diagnosis, richer multi-step workflow paths, notifications and recovery actions remain on the roadmap.
