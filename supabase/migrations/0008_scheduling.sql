-- Calendly-style booking: session types, weekly availability, time off, settings, and the appointments people book.
-- Server-only (service role), like bookings. The public /consult page and Admin > Consulting read and write through the app.
-- Times are stored as UTC instants. Weekly hours are minutes after midnight in the owner's time zone (scheduling_settings).

create table public.session_types (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 2 and 80),
  description text check (description is null or length(description) <= 600),
  duration_minutes integer not null check (duration_minutes between 10 and 240),
  buffer_minutes integer not null default 0 check (buffer_minutes between 0 and 120),
  price_minor bigint not null default 0 check (price_minor >= 0),  -- paid sessions come in a later step; 0 is free
  currency text not null default 'NGN',
  meeting_link text check (meeting_link is null or meeting_link ~* '^https://'),
  location_note text check (location_note is null or length(location_note) <= 200),
  active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),  -- 0 is Sunday
  start_minute integer not null check (start_minute between 0 and 1439),
  end_minute integer not null check (end_minute between 1 and 1440),
  created_at timestamptz not null default now(),
  check (end_minute > start_minute)
);
create index availability_rules_weekday_idx on public.availability_rules (weekday, start_minute);

create table public.availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text check (reason is null or length(reason) <= 200),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index availability_exceptions_range_idx on public.availability_exceptions (starts_at, ends_at);

create table public.scheduling_settings (
  id boolean primary key default true check (id),
  timezone text not null default 'Africa/Lagos',
  min_notice_hours integer not null default 12 check (min_notice_hours between 0 and 336),
  max_days_ahead integer not null default 60 check (max_days_ahead between 1 and 365),
  slot_step_minutes integer not null default 30 check (slot_step_minutes in (10, 15, 20, 30, 60)),
  cancel_window_hours integer not null default 12 check (cancel_window_hours between 0 and 168),
  updated_at timestamptz not null default now()
);
insert into public.scheduling_settings default values on conflict do nothing;

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  session_type_id uuid not null references public.session_types (id) on delete restrict,
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (length(name) between 2 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or length(phone) <= 40),
  notes text check (notes is null or length(notes) <= 2000),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled', 'completed', 'no_show')),
  meeting_link text,
  visitor_timezone text,
  -- The private link in the confirmation email (view, add to calendar, cancel). 64 random hex characters.
  manage_token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  reminder_day_sent_at timestamptz,
  reminder_hour_sent_at timestamptz,
  cancelled_at timestamptz,
  cancelled_by text check (cancelled_by is null or cancelled_by in ('visitor', 'staff')),
  staff_notes text check (staff_notes is null or length(staff_notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- Two confirmed appointments can never overlap, even if two people press Book at the same moment.
  constraint appointments_no_overlap exclude using gist (tstzrange(starts_at, ends_at) with &&) where (status = 'confirmed')
);
create index appointments_upcoming_idx on public.appointments (starts_at) where status = 'confirmed';
create index appointments_email_idx on public.appointments (lower(email), starts_at desc);

create trigger session_types_updated_at before update on public.session_types for each row execute function public.set_updated_at();
create trigger scheduling_settings_updated_at before update on public.scheduling_settings for each row execute function public.set_updated_at();
create trigger appointments_updated_at before update on public.appointments for each row execute function public.set_updated_at();

alter table public.session_types enable row level security;
alter table public.availability_rules enable row level security;
alter table public.availability_exceptions enable row level security;
alter table public.scheduling_settings enable row level security;
alter table public.appointments enable row level security;

revoke all on table public.session_types, public.availability_rules, public.availability_exceptions, public.scheduling_settings, public.appointments from anon, authenticated, service_role;
grant all on table public.session_types, public.availability_rules, public.availability_exceptions, public.scheduling_settings, public.appointments to service_role;
