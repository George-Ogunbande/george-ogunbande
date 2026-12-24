-- Brevo as the only email provider (Developer Handoff, 24 Dec 2026).
-- Adds: funnel contacts, consent records, one saved row per answer, hashed private links, bookings, verified
-- payments, and an outbox that every Brevo action goes through. Turns off the old scorecard reminder job.
-- Only adds to the live tables, so the version of the site that is running keeps working until the new one is deployed.
-- Nothing is sent by this migration: delivery stays off until EMAIL_DELIVERY=on is set on the server.

-- ---- Attempts: links live in ce_links as hashes. 0022 clears the old plain tokens after the new code is live.
alter table public.ce_attempts alter column token drop not null;
alter table public.ce_attempts alter column stop drop not null;
alter table public.ce_attempts add column if not exists first_name text;
-- Set by the browser for each filled-in form, so sending it twice saves one attempt.
alter table public.ce_attempts add column if not exists request_key uuid unique;
alter table public.ce_attempts add column if not exists score smallint;
alter table public.ce_attempts add column if not exists priority text;
alter table public.ce_requests add column if not exists request_key uuid unique;

create table if not exists public.ce_contacts (
  email text primary key,
  first_name text,
  -- First time this contact was shared with Brevo. Null means Brevo has never been given the address by this site.
  synced_at timestamptz,
  -- Unsubscribed, bounced or marked as spam, as reported by Brevo.
  blocked_at timestamptz,
  blocked_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ce_links (
  hash text primary key,
  attempt uuid not null references public.ce_attempts (id) on delete cascade,
  purpose text not null check (purpose in ('resume', 'stop')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists ce_links_attempt on public.ce_links (attempt);

create table if not exists public.ce_answers (
  attempt uuid not null references public.ce_attempts (id) on delete cascade,
  question smallint not null check (question between 0 and 11),
  value smallint not null check (value between 0 and 2),
  answered_at timestamptz not null default now(),
  primary key (attempt, question)
);

create table if not exists public.ce_consents (
  id bigint generated always as identity primary key,
  email text not null references public.ce_contacts (email) on update cascade on delete cascade,
  scope text not null check (scope in ('newsletter', 'tips', 'scorecard_reminders', 'scorecard_followup', 'breakthrough_followup', 'smbb_chapter', 'smbb_reader')),
  source text not null,
  wording_version text not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_source text
);
create unique index if not exists ce_consents_active on public.ce_consents (email, scope) where revoked_at is null;

create table if not exists public.ce_bookings (
  id text primary key,
  application uuid not null references public.ce_requests (id),
  email text not null,
  starts_at timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled', 'attended', 'no_show')),
  revision int not null default 1,
  provider text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ce_bookings_email on public.ce_bookings (email);

-- Every booking event that changed something, so a repeated callback does nothing.
create table if not exists public.ce_booking_events (
  id text primary key,
  booking text not null,
  type text not null,
  revision int not null,
  received_at timestamptz not null default now()
);

create table if not exists public.ce_payments (
  id text primary key,
  application uuid not null references public.ce_requests (id),
  email text not null,
  amount_minor int not null check (amount_minor > 0),
  currency text not null,
  verified_at timestamptz not null default now(),
  verified_by uuid
);

create table if not exists public.brevo_outbox (
  seq bigint generated always as identity primary key,
  id uuid not null unique default gen_random_uuid(),
  -- event, event id, action and list. The same event can never queue the same action twice.
  key text not null unique,
  -- Rows for one contact go out one at a time, oldest first. Alerts to George use the application id.
  contact text not null,
  event text not null,
  event_id text not null,
  action text not null check (action in ('sync', 'add', 'remove', 'alert', 'resume_link')),
  list int,
  payload jsonb not null default '{}',
  requires text,
  due_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'suppressed', 'review')),
  tries int not null default 0,
  retry_at timestamptz,
  -- The last send may or may not have arrived: check with Brevo before sending again.
  unsure boolean not null default false,
  locked_at timestamptz,
  note text,
  provider_id text,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists brevo_outbox_open on public.brevo_outbox (contact, seq) where status in ('pending', 'sending');
create index if not exists brevo_outbox_due on public.brevo_outbox (due_at) where status = 'pending';
create index if not exists brevo_outbox_recent on public.brevo_outbox (created_at desc);

do $$
declare t text;
begin
  foreach t in array array['ce_contacts', 'ce_links', 'ce_answers', 'ce_consents', 'ce_bookings', 'ce_booking_events', 'ce_payments', 'brevo_outbox'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- ---- Delivery tracking from Brevo's webhook.
alter table public.email_log add column if not exists delivery text;
alter table public.email_log add column if not exists delivery_at timestamptz;
alter table public.email_log add column if not exists opened_at timestamptz;
alter table public.email_log add column if not exists clicked_at timestamptz;
create index if not exists email_log_provider_idx on public.email_log (provider_id) where provider_id is not null;

-- ---- Existing attempts: keep their links, answers and contacts working under the new code.
insert into public.ce_contacts (email, first_name, created_at)
  select distinct on (email) email, name, received from public.ce_requests where email is not null order by email, received desc
  on conflict (email) do nothing;
update public.ce_attempts a set first_name = r.name from public.ce_requests r where r.id = a.id and a.first_name is null;
insert into public.ce_links (hash, attempt, purpose, expires_at)
  select encode(sha256(token::text::bytea), 'hex'), id, 'resume', to_timestamp(created / 1000.0) + interval '30 days' from public.ce_attempts where token is not null
  union all
  select encode(sha256(stop::text::bytea), 'hex'), id, 'stop', to_timestamp(created / 1000.0) + interval '1 year' from public.ce_attempts where stop is not null
  on conflict (hash) do nothing;
insert into public.ce_answers (attempt, question, value, answered_at)
  select a.id, x.n - 1, x.v::smallint, to_timestamp(a.updated / 1000.0) from public.ce_attempts a, jsonb_array_elements_text(a.answers::jsonb) with ordinality x (v, n)
  on conflict do nothing;

-- ---- Queues outbox rows inside the caller's transaction. `p_ref` fills in rows whose event id is the new consent record.
create or replace function public.brevo_enqueue(p_contact text, p_rows jsonb, p_ref text default null)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb; v_event_id text; v_contact text; n int := 0; c int;
begin
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]')) loop
    v_event_id := coalesce(r->>'event_id', p_ref);
    if v_event_id is null then continue; end if;
    v_contact := case when r->>'action' = 'alert' then 'alert:' || v_event_id else p_contact end;
    if r->>'action' = 'remove' then
      -- Anything still waiting to join this list is out of date now.
      update brevo_outbox set status = 'suppressed', note = 'Replaced by ' || (r->>'event'), done_at = now()
        where contact = v_contact and list = (r->>'list')::int and action = 'add' and status = 'pending';
      -- Brevo has never had this contact and nothing is on its way there, so there is nothing to remove.
      if not exists (select 1 from ce_contacts where email = v_contact and synced_at is not null)
        and not exists (select 1 from brevo_outbox where contact = v_contact and status in ('pending', 'sending') and action in ('add', 'sync')) then
        continue;
      end if;
    end if;
    insert into brevo_outbox (key, contact, event, event_id, action, list, payload, requires, due_at)
    values (
      concat_ws(':', r->>'event', v_event_id, r->>'action', r->>'list'), v_contact, r->>'event', v_event_id, r->>'action', (r->>'list')::int,
      coalesce(r->'payload', '{}'), r->>'requires', coalesce((r->>'due_at')::timestamptz, now())
    ) on conflict (key) do nothing;
    get diagnostics c = row_count;
    n := n + c;
  end loop;
  return n;
end $$;

-- ---- One transaction for every form: contact, attempt or application, link, consent records and queued Brevo work.
-- p: { email, first_name, request_key, now, attempt: {...}, request: {...}, link: {hash, purpose, expires_at},
--      consents: [{scope, source, version, outbox: [...]}], revoke: {scopes: [...], source}, block: reason, outbox: [...] }
create or replace function public.ce_commit(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p->>'email'));
  v_key uuid := (p->>'request_key')::uuid;
  v_now bigint := coalesce((p->>'now')::bigint, (extract(epoch from now()) * 1000)::bigint);
  a jsonb := p->'attempt';
  q jsonb := p->'request';
  c jsonb;
  v_id uuid;
  v_status text;
  v_consent bigint;
begin
  if v_email is null or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then raise exception 'invalid email'; end if;
  perform pg_advisory_xact_lock(hashtext('ce:' || v_email));

  -- A retry of a form that was already saved: hand back the first result and only add the new private link.
  if v_key is not null then
    if a is not null then
      select id into v_id from ce_attempts where request_key = v_key and email = v_email;
    elsif q is not null then
      select id, status into v_id, v_status from ce_requests where request_key = v_key and email = v_email;
    end if;
    if v_id is not null then
      if a is not null and p ? 'link' then
        insert into ce_links (hash, attempt, purpose, expires_at) values (p->'link'->>'hash', v_id, p->'link'->>'purpose', (p->'link'->>'expires_at')::timestamptz);
      end if;
      return jsonb_build_object('id', v_id, 'status', v_status, 'repeat', true);
    end if;
  end if;

  if a is not null and (select count(*) from ce_attempts where email = v_email and created > v_now - 3600000) >= 5 then
    return jsonb_build_object('error', 'rate');
  end if;

  insert into ce_contacts (email, first_name) values (v_email, nullif(trim(p->>'first_name'), ''))
    on conflict (email) do update set first_name = coalesce(excluded.first_name, ce_contacts.first_name), updated_at = now();

  if q is not null then
    insert into ce_requests (id, kind, name, email, source, details, status, request_key)
    values ((q->>'id')::uuid, q->>'kind', q->>'name', v_email, q->>'source', coalesce(q->'details', '{}'), coalesce(q->>'status', 'new'), case when a is null then v_key end);
    v_id := (q->>'id')::uuid;
    v_status := coalesce(q->>'status', 'new');
  end if;
  if a is not null then
    -- A newer attempt replaces older unfinished ones, so reminders never double up.
    update ce_attempts set stopped = v_now where email = v_email and finished is null and stopped is null;
    insert into ce_attempts (id, email, first_name, created, updated, remind, enabled, request_key)
    values ((a->>'id')::uuid, v_email, nullif(trim(p->>'first_name'), ''), v_now, v_now, coalesce((a->>'remind')::boolean, false), coalesce((a->>'enabled')::boolean, false), v_key);
    v_id := (a->>'id')::uuid;
  end if;
  if p ? 'link' then
    insert into ce_links (hash, attempt, purpose, expires_at)
    values (p->'link'->>'hash', coalesce((p->'link'->>'attempt')::uuid, v_id), p->'link'->>'purpose', (p->'link'->>'expires_at')::timestamptz);
  end if;

  if p ? 'revoke' then
    update ce_consents set revoked_at = now(), revoked_source = p->'revoke'->>'source'
      where email = v_email and revoked_at is null and scope in (select jsonb_array_elements_text(p->'revoke'->'scopes'));
    if p->'revoke'->'scopes' ? 'scorecard_reminders' then
      update ce_attempts set stopped = v_now where email = v_email and finished is null and stopped is null;
    end if;
    if p->'revoke'->'scopes' ? 'newsletter' then
      update subscribers set wants_updates = false, updated_at = now() where lower(email) = v_email and wants_updates;
    end if;
  end if;
  if p->>'block' is not null then
    update ce_contacts set blocked_at = coalesce(blocked_at, now()), blocked_reason = coalesce(blocked_reason, p->>'block'), updated_at = now() where email = v_email;
  end if;

  for c in select * from jsonb_array_elements(coalesce(p->'consents', '[]')) loop
    v_consent := null;
    insert into ce_consents (email, scope, source, wording_version) values (v_email, c->>'scope', c->>'source', c->>'version')
      on conflict (email, scope) where revoked_at is null do nothing returning id into v_consent;
    -- Agreeing again while the permission is still active queues nothing new.
    if v_consent is not null then
      -- Opting in again lifts an earlier unsubscribe here. Brevo's own block is still checked before anything is sent.
      update ce_contacts set blocked_at = null, blocked_reason = null where email = v_email and blocked_reason like 'Unsubscribed%';
      perform brevo_enqueue(v_email, c->'outbox', v_consent::text);
    end if;
  end loop;
  perform brevo_enqueue(v_email, p->'outbox');
  return jsonb_build_object('id', v_id, 'status', v_status, 'repeat', false);
end $$;

-- ---- Saves one answer. On the last one it also finishes the attempt, saves the result and queues the Brevo work, all
-- together and only once. `p_expected` is what the server scored; if the saved answers differ, nothing is finished.
create or replace function public.ce_answer(p_attempt uuid, p_question int, p_value int, p_now bigint, p_finish jsonb default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare a ce_attempts; v_answers jsonb; n int;
begin
  select * into a from ce_attempts where id = p_attempt for update;
  if not found then return jsonb_build_object('error', 'missing'); end if;
  if a.finished is not null then return jsonb_build_object('answers', a.answers::jsonb, 'finished', true, 'repeat', true); end if;
  select count(*) into n from ce_answers where attempt = p_attempt;
  if p_question > n then return jsonb_build_object('error', 'order', 'answers', a.answers::jsonb); end if;

  select jsonb_agg(x.value order by x.question), count(*) into v_answers, n from (
    select question, value from ce_answers where attempt = p_attempt and question <> p_question
    union all select p_question, p_value
  ) x;
  -- Nothing is written if the score was worked out from different answers. The server reads them again and retries.
  if n = 12 and (p_finish is null or p_finish->'expected' is distinct from v_answers) then
    return jsonb_build_object('error', 'changed', 'answers', a.answers::jsonb);
  end if;
  insert into ce_answers (attempt, question, value) values (p_attempt, p_question, p_value)
    on conflict (attempt, question) do update set value = excluded.value, answered_at = now();
  update ce_attempts set
    recovered = recovered or p_now - updated >= 3600000,
    answers = v_answers::text,
    updated = p_now,
    finished = case when n = 12 then p_now end,
    score = case when n = 12 then (p_finish->>'score')::smallint end,
    priority = case when n = 12 then p_finish->>'priority' end
  where id = p_attempt;
  if n = 12 then
    update ce_requests set details = details || jsonb_build_object('scores', p_finish->'areas') where id = p_attempt;
    perform brevo_enqueue(a.email, p_finish->'outbox');
  end if;
  return jsonb_build_object('answers', v_answers, 'finished', n = 12);
end $$;

-- ---- Booking events from the site, staff or the booking provider's callback. Repeats and out-of-date revisions change
-- nothing. p: { event_id, type, booking, revision, application, email, starts_at, provider, slot, outbox: [...] }
create or replace function public.ce_booking(p jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  b ce_bookings;
  v_type text := p->>'type';
  v_rev int := (p->>'revision')::int;
  v_out text;
begin
  perform pg_advisory_xact_lock(hashtext('ce_booking:' || (p->>'booking')));
  if exists (select 1 from ce_booking_events where id = p->>'event_id') then return 'repeat'; end if;
  select * into b from ce_bookings where id = p->>'booking' for update;

  if v_type = 'confirmed' then
    if b.id is not null then v_out := 'stale';
    else
      if p ? 'slot' then
        update ce_slots set lead = (p->>'application')::uuid where time = (p->>'slot')::bigint and lead is null;
        if not found then return 'taken'; end if;
      end if;
      insert into ce_bookings (id, application, email, starts_at, revision, provider)
      values (p->>'booking', (p->>'application')::uuid, lower(p->>'email'), (p->>'starts_at')::timestamptz, v_rev, p->>'provider');
      update ce_requests set status = 'booked' where id = (p->>'application')::uuid;
      v_out := 'applied';
    end if;
  elsif b.id is null then return 'unknown';
  elsif v_type = 'rescheduled' then
    if v_rev <= b.revision or b.status in ('attended', 'no_show') then v_out := 'stale';
    else
      update ce_bookings set starts_at = (p->>'starts_at')::timestamptz, revision = v_rev, status = 'confirmed', updated_at = now() where id = b.id;
      update ce_requests set status = 'booked' where id = b.application;
      v_out := 'applied';
    end if;
  elsif v_type = 'cancelled' then
    if v_rev < b.revision or b.status <> 'confirmed' then v_out := 'stale';
    else
      update ce_bookings set status = 'cancelled', revision = v_rev, updated_at = now() where id = b.id;
      update ce_requests set status = 'cancelled' where id = b.application;
      update ce_slots set lead = null where lead = b.application;
      v_out := 'applied';
    end if;
  elsif v_type in ('attended', 'no_show') then
    if v_rev < b.revision or b.status <> 'confirmed' or b.starts_at > now() then v_out := 'stale';
    else
      update ce_bookings set status = v_type, updated_at = now() where id = b.id;
      update ce_requests set status = v_type where id = b.application;
      v_out := 'applied';
    end if;
  else return 'unknown';
  end if;

  if v_out = 'applied' then
    insert into ce_booking_events (id, booking, type, revision) values (p->>'event_id', p->>'booking', v_type, v_rev);
    -- Timed emails for an older time or a finished booking are out of date.
    update brevo_outbox set status = 'suppressed', note = 'Session ' || v_type, done_at = now()
      where contact = lower(p->>'email') and event = 'booking.session' and status = 'pending' and payload->>'booking' = p->>'booking';
    perform brevo_enqueue(lower(p->>'email'), p->'outbox');
  end if;
  return v_out;
end $$;

-- ---- Takes the next due row for each contact, at most one at a time per contact. A row left in "sending" for five
-- minutes (the server stopped half way) is picked up again.
create or replace function public.brevo_claim(p_limit int)
returns setof public.brevo_outbox
language plpgsql
security definer
set search_path = public
as $$
begin
  update brevo_outbox set status = 'pending', unsure = action in ('alert', 'resume_link'), retry_at = null where status = 'sending' and locked_at < now() - interval '5 minutes';
  return query
  update brevo_outbox o set status = 'sending', locked_at = now(), tries = o.tries + 1
  where o.seq in (
    select x.seq from brevo_outbox x
    where x.status = 'pending' and x.due_at <= now() and (x.retry_at is null or x.retry_at <= now())
      and not exists (
        select 1 from brevo_outbox e
        where e.contact = x.contact and e.seq < x.seq and (e.status = 'sending' or (e.status = 'pending' and e.due_at <= now()))
      )
      and not exists (select 1 from brevo_outbox e where e.contact = x.contact and e.status = 'sending')
    order by x.seq
    limit p_limit
    for update skip locked
  ) and o.status = 'pending'
  returning o.*;
end $$;

revoke all on function public.brevo_enqueue(text, jsonb, text) from public, anon, authenticated;
revoke all on function public.ce_commit(jsonb) from public, anon, authenticated;
revoke all on function public.ce_answer(uuid, int, int, bigint, jsonb) from public, anon, authenticated;
revoke all on function public.ce_booking(jsonb) from public, anon, authenticated;
revoke all on function public.brevo_claim(int) from public, anon, authenticated;
grant execute on function public.brevo_enqueue(text, jsonb, text), public.ce_commit(jsonb), public.ce_answer(uuid, int, int, bigint, jsonb), public.ce_booking(jsonb), public.brevo_claim(int) to service_role;

-- ---- The old 1, 24 and 72 hour reminder job stops here. Brevo's Scorecard recovery workflow replaces it.
do $$ begin perform cron.unschedule('scorecard-reminders'); exception when others then null; end $$;

-- ---- Sends queued Brevo work every 5 minutes. The route does nothing while delivery is off.
select cron.schedule(
  'brevo-outbox',
  '*/5 * * * *',
  $$
  select net.http_get(
    url := 'https://georgeogunbande.com/api/cron/brevo-outbox',
    headers := jsonb_build_object('Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    timeout_milliseconds := 30000
  );
  $$
);
select cron.schedule('ce-links-retention', '55 2 * * *', $$delete from public.ce_links where expires_at < now() - interval '30 days'$$);
