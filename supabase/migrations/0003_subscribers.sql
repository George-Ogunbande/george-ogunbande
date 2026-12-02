-- Free-chapter requests and email-update sign-ups from the home page. Server-only (service role), like coupons.
create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  first_name text,
  -- Ticked "Also send me George's notes". Requesting the chapter alone never subscribes anyone.
  wants_updates boolean not null default false,
  source text not null default 'free_chapter',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger subscribers_updated_at before update on public.subscribers for each row execute function public.set_updated_at();
alter table public.subscribers enable row level security;
revoke all on table public.subscribers from anon, authenticated, service_role;
grant all on table public.subscribers to service_role;
