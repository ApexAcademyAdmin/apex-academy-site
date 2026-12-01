-- Staff can edit any player's profile (metrics, team, academics, visibility) from Player Profiles.
drop policy if exists "Staff update player profiles" on public.player_profiles;
create policy "Staff update player profiles" on public.player_profiles
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
