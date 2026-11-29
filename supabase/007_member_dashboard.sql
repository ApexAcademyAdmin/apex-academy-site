-- ════════════════════════════════════════════════════════════════
-- Member dashboard: link store orders to accounts, tryout registrations,
-- and staff access. Staff = anyone listed in public.admin_profiles.
-- Safe to re-run.
-- ════════════════════════════════════════════════════════════════

-- Staff check used by the policies below (security definer avoids RLS recursion).
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_profiles where user_id = auth.uid());
$$;

-- ── Store orders ──────────────────────────────────────────────
alter table public.store_orders add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.store_orders add column if not exists payment_method text not null default 'venmo';
create index if not exists store_orders_user_idx on public.store_orders (user_id, created_at desc);

drop policy if exists "Members read their own orders" on public.store_orders;
create policy "Members read their own orders" on public.store_orders
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Staff read all orders" on public.store_orders;
create policy "Staff read all orders" on public.store_orders
  for select to authenticated using (public.is_staff());

drop policy if exists "Staff update orders" on public.store_orders;
create policy "Staff update orders" on public.store_orders
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

-- ── Tryout registrations ──────────────────────────────────────
create table if not exists public.tryout_registrations (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid references auth.users(id) on delete set null,
  status           text not null default 'received' check (status in ('received', 'reviewing', 'accepted', 'declined')),
  player_name      text not null,
  grad_year        text,
  primary_position text,
  email            text,
  parent_email     text,
  data             jsonb not null,          -- the full form as submitted
  staff_notes      text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists tryout_registrations_user_idx on public.tryout_registrations (user_id, created_at desc);
create index if not exists tryout_registrations_status_idx on public.tryout_registrations (status, created_at desc);

alter table public.tryout_registrations enable row level security;

drop policy if exists "Members read their own registrations" on public.tryout_registrations;
create policy "Members read their own registrations" on public.tryout_registrations
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Staff read all registrations" on public.tryout_registrations;
create policy "Staff read all registrations" on public.tryout_registrations
  for select to authenticated using (public.is_staff());

drop policy if exists "Staff update registrations" on public.tryout_registrations;
create policy "Staff update registrations" on public.tryout_registrations
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop trigger if exists tryout_registrations_updated_at on public.tryout_registrations;
create trigger tryout_registrations_updated_at before update on public.tryout_registrations
  for each row execute function public.update_updated_at();

-- ── Staff can see every player and member profile ─────────────
drop policy if exists "Staff read all player profiles" on public.player_profiles;
create policy "Staff read all player profiles" on public.player_profiles
  for select to authenticated using (public.is_staff());

drop policy if exists "Staff read all member profiles" on public.user_profiles;
create policy "Staff read all member profiles" on public.user_profiles
  for select to authenticated using (public.is_staff());

-- ── Player photos: staff tag gallery photos to a player's account ──
create table if not exists public.photo_tags (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,   -- the player's account
  photo_src  text not null,                                               -- gallery photo path, e.g. /gallery/full/...
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, photo_src)
);
create index if not exists photo_tags_user_idx on public.photo_tags (user_id, created_at desc);

alter table public.photo_tags enable row level security;

drop policy if exists "Members read their own photos" on public.photo_tags;
create policy "Members read their own photos" on public.photo_tags
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Staff manage photo tags" on public.photo_tags;
create policy "Staff manage photo tags" on public.photo_tags
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Discord receipt message for each order (so status buttons can update it in place).
alter table public.store_orders add column if not exists discord_message_id text;

-- Which Apex team a player is on (shown on that team's roster when the profile is public).
alter table public.player_profiles add column if not exists apex_team text
  check (apex_team in ('premier', 'prospects', '14u', '12u', '10u'));
create index if not exists idx_player_profiles_apex_team on public.player_profiles (apex_team, status);

-- Catcher throwing velocity (catchers only).
alter table public.player_profiles add column if not exists catcher_velocity text;

-- ── Saved photos: members save team-gallery photos to their private My Photos ──
create table if not exists public.photo_saves (
  user_id    uuid not null references auth.users(id) on delete cascade,
  photo_src  text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, photo_src)
);
alter table public.photo_saves enable row level security;
drop policy if exists "Members manage their own saved photos" on public.photo_saves;
create policy "Members manage their own saved photos" on public.photo_saves
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
