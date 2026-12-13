-- Client Engine funnel: the 12-question scorecard (handoff v1), funnel events for George's weekly numbers,
-- contact tags, and the free 15-minute leak audit as a bookable session.

alter table public.scorecard_results
  add column if not exists business_type text,
  add column if not exists score_get int,
  add column if not exists score_follow int,
  add column if not exists score_keep int,
  add column if not exists weakest text,
  add column if not exists marketing_consent boolean not null default false,
  add column if not exists consent_at timestamptz,
  add column if not exists utm jsonb;

alter table public.subscribers add column if not exists tags text[] not null default '{}';

create table if not exists public.funnel_events (
  id bigint generated always as identity primary key,
  event text not null,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists funnel_events_event_created on public.funnel_events (event, created_at desc);
alter table public.funnel_events enable row level security;

insert into public.session_types (title, description, duration_minutes, price_minor, location_note, active, position)
select 'Free leak audit', 'We find your biggest leak, work out roughly what it costs you and pick the one fix to make first.', 15, 0, 'Phone or Zoom', true, 0
where not exists (select 1 from public.session_types where title = 'Free leak audit');
