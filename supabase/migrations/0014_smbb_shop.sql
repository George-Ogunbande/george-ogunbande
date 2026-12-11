-- Small Money Big Brand in the site's own shop (pricing PDF, December 2026):
--   paperback $24.99, signed paperback $29.99, e-book (PDF) $12.99, all CAD;
--   free pickup or drop-off in Edmonton, $12 delivery anywhere else in Canada.

-- A signed paperback is a third edition of a book. It shares the printed stock.
alter table public.books
  add column if not exists signed_enabled boolean not null default false,
  add column if not exists signed_price_minor integer not null default 0 check (signed_price_minor >= 0);

alter table public.payments drop constraint if exists payments_book_format_check;
alter table public.payments add constraint payments_book_format_check check (book_format in ('digital', 'print', 'signed'));

-- How a printed order reaches the buyer: shipped to their address, or picked up / dropped off in Edmonton (free).
alter table public.orders
  add column if not exists delivery_method text check (delivery_method in ('ship', 'pickup'));

-- Delivery anywhere in Canada.
insert into public.shipping_rates (country, fee_minor, currency)
select 'Canada', 1200, 'CAD'
where not exists (select 1 from public.shipping_rates where country = 'Canada');

-- The book itself, with the listing copy from the pricing PDF. The e-book file was uploaded to R2 (books/...).
insert into public.books (
  slug, title, subtitle, author, description, cover_url, status, featured, currency,
  digital_enabled, digital_price_minor, file_key, file_name, file_size,
  print_enabled, print_price_minor, signed_enabled, signed_price_minor, stock,
  pages, isbn, language, publisher, sort
)
select
  'small-money-big-brand',
  'Small Money Big Brand',
  'From Scrappy Beginnings to a Brand That Outlives You',
  'George Ogunbande',
  'Build a powerful brand, win loyal customers and create lasting impact, even on a tight budget. Six chapters, six practical frameworks (Think. Solve. Act., DIG, W.I.R.E., F.L.O.O.R., S.H.O.W. and K.E.E.P.) that take you from the first idea to a team and a brand that last.' || E'\n\n' || 'Second edition · 141 pages · Paperback, signed paperback or e-book',
  '/author/cover-smbb.jpg',
  'published',
  true,
  'CAD',
  true, 1299, 'books/mxj0xz2xsmbb-small-money-big-brand-2nd-edition.pdf', 'Small Money Big Brand (2nd Edition).pdf', 1278154,
  true, 2499, true, 2999, null,
  141, '9798172673269', 'English', 'Independently published', 1
where not exists (select 1 from public.books where slug = 'small-money-big-brand');
