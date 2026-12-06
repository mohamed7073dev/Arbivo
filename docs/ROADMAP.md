# Roadmap

Legend: ✅ done · 🟡 needs founder action · ⏳ later phase

## Phase 1: Foundation (current)

| Milestone                                                                                | Status                                                      |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| A. Repository & development environment (CLAUDE.md, docs, tooling, branch workflow)      | ✅                                                          |
| B. Next.js scaffolding & design system (tokens, Inter, wordmark, favicon, UI components) | ✅                                                          |
| C. Public website (home, features, pricing, how it works, FAQ, contact, legal drafts)    | ✅                                                          |
| D. Supabase database & authentication (migrations, RLS, signup, verify, reset, logout)   | ✅ code + tests · 🟡 create `arbivo-dev` and run migrations |
| E. Dashboard & settings (layout, overview, settings, coming-soon pages)                  | ✅                                                          |
| F. Product catalog & manual profit calculator                                            | ✅                                                          |
| G. Subscription configuration & saved analyses                                           | ✅                                                          |
| H. Testing & deployment preparation                                                      | ✅ tests · 🟡 import into Vercel                            |

### Phase 1 checklist

- [x] Inspect repository, remote, branch, permissions
- [x] CLAUDE.md + docs (README, ARCHITECTURE, ROADMAP, DATABASE, SETUP, SECURITY, CHANGELOG)
- [x] Next.js 16 + TypeScript strict + Tailwind v4 + shadcn-style components
- [x] ESLint, Prettier, Vitest, Playwright, CI workflow
- [x] Design tokens, Inter (self-hosted), wordmark, favicon
- [x] Public pages with labeled demo data and available/planned badges
- [x] Supabase SSR auth: register, verify, login, logout, forgot/reset, callbacks, proxy
- [x] Schema + RLS + least-privilege grants + signup provisioning
- [x] Database-configured plans, categories, entitlements, quotas
- [x] Dashboard shell, overview with real empty states, coming-soon pages
- [x] Settings: name, email display, password, preferences, logout
- [x] Console catalog (17 families), profit calculator with tests, saved analyses
- [x] Subscription page (no payments; no self-upgrade)
- [x] Unit, database and E2E tests; responsive checks
- [x] Homepage experience & brand refresh: lime/carbon/warm-white, progressive-disclosure homepage, live profit demo, first-run dashboard
- [ ] 🟡 Create Supabase `arbivo-dev`, run migrations, configure auth URLs/emails (SETUP.md §1)
- [ ] 🟡 Import repository into Vercel, set env vars, verify a preview deployment (SETUP.md §3)
- [ ] 🟡 Review and merge the Phase 1 pull request

## Phase 2: Resale pricing engine ⏳

- [x] Live OfferUp console listings in the Deal Finder, matched to the catalog
- [x] Craigslist listings in the same feed
- [ ] eBay Browse API (waiting on developer account approval)
- [ ] Sold-price data: apply for eBay Marketplace Insights, decide on PriceCharting

Research authorized pricing providers and their commercial terms, compare API pricing,
historical sold-price data, product matching, price caching, condition-adjusted pricing,
confidence estimates.

## Phase 3: Deal discovery ⏳

Authorized marketplace integrations, listing ingestion, product matching, deal scoring,
filtering, deduplication, geographic search, automated discovery.

## Phase 4: Monetization ⏳

Stripe Checkout + Customer Portal, verified webhooks, subscription enforcement, category
add-ons, billing management.

## Phase 5: Advanced features ⏳

AI product identification, watchlists, notifications, inventory, sales tracking, analytics,
saved searches.

## Phase 6: Administration & launch ⏳

Admin dashboard, monitoring, security review (CSP, rate limits), performance, legal review,
`arbivo-prod`, domain, marketing.
