-- George's business is in Canada and takes card payments through Stripe in Canadian dollars. The template defaulted
-- every money column to naira (NGN); this switches the defaults to CAD and moves existing rows over.

alter table public.courses alter column currency set default 'CAD';
alter table public.books alter column currency set default 'CAD';
alter table public.shipping_rates alter column currency set default 'CAD';
alter table public.session_types alter column currency set default 'CAD';
alter table public.appointments alter column currency set default 'CAD';
alter table public.orders alter column currency set default 'CAD';
alter table public.payments alter column currency set default 'CAD';
alter table public.coupons alter column currency set default 'CAD';

update public.courses set currency = 'CAD' where currency = 'NGN';
update public.books set currency = 'CAD' where currency = 'NGN';
update public.session_types set currency = 'CAD' where currency = 'NGN';
update public.coupons set currency = 'CAD' where currency = 'NGN';

-- The only delivery rate was a template test ("Nigeria", 3,000 naira). George sets real Canadian delivery fees in
-- Admin > Books > Delivery fees.
delete from public.shipping_rates where currency = 'NGN';
