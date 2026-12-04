-- =============================================================================
-- Arbivo — Phase 1 initial schema
-- Tables: profiles, plans, categories, plan_categories, subscriptions,
--         user_preferences, products, saved_analyses
-- Money is stored as integer minor units (cents) in BIGINT columns.
-- See docs/DATABASE.md for design decisions.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Shared helpers
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles: one row per auth user (created automatically by trigger)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  avatar_url   text check (avatar_url is null or char_length(avatar_url) <= 2048),
  role         text not null default 'user' check (role in ('user', 'admin')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
comment on column public.profiles.role is
  'Application role. Only changeable with privileged (service role / SQL editor) access.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- plans: subscription tiers. Prices, limits and features are configured here,
-- never hard-coded in the application.
-- -----------------------------------------------------------------------------
create table public.plans (
  id                      uuid primary key default gen_random_uuid(),
  slug                    text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name                    text not null check (char_length(name) between 1 and 60),
  description             text,
  monthly_price_cents     bigint not null default 0 check (monthly_price_cents >= 0),
  currency                char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  monthly_analysis_limit  integer not null check (monthly_analysis_limit >= 0),
  includes_all_categories boolean not null default false,
  features                text[] not null default '{}',
  is_default              boolean not null default false,
  is_public               boolean not null default true,
  sort_order              integer not null default 0,
  active                  boolean not null default true,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
comment on column public.plans.features is
  'Feature keys enabled by this plan (see src/lib/entitlements/features.ts).';
comment on column public.plans.is_default is
  'The free plan assigned to new accounts. Exactly one active plan may be the default.';

create unique index plans_single_default on public.plans (is_default) where is_default;

create trigger plans_set_updated_at
  before update on public.plans
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- categories: hierarchical product categories
-- -----------------------------------------------------------------------------
create table public.categories (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name               text not null check (char_length(name) between 1 and 80),
  description        text,
  parent_category_id uuid references public.categories (id) on delete restrict,
  availability       text not null default 'planned' check (availability in ('available', 'planned')),
  sort_order         integer not null default 0,
  active             boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (parent_category_id is null or parent_category_id <> id)
);
comment on column public.categories.availability is
  '"available" = supported by the product today; "planned" = shown as coming later.';

create index categories_parent_idx on public.categories (parent_category_id);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- plan_categories: which categories each plan unlocks
-- -----------------------------------------------------------------------------
create table public.plan_categories (
  plan_id      uuid not null references public.plans (id) on delete cascade,
  category_id  uuid not null references public.categories (id) on delete cascade,
  access_level text not null default 'full' check (access_level in ('preview', 'full')),
  created_at   timestamptz not null default now(),
  primary key (plan_id, category_id)
);
create index plan_categories_category_idx on public.plan_categories (category_id);

-- -----------------------------------------------------------------------------
-- subscriptions: a user's plan. Written only by privileged code
-- (signup trigger now; verified Stripe webhooks in Phase 4).
-- -----------------------------------------------------------------------------
create table public.subscriptions (
  id                       uuid primary key default gen_random_uuid(),
  user_id                  uuid not null references auth.users (id) on delete cascade,
  plan_id                  uuid not null references public.plans (id) on delete restrict,
  status                   text not null check (status in (
                             'active', 'trialing', 'past_due', 'canceled',
                             'incomplete', 'incomplete_expired', 'unpaid', 'paused', 'expired')),
  billing_provider         text not null default 'none' check (billing_provider in ('none', 'stripe', 'manual')),
  external_customer_id     text,
  external_subscription_id text unique,
  current_period_start     timestamptz,
  current_period_end       timestamptz,
  cancel_at_period_end     boolean not null default false,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  check (current_period_end is null or current_period_start is null
         or current_period_end > current_period_start)
);
-- At most one live subscription per user; history rows (canceled/expired) may accumulate.
create unique index subscriptions_one_live_per_user
  on public.subscriptions (user_id)
  where status in ('active', 'trialing', 'past_due', 'incomplete', 'unpaid', 'paused');
create index subscriptions_user_idx on public.subscriptions (user_id);
create index subscriptions_plan_idx on public.subscriptions (plan_id);

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- user_preferences: per-user defaults for the calculator and UI
-- -----------------------------------------------------------------------------
create table public.user_preferences (
  user_id                       uuid primary key references auth.users (id) on delete cascade,
  default_selling_fee_percent   numeric(5, 2) not null default 13.25
                                  check (default_selling_fee_percent between 0 and 100),
  default_shipping_cost_cents   bigint not null default 0
                                  check (default_shipping_cost_cents between 0 and 1000000000),
  default_desired_profit_cents  bigint not null default 0
                                  check (default_desired_profit_cents between 0 and 1000000000),
  currency                      char(3) not null default 'USD' check (currency in ('USD')),
  theme                         text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  notification_preferences      jsonb not null default '{"product_updates": true, "deal_alerts": false}'::jsonb
                                  check (jsonb_typeof(notification_preferences) = 'object'
                                         and pg_column_size(notification_preferences) <= 4096),
  created_at                    timestamptz not null default now(),
  updated_at                    timestamptz not null default now()
);

create trigger user_preferences_set_updated_at
  before update on public.user_preferences
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- products: catalog of identifiable products (no market prices stored here)
-- -----------------------------------------------------------------------------
create table public.products (
  id                  uuid primary key default gen_random_uuid(),
  category_id         uuid not null references public.categories (id) on delete restrict,
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  brand               text not null check (char_length(brand) between 1 and 80),
  name                text not null check (char_length(name) between 1 and 160),
  model_number        text,
  edition             text,
  storage_capacity_gb integer check (storage_capacity_gb is null or storage_capacity_gb > 0),
  release_year        smallint check (release_year is null or release_year between 1970 and 2100),
  image_url           text,
  identifiers         jsonb not null default '{}'::jsonb check (jsonb_typeof(identifiers) = 'object'),
  metadata            jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  sort_order          integer not null default 0,
  active              boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index products_category_idx on public.products (category_id) where active;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- saved_analyses: a user's saved profit calculations. Each saved analysis
-- counts toward the plan's monthly analysis limit.
-- -----------------------------------------------------------------------------
create table public.saved_analyses (
  id                            uuid primary key default gen_random_uuid(),
  user_id                       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id                   uuid not null references public.categories (id) on delete restrict,
  product_id                    uuid references public.products (id) on delete set null,
  title                         text not null check (char_length(title) between 1 and 160),
  condition                     text not null check (condition in (
                                  'new', 'open_box', 'used_like_new', 'used_good', 'used_fair', 'for_parts')),
  -- inputs
  purchase_price_cents          bigint not null check (purchase_price_cents between 0 and 1000000000),
  estimated_resale_price_cents  bigint not null check (estimated_resale_price_cents between 0 and 1000000000),
  selling_fee_percent           numeric(5, 2) not null check (selling_fee_percent between 0 and 100),
  fixed_fees_cents              bigint not null default 0 check (fixed_fees_cents between 0 and 1000000000),
  shipping_cents                bigint not null default 0 check (shipping_cents between 0 and 1000000000),
  repair_cents                  bigint not null default 0 check (repair_cents between 0 and 1000000000),
  transport_cents               bigint not null default 0 check (transport_cents between 0 and 1000000000),
  other_expenses_cents          bigint not null default 0 check (other_expenses_cents between 0 and 1000000000),
  desired_profit_cents          bigint not null default 0 check (desired_profit_cents between 0 and 1000000000),
  -- computed results (calculated on the server with the shared calculator)
  estimated_fees_cents          bigint not null,
  additional_expenses_cents     bigint not null,
  estimated_profit_cents        bigint not null,
  roi_percent                   numeric(12, 2),
  margin_percent                numeric(12, 2),
  max_purchase_price_cents      bigint not null,
  break_even_price_cents        bigint,
  notes                         text check (notes is null or char_length(notes) <= 2000),
  created_at                    timestamptz not null default now(),
  updated_at                    timestamptz not null default now()
);
create index saved_analyses_user_created_idx on public.saved_analyses (user_id, created_at desc);
create index saved_analyses_product_idx on public.saved_analyses (product_id);
create index saved_analyses_category_idx on public.saved_analyses (category_id);

create trigger saved_analyses_set_updated_at
  before update on public.saved_analyses
  for each row execute function public.set_updated_at();
