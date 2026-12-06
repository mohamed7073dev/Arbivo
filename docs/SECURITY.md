# Security

## Implemented (Phase 1)

**Authentication**

- Supabase Auth (email + password) with server-side sessions in HTTP-only-capable cookies (`@supabase/ssr`).
- Email verification required (configure "Confirm email" in Supabase, see SETUP.md).
- Users are identified on the server only via `getClaims()` (JWT verified), never `getSession()`.
- Changing the password requires the current password; Supabase revokes other sessions.
- Password reset and registration responses don't reveal whether an email is registered.
- Redirect parameters (`?next=`) accept same-site relative paths only.
- Without Supabase configuration, protected routes fail closed.

**Authorization**

- Protected routes are gated by the proxy **and** by `requireUser()` in every data function and Server Action.
- Row Level Security on every table; explicit per-column grants (users cannot change their role, subscription, plan, prices, categories or category access).
- Entitlements (category access, monthly quota) are checked in Server Actions **and** enforced by a database trigger, so direct Data API calls can't bypass them.
- Calculator results are recomputed on the server; client-submitted numbers are never stored.
- Privileged SQL functions live in a non-exposed `private` schema with `search_path = ''`.

**Application**

- Zod validation on every Server Action input; friendly errors with no internal details.
- Password fields are never echoed back to the browser.
- Security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS; `X-Powered-By` removed.
- Only `NEXT_PUBLIC_*` variables reach the browser. No secret keys exist in Phase 1.
- `.env*` files are git-ignored (except `.env.example`).

**Verification**

- `npm run test:db`: database tests for isolation, privilege escalation, quotas and entitlements.
- `npm run test:e2e`: protected-route redirects and headers.
- The full sign-up → verify → analyze → settings → password-change → logout → reset flow was tested against a local Supabase stack (Auth v2.180, PostgREST v12, Postgres 15.8) during Phase 1.

## Secrets policy

- Never commit keys, tokens or passwords. Use `.env.local` locally and the Vercel/Supabase dashboards for deployments.
- Never put secrets in variables prefixed `NEXT_PUBLIC_`.
- The Supabase **secret/service-role** key must only be used in server-only modules (`import "server-only"`) and only from Phase 4 (Stripe webhooks).
- If a key leaks: rotate it immediately in the provider's dashboard, then update Vercel.

## Known limitations / to do before launch

- **Content-Security-Policy** not yet set (needs nonces with Next.js streaming): Phase 6.
- **Rate limiting** relies on Supabase Auth's built-in limits; add app-level limits before expensive features (AI, pricing APIs).
- **SMTP**: Supabase's default email service is for testing only.
- **MFA** and **account deletion** self-service: planned.
- **Email change** flow: not implemented (field is read-only).
- **Legal pages** are drafts and must be reviewed by a lawyer.
- **Session cookie cleanup**: a revoked session's cookie may stay in the browser until the next sign-in (by design, see ARCHITECTURE.md). It grants no access.
- Run `npm audit` and review Supabase's **Security Advisor** (Dashboard → Advisors) after applying migrations.

## Reporting

Report security issues privately to the founder; don't open public issues.

## Marketplace data sources

Official APIs come first (eBay Browse API; sold-price providers once approved). Scraping is
limited to public, logged-out pages that the site's `robots.txt` permits, fetched at a low
rate with an honest user agent identifying Arbivo. Each source has a kill switch and turns
itself off if the site blocks us. We never use logged-in sessions, fake accounts, proxy
rotation to evade blocks, or CAPTCHA solving. API keys for data providers are server-only
environment variables and never reach the browser.
