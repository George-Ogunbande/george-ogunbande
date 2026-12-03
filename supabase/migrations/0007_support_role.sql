-- A Support role for someone who answers customers: they can open the chat inbox and the consulting requests, and
-- nothing else (no money, no settings, no team). Run before deploying the code that offers the role.
alter type public.app_role add value if not exists 'support' after 'tutor';
