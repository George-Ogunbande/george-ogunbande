-- Client Engine workshop: registrations, tags and the 13-email sequence, all run from the site.
--
-- workshops          one row per live workshop (date, links, offer deadline). The newest active one is "the" workshop.
-- workshop_contacts  one row per registrant: tags (vip, attended, coaching, nurture) and unsubscribe.
-- workshop_sends     which sequence email went to which contact. The primary key is what stops a double send.

create table if not exists public.workshops (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Client Engine workshop',
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  zoom_url text,
  vip_zoom_url text,
  calendar_url text,
  replay_url text,
  replay_ends_at timestamptz,
  offer_deadline timestamptz,
  vip_url text,
  coaching_url text,
  strategy_call_url text,
  script_kit_url text,
  ebook_url text,
  guarantee_count integer not null default 20 check (guarantee_count > 0),
  client_result text,
  -- Staff flip this once attendance is marked; the after-workshop emails (8 to 13) wait for it.
  attendance_final boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workshop_contacts (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops(id) on delete cascade,
  email text not null,
  first_name text not null default '',
  phone text,
  registered_at timestamptz not null default now(),
  vip boolean not null default false,
  vip_at timestamptz,
  attended boolean not null default false,
  coaching boolean not null default false,
  nurture boolean not null default false,
  unsubscribed_at timestamptz,
  unique (workshop_id, email)
);
create index if not exists workshop_contacts_workshop_idx on public.workshop_contacts (workshop_id);

create table if not exists public.workshop_sends (
  contact_id uuid not null references public.workshop_contacts(id) on delete cascade,
  email_no smallint not null check (email_no between 1 and 13),
  sent_at timestamptz not null default now(),
  primary key (contact_id, email_no)
);

-- Only the service role (the site's server code) touches these.
alter table public.workshops enable row level security;
alter table public.workshop_contacts enable row level security;
alter table public.workshop_sends enable row level security;
revoke all on public.workshops, public.workshop_contacts, public.workshop_sends from anon, authenticated;
