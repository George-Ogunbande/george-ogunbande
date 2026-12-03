-- Customers list for Admin > Customers: each account with what it has bought, filtered by segment, searchable, and
-- paged with a cursor (spent, then id) so deep pages stay fast. Totals are added up here, not in the app.
-- Run after 0004 (it counts consulting requests from public.bookings).

create index if not exists payments_user_success_idx on public.payments (user_id) where status = 'success';

create or replace function public.admin_list_customers(
  p_search text default null,
  p_segment text default null,            -- 'buyers', 'subscribers' (never bought), 'team', or null for everyone
  p_deleted boolean default false,
  p_limit integer default 25,
  p_after_spent bigint default null,      -- cursor: the last row of the previous page
  p_after_id uuid default null
)
returns table (
  id uuid, email text, full_name text, avatar_url text, roles public.app_role[], status public.account_status,
  created_at timestamptz, last_sign_in_at timestamptz, email_confirmed boolean,
  spent_minor bigint, orders integer, books integer, courses integer, calls integer, last_purchase timestamptz,
  total_count bigint
)
language sql stable security definer set search_path to ''
as $$
  with paid as (
    select p.user_id,
      sum(p.amount_minor)::bigint as spent,
      count(distinct p.order_id)::integer as orders,
      coalesce(sum(p.quantity) filter (where p.book_id is not null), 0)::integer as books,
      (count(*) filter (where p.course_id is not null))::integer as courses,
      max(p.paid_at) as last_purchase
    from public.payments p
    where p.status = 'success' and p.user_id is not null
    group by p.user_id
  ),
  asked as (
    select lower(b.email) as email, count(*)::integer as calls from public.bookings b group by lower(b.email)
  ),
  base as (
    select p.id, u.email::text as email, p.full_name, p.avatar_url, p.status, p.created_at, u.last_sign_in_at,
      u.email_confirmed_at is not null as email_confirmed,
      coalesce((select array_agg(r.role order by r.role) from public.user_roles r where r.user_id = p.id), '{}') as roles,
      coalesce(pd.spent, 0) as spent, coalesce(pd.orders, 0) as orders, coalesce(pd.books, 0) as books,
      coalesce(pd.courses, 0) as courses, coalesce(a.calls, 0) as calls, pd.last_purchase
    from public.profiles p
    join auth.users u on u.id = p.id
    left join paid pd on pd.user_id = p.id
    left join asked a on a.email = lower(u.email::text)
    where (p_deleted and p.deleted_at is not null or not p_deleted and p.deleted_at is null)
      and (
        p_search is null or p_search = ''
        -- % and _ typed in the search box are matched as themselves, not as wildcards.
        or u.email ilike '%' || replace(replace(replace(p_search, '\', '\\'), '%', '\%'), '_', '\_') || '%'
        or p.full_name ilike '%' || replace(replace(replace(p_search, '\', '\\'), '%', '\%'), '_', '\_') || '%'
      )
  ),
  filtered as (
    select b.*, count(*) over () as total_count
    from base b
    where case p_segment
      when 'buyers' then b.orders > 0
      when 'team' then b.roles && array['super_admin', 'editor', 'accountant', 'tutor']::public.app_role[]
      when 'subscribers' then b.orders = 0 and not (b.roles && array['super_admin', 'editor', 'accountant', 'tutor']::public.app_role[])
      else true
    end
  )
  select f.id, f.email, f.full_name, f.avatar_url, f.roles, f.status, f.created_at, f.last_sign_in_at, f.email_confirmed,
    f.spent, f.orders, f.books, f.courses, f.calls, f.last_purchase, f.total_count
  from filtered f
  where p_after_id is null or f.spent < p_after_spent or (f.spent = p_after_spent and f.id > p_after_id)
  order by f.spent desc, f.id asc
  limit least(greatest(p_limit, 1), 101);
$$;

revoke all on function public.admin_list_customers(text, text, boolean, integer, bigint, uuid) from public;
grant execute on function public.admin_list_customers(text, text, boolean, integer, bigint, uuid) to service_role;
