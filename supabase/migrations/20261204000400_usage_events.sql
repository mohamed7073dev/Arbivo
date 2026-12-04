-- =============================================================================
-- Arbivo — Usage tracking
-- Monthly analysis quotas are counted from an append-only usage log, so deleting
-- a saved analysis does not give the usage back. Users can read their own events
-- but can never write, change or delete them.
-- =============================================================================

create table public.usage_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  event_type  text not null check (event_type in ('analysis_saved')),
  quantity    integer not null default 1 check (quantity > 0),
  metadata    jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at  timestamptz not null default now()
);
create index usage_events_user_type_created_idx
  on public.usage_events (user_id, event_type, created_at desc);

alter table public.usage_events enable row level security;
revoke all on public.usage_events from anon, authenticated;
grant select on public.usage_events to authenticated;

create policy "Users read own usage"
  on public.usage_events for select to authenticated
  using ((select auth.uid()) = user_id);

-- Count from the usage log instead of the (deletable) saved analyses.
create or replace function private.monthly_analysis_count(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(quantity), 0)::integer
    from public.usage_events
   where user_id = p_user_id
     and event_type = 'analysis_saved'
     and created_at >= private.usage_period_start();
$$;
revoke all on function private.monthly_analysis_count(uuid) from public;

create or replace function private.record_analysis_usage()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.usage_events (user_id, event_type, metadata)
  values (new.user_id, 'analysis_saved', jsonb_build_object('saved_analysis_id', new.id));
  return new;
end;
$$;
revoke all on function private.record_analysis_usage() from public;

create trigger saved_analyses_record_usage
  after insert on public.saved_analyses
  for each row execute function private.record_analysis_usage();
