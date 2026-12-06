# Architecture

## Overview

```
Browser ──► Vercel (Next.js 16 App Router)
              │  src/proxy.ts ─ refreshes Supabase session cookie, gates /dashboard
              │  Server Components ─ read data via the Data Access Layer
              │  Server Actions ─ every mutation (auth, settings, analyses)
              ▼
           Supabase
              ├─ Auth (email + password, PKCE / token-hash email links)
              ├─ PostgREST (Data API) ── Row Level Security on every table
              └─ PostgreSQL ── private schema: entitlement + quota enforcement
```

There is no separate backend: Next.js Server Components and Server Actions talk to Supabase
using the **publishable key + the user's session**, so Row Level Security applies to every
query. No privileged (service-role) key exists in Phase 1.

## Directory layout

| Path                                                          | Purpose                                                                |
| ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/app/(marketing)`                                         | Public pages (static, prerendered)                                     |
| `src/app/(auth)`                                              | Login, register, forgot/reset password                                 |
| `src/app/auth/callback`, `auth/confirm`                       | Email-link handlers (PKCE code / token hash)                           |
| `src/app/dashboard`                                           | Authenticated app (static shell + streamed user data)                  |
| `src/components/ui`                                           | Design-system primitives (shadcn/ui style, Radix)                      |
| `src/components/marketing/home`                               | Homepage sections (hero, showcase, live demo, bento, categories, …)    |
| `src/components/{marketing,dashboard,analyzer,settings,auth}` | Feature components                                                     |
| `src/config`                                                  | Site, plan marketing copy, navigation, marketing content               |
| `src/lib/auth`                                                | Data Access Layer (`dal.ts`), auth Server Actions, error mapping       |
| `src/lib/entitlements`                                        | Feature keys, entitlement schema, pure rules, server service           |
| `src/lib/data`                                                | Read functions: `catalog.ts` (public, cached), `account.ts` (per user) |
| `src/lib/calculator`                                          | Profit calculator (pure, shared by browser + server)                   |
| `src/lib/validation`                                          | Zod schemas shared by forms and Server Actions                         |
| `src/lib/supabase`                                            | Browser, server, public and proxy clients; database types              |
| `supabase/migrations`                                         | Version-controlled SQL migrations                                      |
| `supabase/tests`                                              | Database security tests (`npm run test:db`)                            |
| `tests/unit`, `tests/e2e`                                     | Vitest and Playwright tests                                            |

## Key decisions

**Next.js 16 with Cache Components.** The framework's current default. Public pages are
prerendered static HTML. Dashboard pages prerender a static shell (sidebar, headings) and
stream in user data behind `<Suspense>` with skeleton loaders. Public reference data
(plans, categories, products) is cached with `"use cache"` for one hour.

**Authentication.** `@supabase/ssr` with cookie sessions. The proxy refreshes the session
on every request and redirects signed-out visitors away from `/dashboard`. Pages never rely
on the proxy alone: every data function calls `requireUser()`, which verifies the JWT with
`getClaims()`. Email links support both PKCE (`/auth/callback`) and the recommended
token-hash flow (`/auth/confirm`). Redirect targets are validated (`safe-redirect.ts`) to
prevent open redirects. If Supabase isn't configured, auth pages show a notice and protected
routes fail closed. Google OAuth can be added later by enabling the provider in Supabase and
adding a button that calls `signInWithOAuth` with `redirectTo: /auth/callback`.

**Proxy cookie rule.** When a request carries a session that was already revoked (e.g. a
background prefetch racing a password change, which rotates the session), Supabase answers
by deleting the auth cookies. The proxy ignores _pure deletions_ so a stale request cannot
wipe out the fresh session. Explicit logout clears cookies through the `signOut` action.

**Entitlements live in the database.** `plans`, `plan_categories` and `plans.features`
define access. `public.get_my_entitlements()` returns the signed-in user's plan, usage and
category access; `src/lib/entitlements/service.ts` is the only app-side reader. The database
_also enforces_ category access and monthly quotas on insert, so the rules can't be bypassed
by calling the Data API directly.

**Prices.** The pricing page reads the `plans` table. `src/config/plans.ts` holds marketing
copy plus fallback values used when Supabase isn't configured; a unit test fails if those
drift from the seed migration.

**Money.** Integer cents everywhere (`*_cents BIGINT`). Percentages are `numeric(5,2)`.
Conversion happens only at form and display boundaries (`src/lib/money.ts`).

### Profit calculator

`src/lib/calculator/profit.ts`, used live in the browser and re-run on the server when saving
(the browser's numbers are never trusted).

| Output             | Formula                                                                  |
| ------------------ | ------------------------------------------------------------------------ |
| Selling fees       | resale × fee% + fixed fees                                               |
| Upfront investment | purchase + repair + transport + other                                    |
| Total expenses     | selling fees + shipping + repair + transport + other                     |
| Net profit         | resale − purchase − total expenses                                       |
| ROI %              | net profit ÷ upfront investment × 100 (blank if investment is 0)         |
| Margin %           | net profit ÷ resale × 100 (blank if resale is 0)                         |
| Max purchase price | resale − selling fees − shipping/repair/transport/other − desired profit |
| Break-even resale  | smallest price where net profit ≥ 0 (impossible at 100% fees)            |

Fees round half away from zero to the cent. Shipping is treated as paid at sale time,
so it isn't part of the upfront investment.

### Usage counting

Each saved analysis appends a row to `usage_events`. Monthly usage counts those events in the
current UTC calendar month, so deleting an analysis doesn't restore usage. Paid plans may
later switch to billing-period windows (`subscriptions.current_period_start`).

### Overview statistics

"Potential profit" sums positive estimated profits across saved analyses (bounded to 5,000
rows). Move this into a SQL aggregate when users have more analyses.

### Marketplace sources (Deal Finder)

`/dashboard/deals` shows live console listings from OfferUp and Craigslist in one feed
(`src/lib/sources/index.ts` fetches both in parallel; each fails independently).

**Craigslist** (`src/lib/sources/craigslist/`): one search page per city + console,
`https://<area>.craigslist.org/search/vga?query=…`, which robots.txt allows. We read the static
result list (title, price, area, link; no photos) and never open listing pages. `areas.ts`
maps each city in the picker to its nearest Craigslist area (Craigslist's public area list +
US Census Gazetteer coordinates). Kill switch: `CRAIGSLIST_SOURCE_ENABLED=false`.

**OfferUp:** `src/lib/sources/offerup/` fetches
one public topic page (`/c/video-games-and-consoles/<console>/in/<city>`) per request, the
same pages OfferUp lists in its sitemap for crawlers; `robots.txt` blocks bots from its
keyword search, so we never use it. `cities.ts` is generated from that sitemap (648 cities and
the console pages each one has).

- **Caching:** `"use cache: remote"` shares each city + console page across all instances.
  Pages refresh about every 30 minutes; a block or error backs off for an hour.
- **Matching:** `src/lib/sources/matching.ts` maps titles to catalog product slugs and drops
  financing spam, accessories, repair ads and implausible prices. Ambiguous titles stay
  unmatched rather than guessed.
- **Deal signal:** `src/lib/sources/deals.ts` compares each console with the median asking
  price of the same model on the same page (needs 3+ listings). These are asking prices, not
  sold prices, and the UI says so. Sold-price data (eBay Marketplace Insights or PriceCharting)
  replaces this later.
- **Kill switch:** `OFFERUP_SOURCE_ENABLED=false` stops all requests.
- Nothing is stored in the database yet. "Analyze" opens the Product Analyzer prefilled with
  the product, asking price, title and listing link.

## Future architecture (not built yet)

- **Deal Finder ingestion (Phase 3):** eBay Browse API alongside OfferUp, then scheduled ingestion jobs → `marketplace_listings`, matched to
  `products`, scored against `price_history`; read through a server-side, entitlement-checked
  query layer with pagination. Only authorized data sources.
- **Billing (Phase 4):** Stripe Checkout + Customer Portal. A Route Handler verifies webhook
  signatures and writes `subscriptions` with the service-role key (server-only env var).
- **Admin (Phase 6):** `/admin` routes gated by `profiles.role = 'admin'`, checked server-side,
  with RLS policies using a `private.is_admin()` helper, plus `audit_logs`.
- **Cost control:** shared pricing cache keyed by product, `usage_events` metering, rate limits
  on expensive endpoints, `use cache` for shared data.
