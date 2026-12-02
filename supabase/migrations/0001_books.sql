-- Book store: books sold as a digital download, a printed copy, or both. Run after schema.sql.
-- Books go through the same cart, orders and Paystack payment as courses. Each bought book is a row in payments
-- (book_id + book_format); a printed copy also puts a delivery address and a delivery fee on the order.
-- Every table here is server-only (read and written with the service role), like coupons.

create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  author text,
  description text,
  cover_url text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured boolean not null default false,
  currency text not null default 'NGN',
  -- Digital edition: a PDF or EPUB kept in R2 under books/. Buyers get a short-lived download link.
  digital_enabled boolean not null default false,
  digital_price_minor integer not null default 0 check (digital_price_minor >= 0),
  file_key text,
  file_name text,
  file_size bigint,
  -- Printed edition. stock null means it isn't counted.
  print_enabled boolean not null default false,
  print_price_minor integer not null default 0 check (print_price_minor >= 0),
  stock integer check (stock is null or stock >= 0),
  pages integer check (pages is null or pages > 0),
  isbn text,
  language text,
  publisher text,
  published_on date,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index books_status_idx on public.books (status, sort, created_at desc);
create trigger books_updated_at before update on public.books for each row execute function public.set_updated_at();

-- Delivery fee per order, by country. The row with country '*' covers everywhere not listed; without it, printed
-- books can only be sent to the listed countries.
create table public.shipping_rates (
  id uuid primary key default gen_random_uuid(),
  country text not null unique,
  fee_minor integer not null default 0 check (fee_minor >= 0),
  currency text not null default 'NGN',
  created_at timestamptz not null default now()
);

insert into public.shipping_rates (country, fee_minor) values ('Nigeria', 300000);

alter table public.payments
  add column book_id uuid references public.books (id) on delete set null,
  add column book_format text check (book_format in ('digital', 'print')),
  add column quantity integer not null default 1 check (quantity > 0);

create index payments_book_idx on public.payments (book_id) where book_id is not null;
create index payments_user_book_idx on public.payments (user_id, book_id) where book_id is not null;

alter table public.orders
  add column shipping_minor integer not null default 0 check (shipping_minor >= 0),
  add column shipping_address text,
  add column shipping_city text,
  add column shipping_postcode text,
  -- 'none' for orders with nothing to deliver.
  add column fulfillment text not null default 'none' check (fulfillment in ('none', 'unfulfilled', 'shipped', 'delivered')),
  add column tracking text,
  add column shipped_at timestamptz;

create index orders_fulfillment_idx on public.orders (fulfillment, paid_at desc) where fulfillment <> 'none';

-- Takes printed copies out of stock once an order is paid. Books whose stock isn't counted are left alone.
create function public.take_book_stock(p_book uuid, p_qty integer) returns void
  language sql
  set search_path = public
as $$
  update public.books set stock = greatest(stock - p_qty, 0) where id = p_book and stock is not null;
$$;

alter table public.books enable row level security;
alter table public.shipping_rates enable row level security;

revoke all on table public.books, public.shipping_rates from anon, authenticated, service_role;
grant all on table public.books, public.shipping_rates to service_role;
revoke all on function public.take_book_stock(uuid, integer) from public, anon, authenticated;
grant execute on function public.take_book_stock(uuid, integer) to service_role;
