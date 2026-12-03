-- Player development: notes and goals staff write for each player through the year, by area
-- (hitting, pitching, fielding). Families read their own players'; only staff write.
create table if not exists public.development_notes (
  id          uuid primary key default gen_random_uuid(),
  player_id   uuid not null references public.player_profiles(id) on delete cascade,
  area        text not null check (area in ('hitting', 'pitching', 'fielding')),
  kind        text not null check (kind in ('note', 'goal')),
  body        text not null check (length(body) between 1 and 4000),
  status      text not null default 'active' check (status in ('active', 'achieved')),  -- goals only
  author_name text,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  achieved_at timestamptz
);
create index if not exists development_notes_player_idx on public.development_notes (player_id, area, created_at desc);
alter table public.development_notes enable row level security;

drop policy if exists "Staff manage development notes" on public.development_notes;
create policy "Staff manage development notes" on public.development_notes
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "Families read their development notes" on public.development_notes;
create policy "Families read their development notes" on public.development_notes
  for select to authenticated using (exists (select 1 from public.player_profiles p
    where p.id = development_notes.player_id and p.user_id in (auth.uid(), public.family_id())));
