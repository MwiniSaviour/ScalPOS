# ScalFin — Backend Deployment Guide

The backend is a **Supabase** project: Postgres + Row Level Security + Realtime +
Storage, with Deno Edge Functions. The app stays fully offline-first without it.
The backend powers multi-user/multi-device sync, team roles, billing, and cloud
backup.

Authentication is **Clerk**. The app never uses Supabase Auth. The browser sends
Clerk-issued JWTs to the Edge Functions, and Supabase uses its Clerk third-party
auth integration for PostgREST/RLS/Realtime/Storage requests.

---

## 1. Create or select the production Supabase project

1. Sign in at <https://supabase.com/dashboard> and open the production project.
2. Save the project ref and database password in your password manager.

## 2. Install and link the Supabase CLI

```bash
npm install -g supabase
cd backend
supabase login
supabase link --project-ref <PROJECT_REF>
```

`supabase link` writes `backend/supabase/.temp/project-ref`; do not commit it.

## 3. Apply all migrations

Back up first, then push every migration in order (currently `0001` through
`0022`):

```bash
cd backend
supabase db dump --linked > backup-before-deploy.sql
supabase db push
```

This applies all files in `supabase/migrations/` in filename order. Do not edit
applied migrations; add a new numbered migration instead.

The migrations create the org-scoped business tables, RLS policies, Realtime
publication, private `product-images` bucket, subscriptions, app config, and
import support.

## 4. Configure Clerk

In the Clerk dashboard's **production instance**:

1. Copy the production publishable key (`pk_live_...`) for client builds.
2. Copy the production secret key (`sk_live_...`) for Edge Function secret
   `CLERK_SECRET_KEYS`.
3. Allow these origins:
   - the production web origin
   - desktop loopback origin `http://127.0.0.1:56970`
   - Capacitor origin `https://localhost`
4. Allow the invitation redirect `${SITE_URL}/accept-invite`.
5. Note the production issuer / Frontend API URL. It must match the `iss` claim
   in Clerk session tokens; this is the value for `CLERK_ISSUER_URL`.

In Supabase Dashboard → **Authentication → Sign In / Providers → Add provider →
Clerk**, add the production Clerk domain as a third-party auth provider.

Use Clerk's native Supabase integration:
<https://dashboard.clerk.com/setup/supabase>. The JWT-template flow is deprecated
by Clerk. Client Supabase calls request the native Clerk session token with
`getToken()` (no template), and Supabase trusts the production Clerk instance
through the Clerk third-party auth provider. Do not recreate the legacy
`supabase` JWT template.

Supabase Auth email/SMTP settings are not required for app sign-in.

## 5. Set Edge Function secrets

Set these in Supabase Dashboard → **Edge Functions → Secrets**, or via CLI:

Supabase secrets have no production/preview scoping or comments, so the
environment is carried in the secret names. Both production and test values
live in the same project; Edge Functions choose by the verified Clerk issuer.

```bash
cd backend
supabase secrets set \
  CLERK_ISSUER_URL=https://clerk.scalmint.com \
  CLERK_SECRET_KEYS=<sk_live_...> \
  CLERK_TEST_ISSUER_URL=https://current-phoenix-8305.clerk.accounts.dev \
  CLERK_TEST_SECRET_KEYS=<sk_test_...> \
  SITE_URL=https://pos.scalmint.com \
  PAYSTACK_SECRET_KEYS=<sk_live_...> \
  PAYSTACK_PUBLIC_KEY=<pk_live_...> \
  PAYSTACK_PLAN_STANDARD=<plan-code-if-used> \
  PAYSTACK_PLAN_ENTERPRISE=<plan-code-if-used> \
  PAYSTACK_TEST_SECRET_KEYS=<sk_test_...> \
  PAYSTACK_TEST_PUBLIC_KEY=<pk_test_...> \
  PAYSTACK_TEST_PLAN_STANDARD=<test-plan-code-if-used> \
  PAYSTACK_TEST_PLAN_ENTERPRISE=<test-plan-code-if-used>
```

- `SITE_URL` must be the public app origin, without a trailing slash.
- `CLERK_ISSUER_URL` lists production Clerk issuers (comma-separated) and is
  required. Tokens from these issuers use `CLERK_SECRET_KEYS` and the production
  Paystack names.
- `CLERK_TEST_ISSUER_URL` lists preview/development Clerk issuers
  (comma-separated). Tokens from these issuers use `CLERK_TEST_SECRET_KEYS` and
  the `PAYSTACK_TEST_*` names. There are no fallback development issuers.
- `CLERK_SECRET_KEYS` / `CLERK_TEST_SECRET_KEYS` are used by `provision-user`
  and `invite-member`. Sign-up requests carry the build's Clerk environment
  (`pk_test_` builds select test); invitations match the caller's verified
  issuer.
- `subscribe-init` and `check-subscription` select `PAYSTACK_SECRET_KEYS` /
  `PAYSTACK_PUBLIC_KEY` or `PAYSTACK_TEST_SECRET_KEYS` /
  `PAYSTACK_TEST_PUBLIC_KEY` from the same verified Clerk issuer.
  `paystack-webhook` verifies the signature against every configured production
  and test secret, so configure both if test-mode checkouts are used.
- `PAYSTACK_PLAN_STANDARD` / `PAYSTACK_PLAN_ENTERPRISE` (and their
  `PAYSTACK_TEST_*` counterparts) are only needed when using Paystack plan
  codes for recurring billing.
- Legacy singular names (`CLERK_SECRET_KEY`, `PAYSTACK_SECRET_KEY`, and
  `PAYSTACK_TEST_SECRET_KEY`) are read-only fallbacks. Migrate to the
  environment-labelled names above and remove the old secrets.
- `HUB_SIGNING_SECRET` is optional and only needed if hub-signed webhooks are
  used.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are normally injected into Edge
  Functions by Supabase. Confirm both are available in the production project.

Edge Functions no longer read Clerk credentials from `public.app_config`.
After deploying the updated functions, delete the stale `clerk_secret_key` row
(and leave RLS enabled if the table remains; it is service-role-only).

## 6. Deploy all seven Edge Functions

```bash
cd backend
supabase functions deploy accept-invite
supabase functions deploy bootstrap-org
supabase functions deploy check-subscription
supabase functions deploy invite-member
supabase functions deploy paystack-webhook
supabase functions deploy provision-user
supabase functions deploy subscribe-init
```

`supabase/config.toml` pins `verify_jwt = false` for every function. Keep those
settings: Supabase's gateway JWT verification accepts Supabase-issued JWTs, not
Clerk JWTs. Each function enforces its own Clerk token verification or Paystack
signature check. Do not override the config with a gateway JWT requirement.

| Function | Caller authentication |
|---|---|
| `accept-invite` | Clerk token |
| `bootstrap-org` | Clerk token |
| `check-subscription` | Clerk token |
| `invite-member` | Clerk token |
| `subscribe-init` | Clerk token |
| `paystack-webhook` | Paystack/hub signature |
| `provision-user` | Public + IP rate limit (required by sign-up flow) |

## 7. Configure Paystack

In Paystack Dashboard → **Settings → API Keys & Webhooks**:

1. Use live secret/public keys for the production Edge secrets above, and
   test-mode keys for the `PAYSTACK_TEST_*` Edge secrets.
2. Set the live Webhook URL to:

   ```text
   https://<PROJECT_REF>.supabase.co/functions/v1/paystack-webhook
   ```

   Use the same URL for test-mode webhooks if preview/development checkouts
   should activate subscriptions.
3. If using recurring plans, create live and test plans and put their codes in
   `PAYSTACK_PLAN_STANDARD` / `PAYSTACK_PLAN_ENTERPRISE` and
   `PAYSTACK_TEST_PLAN_STANDARD` / `PAYSTACK_TEST_PLAN_ENTERPRISE`.

`subscribe-init` sends Paystack the callback URL
`${SITE_URL}/paystack/callback`. The callback page exists at
`app/paystack/callback/page.tsx` in the web app.

## 8. Configure client builds

Set these production values in the web host's Production environment, GitHub
Actions repository Variables for desktop builds, and the Android build
environment before building:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
NEXT_PUBLIC_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<production anon/publishable key>
```

Optional values:

```bash
NEXT_PUBLIC_SENTRY_DSN=
NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID=
NEXT_PUBLIC_CATALOG_URL=
```

`NEXT_PUBLIC_OFFLINE_DESKTOP=1` is set by the desktop release workflow only.
`NEXT_PUBLIC_SUPABASE_ANON_KEY` must be the public anon/publishable key, never
the service-role secret. Never place `CLERK_SECRET_KEYS`,
`CLERK_TEST_SECRET_KEYS`, `PAYSTACK_SECRET_KEYS`,
`PAYSTACK_TEST_SECRET_KEYS`, or `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*`.

Because the web app uses static export, `NEXT_PUBLIC_*` values are embedded at
build time. Rebuild and redeploy after changing any of them:

```bash
npm run build
# Android/Capacitor:
./node_modules/.bin/cap sync android
```

## 9. Verify

```bash
# From repo root
npm test
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/eslint app components lib

# Backend-local checks (requires the local stack)
cd backend
supabase test db
```

`tests/unit/production-config.test.ts` checks that Clerk verifier copies contain
no hardcoded development issuers, that every Edge Function bypasses the
Supabase gateway JWT check, and that environment-labelled Clerk/Paystack keys
are wired without `app_config` fallbacks.

Then sign in on the production web origin, confirm org bootstrap/sync, invite a
team member, and complete a Paystack test/live callback as appropriate.

---

## Local development (needs Docker)

```bash
cd backend
supabase start
supabase db reset
supabase test db
```

Copy `.env.example` to `.env` and fill in local values. For local development,
put the Clerk development issuer in `CLERK_TEST_ISSUER_URL`, use
`CLERK_TEST_SECRET_KEYS`, and use the `PAYSTACK_TEST_*` values. `CLERK_ISSUER_URL`
is the production issuer list and can stay empty locally.

Serve functions with the env file:

```bash
supabase functions serve bootstrap-org --env-file .env
supabase functions serve invite-member --env-file .env
```

Point the root app at the local stack with a root `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<printed by `supabase start`>
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<Clerk development publishable key>
```

## Operational notes

- **Never edit an applied migration.** Add a new numbered file instead.
- **Back up before risky changes.** `supabase db dump --linked > backup.sql`.
- **Realtime** depends on tables in the publication (created by the migrations).
- **Storage** objects must be stored under `{org_id}/...` so policies scope them
  per tenant.
- **Edge secrets** belong in Supabase secrets, not the database or client bundle.
- **Clerk production** requires the production instance, production issuer, and
  allowed origins listed above.
