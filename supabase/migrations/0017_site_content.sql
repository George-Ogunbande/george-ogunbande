-- Wording of the public pages, edited in Admin > Website pages. One row per page; fields left out fall back to the
-- defaults in src/lib/site-content/pages.ts. Read and written by the server only (no public policies).
create table if not exists public.site_content (
  page text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.site_content enable row level security;

-- Scorecard results (Free Small Business Growth Scorecard), shown in Admin > Sign-ups.
create table if not exists public.scorecard_results (
  id uuid primary key default gen_random_uuid(),
  email text,
  first_name text,
  answers jsonb not null default '[]'::jsonb,
  score int not null,
  band text not null,
  created_at timestamptz not null default now()
);
alter table public.scorecard_results enable row level security;
