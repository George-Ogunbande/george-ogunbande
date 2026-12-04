-- Paid consulting sessions.
--
-- A paid booking first holds its time as 'pending_payment' for a short while, then becomes 'confirmed' once Paystack
-- confirms the charge. A hold that runs out becomes 'expired' and frees the time. Both confirmed and pending bookings
-- block the same time, so two people can never pay for one slot.

alter table public.appointments
  add column payment_reference text unique,
  add column amount_minor bigint not null default 0 check (amount_minor >= 0),
  add column currency text not null default 'NGN',
  add column paid_at timestamptz,
  add column hold_until timestamptz,
  add column refunded_at timestamptz;

alter table public.appointments drop constraint appointments_status_check;
alter table public.appointments add constraint appointments_status_check
  check (status in ('pending_payment', 'confirmed', 'cancelled', 'completed', 'no_show', 'expired'));

alter table public.appointments drop constraint appointments_no_overlap;
alter table public.appointments add constraint appointments_no_overlap
  exclude using gist (tstzrange(starts_at, ends_at) with &&) where (status in ('confirmed', 'pending_payment'));

create index appointments_holds_idx on public.appointments (hold_until) where status = 'pending_payment';
