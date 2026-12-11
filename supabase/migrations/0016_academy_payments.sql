-- Course purchases (Pro, All-Access, program) also go into payments, so Finance, the dashboard and each user's
-- page count them with books and consulting. academy_access still decides what a learner can open.
alter table public.payments
  add column if not exists academy_plan text check (academy_plan in ('pro', 'all_access', 'program')),
  add column if not exists academy_course text references public.academy_courses (slug) on update cascade on delete set null,
  add column if not exists item_label text;
create index if not exists payments_academy_idx on public.payments (academy_plan) where academy_plan is not null;
