-- Client Engine funnel (six screens). Ported from the reference SQLite service to Postgres.
-- Server-only tables: RLS is on with no policies, so only the service role (route handlers) can read or write.
-- Existing tables (scorecard_results, subscribers, scorecard_progress) are left as they are.

create table if not exists public.ce_attempts (
  id uuid primary key,
  token uuid not null unique,
  stop uuid not null unique,
  email text not null,
  created bigint not null,
  updated bigint not null,
  answers text not null default '[]',
  finished bigint,
  stopped bigint,
  remind boolean not null default false,
  batches jsonb not null default '[]',
  enabled boolean not null default false,
  recovered boolean not null default false
);
create index if not exists ce_attempts_by_email on public.ce_attempts (email, created);

create table if not exists public.ce_requests (
  id uuid primary key,
  received timestamptz not null default now(),
  kind text not null,
  name text,
  email text,
  source text,
  details jsonb not null default '{}',
  status text not null default 'new'
);
create index if not exists ce_requests_received on public.ce_requests (received desc);
create index if not exists ce_requests_email on public.ce_requests (email);

create table if not exists public.ce_slots (
  time bigint primary key,
  lead uuid unique
);

create table if not exists public.ce_dispatch (
  lead uuid not null,
  event text not null,
  state text not null,
  updated_at timestamptz not null default now(),
  primary key (lead, event)
);

alter table public.ce_attempts enable row level security;
alter table public.ce_requests enable row level security;
alter table public.ce_slots enable row level security;
alter table public.ce_dispatch enable row level security;
revoke all on public.ce_attempts, public.ce_requests, public.ce_slots, public.ce_dispatch from anon, authenticated;

-- Claims a one-time delivery (Brevo list sync, Meta event). Returns true only for the caller that should send it:
-- a new row, or a retry of one that failed. Stops duplicate emails and duplicate list adds.
create or replace function public.ce_claim_dispatch(p_lead uuid, p_event text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  insert into ce_dispatch (lead, event, state) values (p_lead, p_event, 'pending')
  on conflict (lead, event) do update set state = 'pending', updated_at = now() where ce_dispatch.state = 'failed';
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke all on function public.ce_claim_dispatch(uuid, text) from public, anon, authenticated;

-- Registration with the reference's limit: at most 5 new attempts per email per hour.
create or replace function public.ce_register(
  p_id uuid, p_token uuid, p_stop uuid, p_email text, p_now bigint, p_remind boolean, p_batches jsonb, p_enabled boolean
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('ce_register:' || p_email));
  if (select count(*) from ce_attempts where email = p_email and created > p_now - 3600000) >= 5 then
    return false;
  end if;
  insert into ce_attempts (id, token, stop, email, created, updated, remind, batches, enabled)
  values (p_id, p_token, p_stop, p_email, p_now, p_now, p_remind, p_batches, p_enabled);
  return true;
end $$;
revoke all on function public.ce_register(uuid, uuid, uuid, text, bigint, boolean, jsonb, boolean) from public, anon, authenticated;
