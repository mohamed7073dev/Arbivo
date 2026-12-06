# Changelog

## [Unreleased] — Live Deal Finder (2026-12-05)

### Added

- The Deal Finder shows live OfferUp console listings for 648 cities, filtered by console,
  with spam, accessories and repair ads removed and each listing compared with the typical
  asking price of the same model nearby.
- Craigslist listings join OfferUp in the same feed, labeled by source. Every console tab
  now works in every city.
- Search by state, then city, plus a keyword search over listing titles. Results show a
  single summary line and simple cards (price, title, place, "% under" badge for good deals).
- "Analyze" on a listing opens the Product Analyzer prefilled with the product, price, title
  and listing link.
- Project rules now allow polite scraping of public, robots.txt-permitted pages (see
  `docs/SECURITY.md`).

## [Unreleased] — Homepage experience & brand refresh (2026-12-05)

### Changed

- Signed-in users are no longer stuck in the dashboard: the sidebar (desktop and mobile) and the
  account menu link to the Arbivo website (plus a top-bar shortcut: a globe icon next to the
  bell on phones, a labeled "Website" button next to the plan badge on wider screens), and the website header swaps Login / Start for free
  for a "Go to dashboard" button when you're signed in (read in a streamed Suspense hole, so the
  pages stay prerendered).
- Brand palette is now carbon black, warm white and electric lime (logo, favicon, tokens), with
  scoped `theme-light` / `theme-lime` / `theme-dark` section themes.
- New homepage built for progressive disclosure: hero with a labeled example opportunity and an
  original console illustration; core feature strip; Discover / Understand / Analyze showcase
  with mini interface previews; secondary features bento; category showcase with plan tiers;
  three-step how-it-works; pricing led by category access with a collapsible full comparison;
  accessible FAQ accordion; lime final call to action; four-column footer.
- Dashboard: first-run welcome with two primary actions and an optional getting-started
  checklist (stats appear after the first saved analysis); sidebar grouped into core tools,
  "Coming soon" and account; info pop-overs explain ROI, margin, break-even and max buy price.

### Fixed

- The production build no longer fails when Supabase is connected but the migrations have not
  been run yet (catalog reads now fall back to empty lists, cached for minutes).

### Added

- Sign-up-free interactive profit demo on the homepage, using the same validation and
  calculator as the Product Analyzer (`src/lib/calculator/demo.ts`, with unit tests).
- Accordion, animated number, info tip and scroll-reveal components.

## [Unreleased] — Phase 1 Foundation (2026-12-04)

### Added

- Next.js 16 project (App Router, Cache Components, TypeScript strict, Tailwind v4), ESLint, Prettier, Vitest, Playwright, GitHub Actions CI.
- Arbivo design system: dark brand tokens, self-hosted Inter, original text wordmark and favicon, UI components (button, card, inputs, badge, alert, table, dropdown, sheet, skeleton, progress).
- Public site: Home, Features, How It Works, Pricing (database-driven), FAQ, Contact, Privacy and Terms drafts, 404 and error pages, robots and sitemap.
- Supabase authentication: register with email verification, login, logout, forgot/reset password, PKCE and token-hash email callbacks, session refresh proxy, protected routes.
- Database migrations: profiles, plans, categories, plan_categories, subscriptions, user_preferences, products, saved_analyses, usage_events; RLS; least-privilege grants; signup provisioning; database-enforced entitlements and monthly quotas; launch plans, categories and 17 console families.
- Dashboard: overview (usage, saved opportunities, potential profit, categories, recent activity), Product Analyzer (live calculator, save), Saved Analyses (paginated, delete), Subscription, Settings, Help, and coming-soon pages for Deal Finder (labeled demo), Watchlist, Inventory, Analytics, Notifications.
- Tests: 80+ unit tests, 45+ database security checks, 35 browser tests (desktop and mobile).

### Fixed during development

- Background prefetches using a revoked session could clear a freshly rotated session cookie after a password change; the proxy now ignores pure cookie deletions.
- Forms keep the user's input (except passwords) after a validation or sign-in error.
- Deleting a saved analysis no longer restores monthly usage (usage is an append-only log).
