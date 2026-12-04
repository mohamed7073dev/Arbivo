-- =============================================================================
-- Arbivo — Security: least-privilege grants, Row Level Security, signup
-- provisioning and server-side entitlement enforcement.
--
-- Principles
--   * RLS is enabled on every table in the public schema.
--   * Table privileges are granted explicitly (Supabase grants broad defaults).
--   * Privileged helpers live in the `private` schema, which is NOT exposed by
--     the Supabase Data API, and run as SECURITY DEFINER with an empty search_path.
--   * Users can never write their role, subscription, plan or category access.
-- =============================================================================

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to service_role;

-- -----------------------------------------------------------------------------
-- 1. Least-privilege table grants
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

-- Stop future tables/functions in `public` from inheriting broad default grants.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- Public reference data (read-only)
grant select on public.plans, public.categories, public.plan_categories, public.products
  to anon, authenticated;

-- Private account data
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;

grant select on public.subscriptions to authenticated;

grant select, insert on public.user_preferences to authenticated;
grant update (default_selling_fee_percent, default_shipping_cost_cents,
              default_desired_profit_cents, currency, theme, notification_preferences)
  on public.user_preferences to authenticated;

grant select, delete on public.saved_analyses to authenticated;
grant insert (category_id, product_id, title, condition,
              purchase_price_cents, estimated_resale_price_cents, selling_fee_percent,
              fixed_fees_cents, shipping_cents, repair_cents, transport_cents,
              other_expenses_cents, desired_profit_cents,
              estimated_fees_cents, additional_expenses_cents, estimated_profit_cents,
              roi_percent, margin_percent, max_purchase_price_cents, break_even_price_cents,
              notes)
  on public.saved_analyses to authenticated;
grant update (title, notes) on public.saved_analyses to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.plans            enable row level security;
alter table public.categories       enable row level security;
alter table public.plan_categories  enable row level security;
alter table public.subscriptions    enable row level security;
alter table public.user_preferences enable row level security;
alter table public.products         enable row level security;
alter table public.saved_analyses   enable row level security;

-- Reference data: anyone may read active, public rows.
create policy "Public plans are readable"
  on public.plans for select to anon, authenticated
  using (active and is_public);

create policy "Active categories are readable"
  on public.categories for select to anon, authenticated
  using (active);

create policy "Plan category mappings are readable"
  on public.plan_categories for select to anon, authenticated
  using (exists (select 1 from public.plans p
                 where p.id = plan_id and p.active and p.is_public));

create policy "Active products are readable"
  on public.products for select to anon, authenticated
  using (active);

-- profiles
create policy "Users read own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- subscriptions: read-only for the owner
create policy "Users read own subscriptions"
  on public.subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

-- user_preferences
create policy "Users read own preferences"
  on public.user_preferences for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users create own preferences"
  on public.user_preferences for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update own preferences"
  on public.user_preferences for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- saved_analyses
create policy "Users read own analyses"
  on public.saved_analyses for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users create own analyses"
  on public.saved_analyses for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update own analyses"
  on public.saved_analyses for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete own analyses"
  on public.saved_analyses for delete to authenticated
  using ((select auth.uid()) = user_id);

-- -----------------------------------------------------------------------------
-- 3. Entitlement helpers (private schema, not callable through the Data API)
-- -----------------------------------------------------------------------------
create or replace function private.default_plan_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id from public.plans where is_default and active limit 1;
$$;

-- Statuses that grant the subscribed plan. Anything else falls back to the free plan.
create or replace function private.effective_plan_id(p_user_id uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select s.plan_id
       from public.subscriptions s
       join public.plans p on p.id = s.plan_id and p.active
      where s.user_id = p_user_id
        and s.status in ('active', 'trialing', 'past_due')
        and (s.current_period_end is null or s.current_period_end > now())
      order by s.created_at desc
      limit 1),
    private.default_plan_id()
  );
$$;

-- Calendar-month usage window (UTC). Documented in docs/DATABASE.md.
create or replace function private.usage_period_start()
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select date_trunc('month', now() at time zone 'utc') at time zone 'utc';
$$;

create or replace function private.monthly_analysis_count(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
    from public.saved_analyses
   where user_id = p_user_id
     and created_at >= private.usage_period_start();
$$;

-- Access level ('full' | 'preview') a user has for a category, or NULL for none.
-- A grant on a parent category also covers its descendants.
create or replace function private.category_access_level(p_user_id uuid, p_category_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  with recursive lineage as (
    select c.id, c.parent_category_id
      from public.categories c
     where c.id = p_category_id and c.active
    union all
    select c.id, c.parent_category_id
      from public.categories c
      join lineage l on c.id = l.parent_category_id
  ),
  plan as (
    select p.id, p.includes_all_categories
      from public.plans p
     where p.id = private.effective_plan_id(p_user_id)
  )
  select case
    when not exists (select 1 from lineage) then null
    when (select includes_all_categories from plan) then 'full'
    else (select case when bool_or(pc.access_level = 'full') then 'full'
                      when count(*) > 0 then 'preview' end
            from public.plan_categories pc
           where pc.plan_id = (select id from plan)
             and pc.category_id in (select id from lineage))
  end;
$$;

revoke all on function private.default_plan_id() from public;
revoke all on function private.effective_plan_id(uuid) from public;
revoke all on function private.usage_period_start() from public;
revoke all on function private.monthly_analysis_count(uuid) from public;
revoke all on function private.category_access_level(uuid, uuid) from public;

-- -----------------------------------------------------------------------------
-- 4. Public RPC: the signed-in user's own entitlements (single source of truth
--    for the application's server-side entitlement service).
-- -----------------------------------------------------------------------------
create or replace function public.get_my_entitlements()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_plan public.plans%rowtype;
  v_sub public.subscriptions%rowtype;
  v_period_start timestamptz := private.usage_period_start();
begin
  if v_user_id is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;

  select * into v_plan from public.plans where id = private.effective_plan_id(v_user_id);

  select * into v_sub
    from public.subscriptions
   where user_id = v_user_id and plan_id = v_plan.id
     and status in ('active', 'trialing', 'past_due')
   order by created_at desc
   limit 1;

  return jsonb_build_object(
    'plan', jsonb_build_object(
      'id', v_plan.id,
      'slug', v_plan.slug,
      'name', v_plan.name,
      'monthly_price_cents', v_plan.monthly_price_cents,
      'currency', v_plan.currency,
      'monthly_analysis_limit', v_plan.monthly_analysis_limit,
      'includes_all_categories', v_plan.includes_all_categories,
      'features', to_jsonb(v_plan.features)
    ),
    'subscription', case when v_sub.id is null then null else jsonb_build_object(
      'status', v_sub.status,
      'billing_provider', v_sub.billing_provider,
      'current_period_end', v_sub.current_period_end,
      'cancel_at_period_end', v_sub.cancel_at_period_end
    ) end,
    'usage', jsonb_build_object(
      'analyses_used', private.monthly_analysis_count(v_user_id),
      'analyses_limit', v_plan.monthly_analysis_limit,
      'period_start', v_period_start,
      'period_end', v_period_start + interval '1 month'
    ),
    'categories', coalesce((
      select jsonb_agg(jsonb_build_object('category_id', c.id, 'access_level', lvl.level)
                       order by c.sort_order)
        from public.categories c
        cross join lateral (select private.category_access_level(v_user_id, c.id) as level) lvl
       where c.active and lvl.level is not null
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.get_my_entitlements() from public, anon;
grant execute on function public.get_my_entitlements() to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Enforcement trigger for saved analyses (cannot be bypassed via the API)
-- -----------------------------------------------------------------------------
create or replace function private.enforce_saved_analysis_rules()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limit integer;
  v_used integer;
  v_product_category uuid;
begin
  if private.category_access_level(new.user_id, new.category_id) is null then
    raise exception 'Your plan does not include this category'
      using errcode = '42501', hint = 'category_locked';
  end if;

  if (select availability from public.categories where id = new.category_id) <> 'available' then
    raise exception 'This category is not supported yet'
      using errcode = '22023', hint = 'category_unavailable';
  end if;

  if new.product_id is not null then
    select category_id into v_product_category
      from public.products where id = new.product_id and active;
    if v_product_category is null or v_product_category <> new.category_id then
      raise exception 'Product does not belong to the selected category'
        using errcode = '22023', hint = 'product_category_mismatch';
    end if;
  end if;

  -- Serialise concurrent inserts for the same user so the quota cannot be raced.
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));

  select monthly_analysis_limit into v_limit
    from public.plans where id = private.effective_plan_id(new.user_id);
  v_used := private.monthly_analysis_count(new.user_id);
  if v_limit is null or v_used >= v_limit then
    raise exception 'Monthly analysis limit reached'
      using errcode = '53400', hint = 'analysis_limit_reached';
  end if;

  return new;
end;
$$;
revoke all on function private.enforce_saved_analysis_rules() from public;

create trigger saved_analyses_enforce_rules
  before insert on public.saved_analyses
  for each row execute function private.enforce_saved_analysis_rules();

-- -----------------------------------------------------------------------------
-- 6. Provision new accounts: profile, preferences and a free Preview plan
-- -----------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text := nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 80), '');
  v_default_plan uuid := private.default_plan_id();
begin
  insert into public.profiles (id, display_name) values (new.id, v_display_name)
    on conflict (id) do nothing;

  insert into public.user_preferences (user_id) values (new.id)
    on conflict (user_id) do nothing;

  if v_default_plan is not null then
    insert into public.subscriptions (user_id, plan_id, status, billing_provider)
    values (new.id, v_default_plan, 'active', 'none');
  end if;

  return new;
end;
$$;
revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
