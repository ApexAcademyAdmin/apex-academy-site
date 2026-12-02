-- Weekly family reminders: one row per family per week, so a week never sends twice.
create table if not exists public.reminder_log (
  family_id  uuid not null references auth.users(id) on delete cascade,
  week       date not null,
  emails     text[] not null default '{}',
  sent_at    timestamptz not null default now(),
  primary key (family_id, week)
);
alter table public.reminder_log enable row level security;
drop policy if exists "Staff read reminder log" on public.reminder_log;
create policy "Staff read reminder log" on public.reminder_log for select to authenticated using (public.is_staff());
