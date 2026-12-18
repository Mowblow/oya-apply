-- Oya Apply — migration 002: events, onboarding, dark mode, queued reads, link cache, stats.
-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe to run again.

-- Profiles: onboarding, first name, theme, admin flag.
alter table public.profiles add column if not exists first_name text not null default '';
alter table public.profiles add column if not exists onboarded boolean not null default false;
alter table public.profiles add column if not exists theme text not null default 'system';
alter table public.profiles add column if not exists is_admin boolean not null default false;
alter table public.profiles drop constraint if exists profiles_theme_check;
alter table public.profiles add constraint profiles_theme_check check (theme in ('system', 'light', 'dark'));

-- Users can't make themselves admin (or change it) through the API; only the SQL editor / service role can.
create or replace function public.protect_profile_admin()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.is_admin := false;
    elsif new.is_admin is distinct from old.is_admin then
      new.is_admin := old.is_admin;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_admin on public.profiles;
create trigger protect_profile_admin before insert or update on public.profiles
  for each row execute function public.protect_profile_admin();

-- Opportunities: events, queued reads.
alter table public.opportunities add column if not exists event_starts_at timestamptz;
alter table public.opportunities add column if not exists needs_review boolean not null default false;
alter table public.opportunities add column if not exists read_input jsonb;
alter table public.opportunities add column if not exists read_attempts int not null default 0;
alter table public.opportunities add column if not exists read_error text;
alter table public.opportunities drop constraint if exists opportunities_category_check;
alter table public.opportunities add constraint opportunities_category_check
  check (category in ('scholarship', 'internship', 'job', 'grant', 'fellowship', 'event', 'other'));
alter table public.opportunities drop constraint if exists opportunities_status_check;
alter table public.opportunities add constraint opportunities_status_check
  check (status in ('reading', 'saved', 'applied', 'closed'));
create index if not exists opportunities_reading on public.opportunities (created_at) where status = 'reading';

-- Extraction logs: timings.
alter table public.extraction_logs add column if not exists source_url text;
alter table public.extraction_logs add column if not exists cached boolean not null default false;
alter table public.extraction_logs add column if not exists fetch_ms int;
alter table public.extraction_logs add column if not exists model_ms int;
alter table public.extraction_logs add column if not exists save_ms int;
alter table public.extraction_logs add column if not exists total_ms int;
create index if not exists extraction_logs_user_day on public.extraction_logs (user_id, created_at);

-- Link cache: a link read once is reused (server only: RLS on, no policies).
create table if not exists public.link_reads (
  url text primary key,
  page_text text not null,
  extraction jsonb not null,
  model text not null,
  created_at timestamptz not null default now()
);
alter table public.link_reads enable row level security;

-- Stats for /stats (service role only).
create or replace function public.admin_stats(tz text default 'Africa/Lagos')
returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object(
    'signups', (select count(*) from profiles),
    'signups_today', (select count(*) from profiles
                       where created_at >= (date_trunc('day', now() at time zone tz) at time zone tz)),
    'opportunities_saved', (select count(*) from opportunities where status <> 'reading'),
    'users_with_2_plus', (select count(*) from (select user_id from opportunities where status <> 'reading'
                           group by user_id having count(*) >= 2) t),
    'reminders_sent', (select count(*) from reminders where sent_at is not null),
    'applied', (select count(*) from opportunities where applied_at is not null),
    'avg_read_ms', (select coalesce(round(avg(total_ms)), 0) from extraction_logs
                     where input_type in ('text', 'link', 'screenshot') and error is null and total_ms is not null),
    'reads_today', (select count(*) from extraction_logs where input_type in ('text', 'link', 'screenshot')
                     and created_at >= (date_trunc('day', now() at time zone tz) at time zone tz))
  );
$$;
revoke all on function public.admin_stats(text) from public, anon, authenticated;
grant execute on function public.admin_stats(text) to service_role;
