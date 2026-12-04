# Arbivo — permanent project instructions

Arbivo is a subscription SaaS resale-intelligence platform ("Buy smarter. Sell higher.").
Standalone website (not a browser extension). The founder is the product owner; Claude acts as
the senior engineer. Read `docs/ARCHITECTURE.md`, `docs/DATABASE.md` and `docs/SECURITY.md`
before making structural changes, and keep them updated.

@AGENTS.md

## Stack

Next.js 16 (App Router, **Cache Components** + Partial Prefetching enabled, `src/proxy.ts`
instead of middleware), React 19, TypeScript strict, Tailwind CSS v4, shadcn/ui-style
components on Radix (`radix-ui`), Lucide icons, Supabase (Postgres, Auth via `@supabase/ssr`,
RLS), Zod v4, Vitest, Playwright, ESLint, Prettier. Deploy target: Vercel.

## Commands

- `npm run dev` — local dev server (http://localhost:3000)
- `npm run lint` / `npm run typecheck` / `npm test` / `npm run build`
- `npm run check` — all of the above; must pass before every commit
- `npm run test:db` — applies `supabase/migrations` to a throwaway local Postgres and runs
  `supabase/tests/*.sql` (RLS/entitlement tests). Needs PostgreSQL binaries.
- `npm run test:e2e` — Playwright against `next start` (run `npm run build` first)

## Non-negotiable rules

- **Security**: every table has RLS; grant columns explicitly; privileged SQL helpers live in
  the `private` schema as `SECURITY DEFINER` with `set search_path = ''`. Users must never be
  able to change their role, subscription, plan, prices or category access.
- Identify users only through `src/lib/auth/dal.ts` (`getClaims()`), never `getSession()` on
  the server. Re-check auth inside every Server Action.
- Entitlements come from the database (`public.get_my_entitlements()`), via
  `src/lib/entitlements/service.ts`. Never hard-code plan access in components.
- Prices/limits live in the `plans` table. `src/config/plans.ts` is marketing copy + offline
  fallback and must match the seed migration (a unit test enforces this).
- Money is integer cents (`*_cents` BIGINT). Use `src/lib/money.ts`; never floats for money.
- Never commit secrets. Only `NEXT_PUBLIC_*` values may reach the browser. No service-role key
  in Phase 1.
- No scraping, CAPTCHA bypassing or unauthorized marketplace access. No fabricated listings,
  prices, testimonials or customer counts. Demo data must be visibly labeled.
- Do not advertise planned features as available — use the `available` / `planned` status.
- No paid services, Stripe, or paid APIs without the founder's approval.
- Database changes = new timestamped file in `supabase/migrations/` (never edit an applied one)
  - update `docs/DATABASE.md` + extend `supabase/tests/`.

## Cache Components conventions

- Anything that reads cookies/headers (the Supabase server client, `requireUser`) must render
  inside `<Suspense>`; keep layouts static and push request reads down.
- Public reference data uses `"use cache"` + `cacheLife` with the cookie-free client
  (`src/lib/supabase/public.ts`).
- Don't call `new Date()`/`Math.random()` in prerendered server code outside `"use cache"`.

## Workflow

- Fetch latest, work on a feature branch, small descriptive commits, run `npm run check`.
- Never force-push, merge to `main`, delete branches or run destructive SQL without approval.
- Update `docs/CHANGELOG.md` and `docs/ROADMAP.md` when completing milestones.

## Design

Dark theme by default. Tokens in `src/app/globals.css` (bg #0B1220, surface #151F2E,
accent #10B981 / hover #059669, text #F8FAFC / #94A3B8, border #263244, positive #34D399,
negative #F87171). Inter font (self-hosted). Minimal, professional, accessible (WCAG AA contrast,
keyboard navigation, visible focus). No excessive gradients/animations.
