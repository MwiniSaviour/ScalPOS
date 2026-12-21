# ScalFin Backend (Supabase)

Multi-tenant backend: Postgres 15 + Row Level Security + Realtime + Storage, with
Clerk-authenticated Deno Edge Functions. The app remains offline-first without it;
the backend powers multi-user/multi-device sync, team roles, billing, and cloud backup.

See `DEPLOY.md` for production setup.

## Prerequisites
- Supabase CLI (`npm i -g supabase`) and Docker for local `supabase start`.
- Node 24+ for the root test suite.

## Quick start
```bash
cd backend
supabase start
supabase db reset   # applies migrations 0001..0022
```

## Environment
Copy `.env.example` to `.env` and fill in values from `supabase status`.
Clerk, Paystack, and `SITE_URL` values are Edge Function secrets. Production
Edge secrets should be set with `supabase secrets set` (see `DEPLOY.md`).

## Edge functions

| Function | Auth | Purpose |
|---|---|---|
| `bootstrap-org` | Clerk token | Creates or joins the caller's org / demo org; idempotent. |
| `provision-user` | Public (rate-limited) | Creates a Clerk user for the sign-up flow. Uses `CLERK_SECRET_KEYS` for production sign-up or `CLERK_TEST_SECRET_KEYS` for preview/development. |
| `invite-member` | Clerk token | Owner/supervisor invites a member by email; returns signed invite token. Uses `CLERK_SECRET_KEYS` or `CLERK_TEST_SECRET_KEYS` to match the caller's Clerk instance. |
| `accept-invite` | Clerk token | Accepts a signed invite token and creates membership. |
| `subscribe-init` | Clerk token | Starts a Paystack transaction and returns `authorization_url`. |
| `paystack-webhook` | Paystack/HMAC signature | Activates subscriptions on verified `charge.success` events. |
| `check-subscription` | Clerk token | Returns current subscription and verifies fresh pending transactions. |

All seven functions have `verify_jwt = false` in `supabase/config.toml` because
Supabase's gateway JWT check accepts Supabase-issued JWTs, not Clerk JWTs. The
functions enforce Clerk verification or webhook signatures themselves.

`CLERK_ISSUER_URL` (production) and `CLERK_TEST_ISSUER_URL` (preview/development)
are the only accepted Clerk issuers; there are no hardcoded development
issuers. Set both in the shared Supabase project. Tokens from
`CLERK_TEST_ISSUER_URL` select the matching `*_TEST_*` Clerk and Paystack keys;
all other configured issuers select production names.

Serve one function locally after setting `.env`:
```bash
supabase functions serve bootstrap-org --env-file .env
```

## Tests
- Root unit tests (no backend env needed): `npm test`
- Migrations/schema (requires `SUPABASE_*` env): `node --test backend/tests/migrations.test.ts`
- RLS (requires `SUPABASE_*` env): `node --test backend/tests/rls.test.ts`
- pgTAP: `cd backend && supabase test db`

## Notes
- All domain tables are org-scoped via RLS; hard deletes are blocked (soft delete via `deleted_at`).
- Storage bucket `product-images` is private; object paths must be `{org_id}/...`.
- Realtime publication includes all domain tables; RLS filters rows per org.
- Auth is Clerk. Supabase Auth email settings are not used by the app.
