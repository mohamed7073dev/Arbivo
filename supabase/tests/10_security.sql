-- =============================================================================
-- Database security & entitlement tests. Run with: npm run test:db
-- Each block raises an exception (failing the run) if an expectation is violated.
-- =============================================================================
\set ON_ERROR_STOP on
set client_min_messages = warning;

-- Helper: run SQL as a given user (or anon when uid is null) and report whether it failed.
create or replace function pg_temp.fails_as(p_uid uuid, p_sql text) returns boolean
language plpgsql as $$
begin
  if p_uid is null then
    perform set_config('role', 'anon', true);
    perform set_config('request.jwt.claims', '{}', true);
  else
    perform set_config('role', 'authenticated', true);
    perform set_config('request.jwt.claims', json_build_object('sub', p_uid)::text, true);
  end if;
  begin
    execute p_sql;
  exception when others then
    perform set_config('role', 'postgres', true);
    return true;
  end;
  perform set_config('role', 'postgres', true);
  return false;
end $$;

create or replace function pg_temp.scalar_as(p_uid uuid, p_sql text) returns text
language plpgsql as $$
declare v text;
begin
  perform set_config('role', case when p_uid is null then 'anon' else 'authenticated' end, true);
  perform set_config('request.jwt.claims',
    case when p_uid is null then '{}' else json_build_object('sub', p_uid)::text end, true);
  execute p_sql into v;
  perform set_config('role', 'postgres', true);
  return v;
end $$;

create or replace function pg_temp.expect(p_ok boolean, p_msg text) returns void
language plpgsql as $$
begin
  if not coalesce(p_ok, false) then raise exception 'FAILED: %', p_msg; end if;
  raise notice 'ok - %', p_msg;
end $$;

set client_min_messages = notice;

begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test', '{"display_name":"  Alice  "}'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test', '{}');

\set A '''00000000-0000-0000-0000-00000000000a'''
\set B '''00000000-0000-0000-0000-00000000000b'''

-- ---------------------------------------------------------------- provisioning
select pg_temp.expect((select display_name = 'Alice' from public.profiles where id = :A),
  'signup trigger creates a profile with a trimmed display name');
select pg_temp.expect((select display_name is null from public.profiles where id = :B),
  'empty display name is stored as NULL');
select pg_temp.expect((select count(*) = 1 from public.user_preferences where user_id = :A),
  'signup trigger creates preferences');
select pg_temp.expect((select p.slug = 'preview' and s.status = 'active' and s.billing_provider = 'none'
                         from public.subscriptions s join public.plans p on p.id = s.plan_id
                        where s.user_id = :A),
  'new accounts get a non-paying Preview subscription');
select pg_temp.expect((select role = 'user' from public.profiles where id = :A),
  'new accounts get the user role');

-- ---------------------------------------------------------------- isolation
select pg_temp.expect(pg_temp.scalar_as(:A, 'select count(*) from public.profiles')::int = 1,
  'user sees only their own profile');
select pg_temp.expect(pg_temp.scalar_as(:A, format('select count(*) from public.profiles where id = %L', :B))::int = 0,
  'user cannot read another profile');
select pg_temp.expect(pg_temp.scalar_as(:A, 'select count(*) from public.subscriptions')::int = 1,
  'user sees only their own subscription');
select pg_temp.expect(pg_temp.scalar_as(:A, 'select count(*) from public.user_preferences')::int = 1,
  'user sees only their own preferences');
select pg_temp.expect(pg_temp.fails_as(null, 'select * from public.profiles'),
  'anonymous visitors cannot read profiles');

-- ---------------------------------------------------------------- profile writes
select pg_temp.expect(not pg_temp.fails_as(:A, $q$update public.profiles set display_name = 'Al' where id = auth.uid()$q$),
  'user can update own display name');
select pg_temp.expect(pg_temp.fails_as(:A, $q$update public.profiles set role = 'admin' where id = auth.uid()$q$),
  'user cannot change own role');
update public.profiles set display_name = display_name; -- no-op as owner
select pg_temp.expect(pg_temp.scalar_as(:A, format($q$with u as (update public.profiles set display_name = 'Hacked' where id = %L returning 1) select count(*) from u$q$, :B))::int = 0,
  'user cannot update another profile');
select pg_temp.expect(pg_temp.fails_as(:A, 'delete from public.profiles'),
  'user cannot delete profiles');

-- ---------------------------------------------------------------- subscriptions & plans
select pg_temp.expect(pg_temp.fails_as(:A, $q$insert into public.subscriptions (user_id, plan_id, status) select auth.uid(), id, 'active' from public.plans where slug = 'elite'$q$),
  'user cannot create a subscription');
select pg_temp.expect(pg_temp.fails_as(:A, $q$update public.subscriptions set plan_id = (select id from public.plans where slug = 'elite')$q$),
  'user cannot change their subscription plan');
select pg_temp.expect(pg_temp.fails_as(:A, 'update public.plans set monthly_price_cents = 0'),
  'user cannot edit plan prices');
select pg_temp.expect(pg_temp.fails_as(:A, $q$insert into public.plan_categories select p.id, c.id, 'full' from public.plans p, public.categories c where p.slug = 'preview' and c.slug = 'smartphones'$q$),
  'user cannot grant themselves category access');
select pg_temp.expect(pg_temp.fails_as(:A, 'update public.categories set active = false'),
  'user cannot modify categories');
select pg_temp.expect(pg_temp.fails_as(:A, 'delete from public.products'),
  'user cannot modify products');

-- ---------------------------------------------------------------- public reference data
select pg_temp.expect(pg_temp.scalar_as(null, 'select count(*) from public.plans')::int = 4,
  'anonymous visitors can read the 4 public plans');
select pg_temp.expect(pg_temp.scalar_as(null, $q$select count(*) from public.products p join public.categories c on c.id = p.category_id where c.slug = 'gaming-consoles'$q$)::int = 17,
  'the 17 initial console families are readable');
select pg_temp.expect(pg_temp.fails_as(null, 'select public.get_my_entitlements()'),
  'anonymous visitors cannot call get_my_entitlements');

-- ---------------------------------------------------------------- private helpers are not callable
select pg_temp.expect(pg_temp.fails_as(:A, format('select private.effective_plan_id(%L)', :B)),
  'user cannot call private entitlement helpers');
select pg_temp.expect(pg_temp.fails_as(:A, 'select private.handle_new_user()'),
  'user cannot call the provisioning function');

-- ---------------------------------------------------------------- entitlements RPC
select pg_temp.expect(pg_temp.scalar_as(:A, $q$select public.get_my_entitlements() -> 'plan' ->> 'slug'$q$) = 'preview',
  'entitlements report the Preview plan');
select pg_temp.expect(pg_temp.scalar_as(:A, $q$select jsonb_array_length(public.get_my_entitlements() -> 'categories')$q$)::int = 1,
  'Preview unlocks exactly one category');
select pg_temp.expect(pg_temp.scalar_as(:A, $q$select public.get_my_entitlements() -> 'categories' -> 0 ->> 'access_level'$q$) = 'preview',
  'Preview access level is "preview"');

-- ---------------------------------------------------------------- saved analyses
create or replace function pg_temp.analysis_sql(p_category text, p_product_expr text default 'null') returns text
language sql as $f$
  select format($q$
    insert into public.saved_analyses (category_id, product_id, title, condition,
      purchase_price_cents, estimated_resale_price_cents, selling_fee_percent,
      estimated_fees_cents, additional_expenses_cents, estimated_profit_cents, max_purchase_price_cents)
    select c.id, %s, 'Test', 'used_good', 10000, 20000, 13.25, 2650, 0, 7350, 17350
      from public.categories c where c.slug = %L$q$, p_product_expr, p_category)
$f$;

select pg_temp.expect(not pg_temp.fails_as(:A, pg_temp.analysis_sql('gaming-consoles',
  $q$(select id from public.products where slug = 'playstation-5')$q$)),
  'Preview user can save a gaming console analysis');
select pg_temp.expect((select user_id = :A from public.saved_analyses limit 1),
  'saved analysis is owned by the caller (user_id defaults to auth.uid())');
select pg_temp.expect(pg_temp.fails_as(:A, pg_temp.analysis_sql('smartphones')),
  'Preview user cannot save an analysis in a locked category');
select pg_temp.expect(pg_temp.fails_as(:A, pg_temp.analysis_sql('gaming-consoles',
  $q$(select id from public.products where slug = 'does-not-exist')$q$)) = false,
  'null product (unknown slug) is allowed');
select pg_temp.expect((select count(*) = 2 from public.usage_events where user_id = :A),
  'each saved analysis records a usage event');
select pg_temp.expect(pg_temp.fails_as(:A, format($q$insert into public.saved_analyses (user_id, category_id, title, condition, purchase_price_cents, estimated_resale_price_cents, selling_fee_percent, estimated_fees_cents, additional_expenses_cents, estimated_profit_cents, max_purchase_price_cents) select %L, id, 'x', 'new', 1, 1, 0, 0, 0, 0, 0 from public.categories where slug = 'gaming-consoles'$q$, :B)),
  'user cannot save an analysis for another user');
select pg_temp.expect(pg_temp.scalar_as(:B, 'select count(*) from public.saved_analyses')::int = 0,
  'other users cannot see my analyses');
select pg_temp.expect(pg_temp.scalar_as(:B, 'with d as (delete from public.saved_analyses returning 1) select count(*) from d')::int = 0,
  'other users cannot delete my analyses');
select pg_temp.expect(not pg_temp.fails_as(:A, $q$update public.saved_analyses set title = 'Renamed'$q$),
  'user can rename own analysis');
select pg_temp.expect(pg_temp.fails_as(:A, $q$update public.saved_analyses set estimated_profit_cents = 999999$q$),
  'user cannot rewrite computed results after saving');

-- Quota: Preview allows 10 per month; 2 used above.
do $$
declare i int;
begin
  for i in 1..8 loop
    if pg_temp.fails_as('00000000-0000-0000-0000-00000000000a', pg_temp.analysis_sql('gaming-consoles')) then
      raise exception 'FAILED: insert % within quota was rejected', i;
    end if;
  end loop;
end $$;
select pg_temp.expect(pg_temp.fails_as(:A, pg_temp.analysis_sql('gaming-consoles')),
  'the 11th analysis in a month is rejected for Preview (limit 10)');
select pg_temp.expect(pg_temp.scalar_as(:A, $q$select public.get_my_entitlements() -> 'usage' ->> 'analyses_used'$q$)::int = 10,
  'entitlements report 10 analyses used');
select pg_temp.expect(not pg_temp.fails_as(:A, 'delete from public.saved_analyses'),
  'user can delete own analyses');
select pg_temp.expect(pg_temp.scalar_as(:A, $q$select public.get_my_entitlements() -> 'usage' ->> 'analyses_used'$q$)::int = 10,
  'deleting analyses does not give usage back');
select pg_temp.expect(pg_temp.fails_as(:A, pg_temp.analysis_sql('gaming-consoles')),
  'quota still applies after deleting analyses');
select pg_temp.expect(pg_temp.fails_as(:A, $q$insert into public.usage_events (user_id, event_type) values (auth.uid(), 'analysis_saved')$q$),
  'user cannot write usage events');
select pg_temp.expect(pg_temp.fails_as(:A, 'delete from public.usage_events'),
  'user cannot delete usage events');
select pg_temp.expect(pg_temp.scalar_as(:B, 'select count(*) from public.usage_events')::int = 0,
  'users cannot see other users usage');

-- ---------------------------------------------------------------- upgrades (privileged)
update public.subscriptions set status = 'canceled' where user_id = :B;
insert into public.subscriptions (user_id, plan_id, status, billing_provider, current_period_start, current_period_end)
select :B, id, 'active', 'manual', now() - interval '1 day', now() + interval '29 days' from public.plans where slug = 'elite';
select pg_temp.expect(pg_temp.scalar_as(:B, $q$select public.get_my_entitlements() -> 'plan' ->> 'slug'$q$) = 'elite',
  'privileged upgrade to Elite is reflected in entitlements');
select pg_temp.expect(pg_temp.scalar_as(:B, $q$select jsonb_array_length(public.get_my_entitlements() -> 'categories')$q$)::int
                      = (select count(*) from public.categories where active),
  'Elite includes every active category');
select pg_temp.expect(pg_temp.fails_as(:B, pg_temp.analysis_sql('smartphones')),
  'planned (not yet supported) categories reject analyses even on Elite');

update public.subscriptions set current_period_end = now() - interval '1 minute', current_period_start = now() - interval '31 days'
 where user_id = :B and status = 'active';
select pg_temp.expect(pg_temp.scalar_as(:B, $q$select public.get_my_entitlements() -> 'plan' ->> 'slug'$q$) = 'preview',
  'expired paid subscription falls back to Preview');

update public.subscriptions set status = 'past_due', current_period_end = now() + interval '3 days'
 where user_id = :B and status = 'active';
select pg_temp.expect(pg_temp.scalar_as(:B, $q$select public.get_my_entitlements() -> 'plan' ->> 'slug'$q$) = 'elite',
  'past_due keeps access until the period ends (grace for failed payments)');

-- ---------------------------------------------------------------- RLS coverage
select pg_temp.expect((select bool_and(c.relrowsecurity) from pg_class c join pg_namespace n on n.oid = c.relnamespace
                        where n.nspname = 'public' and c.relkind = 'r'),
  'RLS is enabled on every public table');

rollback;
\echo 'All database security tests passed.'
