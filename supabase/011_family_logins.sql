-- Several logins per family: each parent signs in with their own email and sees the same players,
-- registrations, tuition and orders. Family records stay keyed to the family's primary account
-- (owner); other parents are linked to it here.

create table if not exists public.family_members (
  member_id uuid primary key references auth.users(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (member_id <> owner_id)
);
create index if not exists family_members_owner_idx on public.family_members(owner_id);
alter table public.family_members enable row level security;

drop policy if exists "Staff manage family logins" on public.family_members;
create policy "Staff manage family logins" on public.family_members
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "Parents see their family logins" on public.family_members;
create policy "Parents see their family logins" on public.family_members
  for select to authenticated using (member_id = auth.uid() or owner_id = auth.uid());

-- The family this login belongs to: the owner's id for a linked parent, otherwise the user's own id.
create or replace function public.family_id() returns uuid
  language sql stable security definer set search_path = public as $$
  select coalesce((select owner_id from public.family_members where member_id = auth.uid()), auth.uid())
$$;
grant execute on function public.family_id() to authenticated;

-- Player profiles
drop policy if exists "Players can view their own profile" on public.player_profiles;
drop policy if exists "Players can update their own profile" on public.player_profiles;
drop policy if exists "Players can delete their own profile" on public.player_profiles;
drop policy if exists "Players can insert their own profile" on public.player_profiles;
create policy "Families view their players" on public.player_profiles
  for select using (user_id in (auth.uid(), public.family_id()));
create policy "Families update their players" on public.player_profiles
  for update using (user_id in (auth.uid(), public.family_id())) with check (user_id in (auth.uid(), public.family_id()));
create policy "Families delete their players" on public.player_profiles
  for delete using (user_id in (auth.uid(), public.family_id()));
create policy "Families add players" on public.player_profiles
  for insert with check (user_id in (auth.uid(), public.family_id()));

-- Registrations
drop policy if exists "Members read their own registrations" on public.tryout_registrations;
create policy "Families read their registrations" on public.tryout_registrations
  for select using (user_id in (auth.uid(), public.family_id()));

-- Tuition
drop policy if exists "Members read own tuition" on public.tuition_accounts;
create policy "Families read their tuition" on public.tuition_accounts
  for select using (user_id in (auth.uid(), public.family_id()));
drop policy if exists "Members read own installments" on public.tuition_installments;
create policy "Families read their installments" on public.tuition_installments
  for select using (exists (select 1 from public.tuition_accounts a
    where a.id = tuition_installments.account_id and a.user_id in (auth.uid(), public.family_id())));
drop policy if exists "Members read own tuition payments" on public.tuition_payments;
create policy "Families read their tuition payments" on public.tuition_payments
  for select using (exists (select 1 from public.tuition_accounts a
    where a.id = tuition_payments.account_id and a.user_id in (auth.uid(), public.family_id())));

-- Orders placed while signed in
drop policy if exists "Members read their own orders" on public.store_orders;
create policy "Families read their orders" on public.store_orders
  for select using (user_id in (auth.uid(), public.family_id()));

-- Photo tags (players tagged in the gallery)
drop policy if exists "Members read their own photos" on public.photo_tags;
create policy "Families read their photos" on public.photo_tags
  for select using (user_id in (auth.uid(), public.family_id()));
