-- Run straight after the code that uses ce_links is live.

-- Catches up anyone who started or continued a scorecard on the old code after 0021 ran.
insert into public.ce_contacts (email, first_name, created_at)
  select distinct on (email) email, name, received from public.ce_requests where email is not null order by email, received desc
  on conflict (email) do nothing;
update public.ce_attempts a set first_name = r.name from public.ce_requests r where r.id = a.id and a.first_name is null;
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'ce_attempts' and column_name = 'token') then
    insert into public.ce_links (hash, attempt, purpose, expires_at)
      select encode(sha256(token::text::bytea), 'hex'), id, 'resume', to_timestamp(created / 1000.0) + interval '30 days' from public.ce_attempts where token is not null
      union all
      select encode(sha256(stop::text::bytea), 'hex'), id, 'stop', to_timestamp(created / 1000.0) + interval '1 year' from public.ce_attempts where stop is not null
      on conflict (hash) do nothing;
  end if;
end $$;
insert into public.ce_answers (attempt, question, value, answered_at)
  select a.id, x.n - 1, x.v::smallint, to_timestamp(a.updated / 1000.0) from public.ce_attempts a, jsonb_array_elements_text(a.answers::jsonb) with ordinality x (v, n)
  on conflict (attempt, question) do update set value = excluded.value where ce_answers.value <> excluded.value;

-- Removes the plain resume and stop tokens (only their hashes are kept) and the columns of the old Brevo-scheduled
-- reminders.
alter table public.ce_attempts drop column if exists token, drop column if exists stop, drop column if exists batches;
drop function if exists public.ce_register(uuid, uuid, uuid, text, bigint, boolean, jsonb, boolean);
