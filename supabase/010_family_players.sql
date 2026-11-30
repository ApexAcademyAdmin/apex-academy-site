-- ════════════════════════════════════════════════════════════════
-- Families with more than one player: one account, many player profiles.
-- Safe to re-run.
-- ════════════════════════════════════════════════════════════════

-- An account may hold several player profiles (siblings).
alter table public.player_profiles drop constraint if exists player_profiles_user_id_key;

-- Families can remove a player they added by mistake.
drop policy if exists "Players can delete their own profile" on public.player_profiles;
create policy "Players can delete their own profile" on public.player_profiles for delete to authenticated using (auth.uid() = user_id);

-- Tie registrations and tuition to the specific player.
alter table public.tryout_registrations add column if not exists player_profile_id uuid references public.player_profiles(id) on delete set null;
alter table public.tuition_accounts add column if not exists player_profile_id uuid references public.player_profiles(id) on delete set null;
create index if not exists tryout_registrations_player_idx on public.tryout_registrations (player_profile_id);
create index if not exists tuition_accounts_player_idx on public.tuition_accounts (player_profile_id);

-- Backfill links by matching names within the same account.
update public.tryout_registrations r set player_profile_id = p.id
  from public.player_profiles p
  where r.player_profile_id is null and r.user_id = p.user_id
    and lower(trim(r.player_name)) = lower(trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')));
update public.tuition_accounts t set player_profile_id = p.id
  from public.player_profiles p
  where t.player_profile_id is null and t.user_id = p.user_id
    and lower(trim(t.player_name)) = lower(trim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')));
