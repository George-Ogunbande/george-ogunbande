-- Autopilot Academy (free courses at /courses): progress, paid access (Pro, All-Access, program), feedback on
-- Pro work, and one waitlist table for "Notify me" forms (coming-soon courses, Tales Told by an Idiot).
-- Course content lives in src/lib/academy/catalog.ts, so courses are referred to by slug, not by id.

create table if not exists public.academy_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  lesson int not null check (lesson between 1 and 50),
  completed_at timestamptz not null default now(),
  primary key (user_id, course, lesson)
);
alter table public.academy_progress enable row level security;
drop policy if exists "academy_progress own read" on public.academy_progress;
create policy "academy_progress own read" on public.academy_progress for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "academy_progress own write" on public.academy_progress;
create policy "academy_progress own write" on public.academy_progress for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "academy_progress own delete" on public.academy_progress;
create policy "academy_progress own delete" on public.academy_progress for delete to authenticated using (user_id = (select auth.uid()));

-- One row per purchase or subscription. Written only by the Stripe webhook (service role); learners can read theirs.
--   plan 'pro'        : one course (course = slug), forever
--   plan 'all_access' : every course while status is active/trialing (monthly or yearly subscription)
--   plan 'program'    : every course in Program 1, forever, plus the live build day and certificate
create table if not exists public.academy_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan text not null check (plan in ('pro', 'all_access', 'program')),
  course text,
  interval text check (interval in ('month', 'year')),
  status text not null default 'active',
  amount_minor int,
  currency text,
  stripe_customer text,
  stripe_session text unique,
  stripe_subscription text unique,
  current_period_end timestamptz,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists academy_access_user on public.academy_access (user_id);
alter table public.academy_access enable row level security;
drop policy if exists "academy_access own read" on public.academy_access;
create policy "academy_access own read" on public.academy_access for select to authenticated using (user_id = (select auth.uid()));

-- Pro learners send their work (a script, a message) for George's feedback.
create table if not exists public.academy_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course text not null,
  lesson int,
  body text not null check (length(body) between 1 and 8000),
  created_at timestamptz not null default now(),
  replied_at timestamptz
);
alter table public.academy_feedback enable row level security;
drop policy if exists "academy_feedback own read" on public.academy_feedback;
create policy "academy_feedback own read" on public.academy_feedback for select to authenticated using (user_id = (select auth.uid()));

-- "Notify me" sign-ups. list is e.g. 'course:i-post-every-day', 'program', 'book:tales'. Server-side writes only.
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text,
  list text not null,
  utm jsonb,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  unique (email, list)
);
alter table public.waitlist enable row level security;
