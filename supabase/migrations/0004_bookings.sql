-- Book George enquiries from /book. Server-only (service role), like subscribers. Staff manage them in Admin > Bookings.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  organisation text,
  engagement text not null,
  format text not null,
  event_date text,
  location text,
  audience text,
  message text not null check (length(message) between 20 and 5000),
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'declined', 'done')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index bookings_status_idx on public.bookings (status, created_at desc);

create trigger bookings_updated_at before update on public.bookings for each row execute function public.set_updated_at();
alter table public.bookings enable row level security;
revoke all on table public.bookings from anon, authenticated, service_role;
grant all on table public.bookings to service_role;
