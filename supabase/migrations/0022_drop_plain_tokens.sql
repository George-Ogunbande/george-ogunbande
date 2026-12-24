-- Run after the code that uses ce_links is live. Removes the plain resume and stop tokens (only their hashes are kept)
-- and the columns of the old Brevo-scheduled reminders.
alter table public.ce_attempts drop column if exists token, drop column if exists stop, drop column if exists batches;
drop function if exists public.ce_register(uuid, uuid, uuid, text, bigint, boolean, jsonb, boolean);
