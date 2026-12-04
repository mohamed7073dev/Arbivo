# Database

PostgreSQL on Supabase. Schema is defined only by migrations in `supabase/migrations/`
(applied in filename order). Never edit an applied migration: add a new one.

## Tables (Phase 1)

| Table              | Purpose                                             | Who can read               | Who can write                                            |
| ------------------ | --------------------------------------------------- | -------------------------- | -------------------------------------------------------- |
| `profiles`         | Display name, avatar, **role**                      | Owner                      | Owner: `display_name`, `avatar_url` only                 |
| `plans`            | Tiers, price, monthly limit, feature keys           | Everyone (active + public) | Privileged only                                          |
| `categories`       | Hierarchical categories + `availability`            | Everyone (active)          | Privileged only                                          |
| `plan_categories`  | Plan → category access (`preview`/`full`)           | Everyone                   | Privileged only                                          |
| `subscriptions`    | User's plan + billing state                         | Owner                      | Privileged only (signup trigger, future Stripe webhooks) |
| `user_preferences` | Calculator defaults, currency, theme, notifications | Owner                      | Owner (named columns)                                    |
| `products`         | Product catalog (no prices)                         | Everyone (active)          | Privileged only                                          |
| `saved_analyses`   | Saved calculator results                            | Owner                      | Owner: insert (checked), rename/notes, delete            |
| `usage_events`     | Append-only usage log for quotas                    | Owner                      | Privileged only (trigger)                                |

"Privileged" means the Supabase SQL editor, migrations, or (from Phase 4) server code using
the secret key.

## Changes from the original proposal

- **Money as integer cents** (`monthly_price_cents`, `purchase_price_cents`, …) instead of
  decimals: exact arithmetic, no rounding drift.
- **`plans`**: added `currency`, `includes_all_categories` (Elite gets future categories
  automatically), `features text[]` (configurable feature access), `is_default` (the free
  plan for new accounts, unique), `is_public`, `sort_order`.
- **`categories.availability`** (`available` / `planned`): separates _what's supported
  today_ from _what's on the roadmap_.
- **`plan_categories.access_level`** (`preview` / `full`): the free Preview tier gets a
  preview of gaming consoles.
- **`profiles.role`**: prepared for admin; not user-editable.
- **`subscriptions`**: status check constraint mirroring Stripe statuses, `cancel_at_period_end`,
  unique `external_subscription_id`, and at most one _live_ subscription per user.
- **`products`**: `slug`, `storage_capacity_gb` (integer), `release_year`, `image_url`,
  `identifiers jsonb` (UPC/EAN/MPN later), `sort_order`. Condition belongs to an analysis or
  listing, not the product.
- **`saved_analyses`**: explicit input columns instead of an opaque `input_details` blob,
  plus `category_id`, `condition`, `title`, `notes`, and all computed outputs.
- **`usage_events`** (from the future list) was needed now so deleting an analysis can't reset
  the monthly quota.

## Security model

- RLS is enabled on every table (a test asserts this).
- All default grants to `anon`/`authenticated` are revoked, then granted per table and per
  column. For example, users can't update `profiles.role` because they have no UPDATE
  privilege on that column, whatever the policies say.
- Helpers live in the `private` schema (not exposed by the Data API) as `SECURITY DEFINER`
  functions with `search_path = ''`:
  - `private.effective_plan_id(user)`: the live subscription's plan (`active`, `trialing`,
    `past_due` until period end), otherwise the default free plan.
  - `private.category_access_level(user, category)`: includes parent-category grants.
  - `private.monthly_analysis_count(user)`: from `usage_events`.
  - `private.enforce_saved_analysis_rules()`: BEFORE INSERT trigger checking category access,
    category availability, product/category match and the monthly quota (with an advisory lock
    against races).
  - `private.handle_new_user()`: AFTER INSERT on `auth.users`; creates profile, preferences and
    a non-paying Preview subscription.
- `public.get_my_entitlements()` is the only callable function (signed-in users only).

## Reference data (launch defaults)

| Plan    | Price  | Analyses / month | Categories                                                                       |
| ------- | ------ | ---------------- | -------------------------------------------------------------------------------- |
| Preview | $0     | 10               | Gaming consoles (preview)                                                        |
| Starter | $9.99  | 100              | Gaming consoles, video games, gaming accessories                                 |
| Pro     | $19.99 | 500              | Starter + smartphones, tablets, laptops, desktops, GPUs, CPUs, components, audio |
| Elite   | $39.99 | 2,000            | All categories, including future ones                                            |

Only **Gaming consoles** is `available`; all other categories are `planned`. The catalog has
the 17 console families (brand, name, release year). Model numbers and prices are
deliberately left empty until verified.

### Changing prices or limits

Run in the SQL editor (or add a migration), then update `src/config/plans.ts` to match:

```sql
update public.plans set monthly_price_cents = 1499, monthly_analysis_limit = 150 where slug = 'starter';
```

### Granting a plan manually (testing only)

```sql
update public.subscriptions set status = 'canceled' where user_id = '<uuid>' and status = 'active';
insert into public.subscriptions (user_id, plan_id, status, billing_provider)
select '<uuid>', id, 'active', 'manual' from public.plans where slug = 'pro';
```

## Prepared for later

`marketplace_sources`, `marketplace_listings`, `price_history`, `watchlists`,
`watchlist_items`, `inventory`, `sales`, `saved_searches`, `notifications`,
`category_addons` (extra rows feeding `category_access_level`), `audit_logs`. Each will get
RLS, explicit grants and tests in `supabase/tests/` when built.

## Testing

`npm run test:db` creates a throwaway PostgreSQL cluster, loads a minimal stand-in for
Supabase's `auth` schema and roles (`supabase/tests/00_supabase_stub.sql`), applies all
migrations and runs `supabase/tests/10_security.sql`: 45+ checks covering isolation,
privilege escalation, entitlements, quotas and fallbacks.
