-- Oya Apply — Supabase schema
-- Run this whole file in the Supabase dashboard: SQL Editor > New query > paste > Run.
-- Re-runnable: IF NOT EXISTS / CREATE OR REPLACE / DROP POLICY IF EXISTS.
-- After this file, also run supabase/migrations/002_events_onboarding_reading_stats.sql
-- (a fresh project runs both, in order).
-- Every table has Row Level Security: a signed-in user can only read and write rows where
-- user_id = auth.uid(). The service role (server only: cron, email links) bypasses RLS.

create extension if not exists pgcrypto;

-- ───────────────────────── profiles (one per auth user) ─────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  timezone text not null default 'Africa/Lagos',
  reminders_enabled boolean not null default true,
  nationality text,
  education_level text,          -- e.g. undergraduate, postgraduate, secondary
  institution text,
  course text,
  level text,                    -- e.g. "400 level", "Year 2"
  cgpa numeric(4, 2),
  graduation_year int,
  unsubscribe_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  last_reminder_email_on date,   -- user's local date of the last reminder email (max one a day)
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
drop policy if exists "profiles: own row" on public.profiles;
create policy "profiles: own row" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

-- ───────────────────────── opportunities ─────────────────────────
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  category text not null default 'other'
    check (category in ('scholarship', 'internship', 'job', 'grant', 'fellowship', 'other')),
  organisation text,
  deadline_at timestamptz,                    -- UTC
  deadline_source_text text,
  deadline_confidence text not null default 'none'
    check (deadline_confidence in ('high', 'low', 'none')),
  opens_at timestamptz,
  other_dates jsonb not null default '[]',    -- [{label, date, sourceText}]
  benefits text[] not null default '{}',
  eligibility jsonb not null default '[]',    -- [{criterion, category, quote, result, reason, profileField}]
  eligibility_overall text,                   -- qualify | check | not_qualify | no_rules
  what_you_need jsonb not null default '[]',  -- [{id, item, type, details, quote, done}]
  how_to_apply text[] not null default '{}',
  application_url text,
  source_type text not null default 'text' check (source_type in ('text', 'link', 'screenshot')),
  raw_input text,
  status text not null default 'saved' check (status in ('saved', 'applied', 'closed')),
  applied_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists opportunities_user_deadline on public.opportunities (user_id, deadline_at);

alter table public.opportunities enable row level security;
drop policy if exists "opportunities: own rows" on public.opportunities;
create policy "opportunities: own rows" on public.opportunities
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── reminders ─────────────────────────
-- id = opportunity id || '_' || kind, so a reminder can never be duplicated.
create table if not exists public.reminders (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid references public.opportunities (id) on delete set null,
  kind text not null check (kind in ('next_day', 'halfway', '7d', '2d', 'day_of')),
  send_at timestamptz not null,               -- UTC
  sent_at timestamptz,
  cancelled_at timestamptz,
  claimed_at timestamptz,                     -- set while a cron run is sending it
  action_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now()
);

create index if not exists reminders_due on public.reminders (send_at)
  where sent_at is null and cancelled_at is null;

alter table public.reminders enable row level security;
drop policy if exists "reminders: own rows" on public.reminders;
create policy "reminders: own rows" on public.reminders
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── extraction_logs ─────────────────────────
create table if not exists public.extraction_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  input_type text not null,
  model text not null,
  raw_response text,
  error text,
  created_at timestamptz not null default now()
);

alter table public.extraction_logs enable row level security;
drop policy if exists "extraction_logs: own rows" on public.extraction_logs;
create policy "extraction_logs: own rows" on public.extraction_logs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── claim_due_reminders ─────────────────────────
-- Atomically claims due reminders for one cron run (the "transaction" that stops a reminder
-- being sent twice). Rows locked by a concurrent run are skipped; a claim older than
-- 15 minutes (a crashed run) can be taken again. Only the service role may call it.
create or replace function public.claim_due_reminders(max_rows int default 200)
returns setof public.reminders
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  update public.reminders r
     set claimed_at = now()
   where r.id in (
     select r2.id
       from public.reminders r2
       join public.opportunities o on o.id = r2.opportunity_id
       join public.profiles p on p.id = r2.user_id
      where r2.send_at <= now()
        and r2.sent_at is null
        and r2.cancelled_at is null
        and (r2.claimed_at is null or r2.claimed_at < now() - interval '15 minutes')
        and o.status = 'saved'
        and o.deadline_at > now()
        and p.reminders_enabled
      order by r2.send_at
      limit max_rows
      for update of r2 skip locked
   )
  returning r.*;
end;
$$;

revoke all on function public.claim_due_reminders(int) from public, anon, authenticated;
grant execute on function public.claim_due_reminders(int) to service_role;
