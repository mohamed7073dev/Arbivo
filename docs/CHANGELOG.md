# Changelog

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
