-- Calendar update emails: one row per calendar entry that families have been told about, so nothing is announced twice.
create table if not exists public.schedule_notices (
  key         text primary key,
  summary     text not null,
  emails      integer not null default 0,
  notified_at timestamptz not null default now()
);
alter table public.schedule_notices enable row level security;
drop policy if exists "Staff read schedule notices" on public.schedule_notices;
create policy "Staff read schedule notices" on public.schedule_notices for select to authenticated using (public.is_staff());
