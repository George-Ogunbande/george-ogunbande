-- Security fixes found in an audit of the live database permissions.
--
-- 1. admin_list_customers (0006) could be called by anyone, signed in or not, because Supabase grants new functions
--    to anon and authenticated by default and "revoke from public" does not remove those. Only the service role
--    (the admin panel) may call it.
revoke all on function public.admin_list_customers(text, text, boolean, integer, bigint, uuid) from public, anon, authenticated;
grant execute on function public.admin_list_customers(text, text, boolean, integer, bigint, uuid) to service_role;

-- 2. user_roles decides who is staff. Row security already refuses writes from the browser, but the table was also
--    granted write access to anon and authenticated. Roles are only ever written by the admin panel (service role),
--    so those grants go, and a mistaken policy later can't open it up.
revoke insert, update, delete, truncate, references, trigger on table public.user_roles from anon, authenticated;
revoke select on table public.user_roles from anon;
