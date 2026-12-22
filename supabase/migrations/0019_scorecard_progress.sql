-- Scorecard progress (design review 03-registration / 04-assessment, 22 Dec 2026): visitors register first,
-- each answer is saved against a private token, the resume link works for 30 days, and visitors who ticked
-- the reminders box get up to three reminders (1, 24 and 72 hours after starting) until they finish or unsubscribe.

create table if not exists public.scorecard_progress (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  first_name text not null,
  email text not null,
  remind boolean not null default false,
  remind_consent_at timestamptz,
  answers jsonb not null default '[]'::jsonb,
  step int not null default 1,
  utm jsonb,
  reminders_sent int not null default 0,
  last_reminder_at timestamptz,
  unsubscribed_at timestamptz,
  completed_at timestamptz,
  expires_at timestamptz not null default now() + interval '30 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists scorecard_progress_due
  on public.scorecard_progress (created_at)
  where remind and completed_at is null and unsubscribed_at is null and reminders_sent < 3;
create index if not exists scorecard_progress_email on public.scorecard_progress (lower(email));

-- Server only (service role); no client access.
alter table public.scorecard_progress enable row level security;

-- Expired progress is removed after 90 days.
select cron.schedule('scorecard-progress-retention', '50 2 * * *', $$delete from public.scorecard_progress where expires_at < now() - interval '60 days'$$);

-- Scorecard reminder emails, every 10 minutes.
select cron.schedule(
  'scorecard-reminders',
  '*/10 * * * *',
  $$
  select net.http_get(
    url := 'https://georgeogunbande.com/api/cron/scorecard-reminders',
    headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret'))
  );
  $$
);
