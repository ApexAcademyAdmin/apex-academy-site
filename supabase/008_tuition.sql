-- ════════════════════════════════════════════════════════════════
-- Tuition: one account per player, an installment schedule, and payments.
-- Families see only their own; staff (admin_profiles) see and manage all.
-- Safe to re-run.
-- ════════════════════════════════════════════════════════════════

create table if not exists public.tuition_accounts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users(id) on delete set null,   -- the family's site account (linked by email)
  email        text not null,                                       -- email the family uses / will sign up with
  player_name  text not null,
  team         text,
  season       text not null default '2027',
  total_cents  integer not null check (total_cents >= 0),
  notes        text,                                                -- staff only (not shown to families)
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists tuition_accounts_user_idx on public.tuition_accounts (user_id);
create index if not exists tuition_accounts_email_idx on public.tuition_accounts (lower(email));

create table if not exists public.tuition_installments (
  id           uuid primary key default gen_random_uuid(),
  account_id   uuid not null references public.tuition_accounts(id) on delete cascade,
  label        text not null,
  amount_cents integer not null check (amount_cents > 0),
  due_date     date,
  sort         integer not null default 0
);
create index if not exists tuition_installments_account_idx on public.tuition_installments (account_id, sort);

create table if not exists public.tuition_payments (
  id                 uuid primary key default gen_random_uuid(),
  account_id         uuid not null references public.tuition_accounts(id) on delete cascade,
  reference          text unique not null,                         -- TUI-XXXXXX, in the Venmo note
  amount_cents       integer not null check (amount_cents > 0),
  status             text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  method             text not null default 'venmo',                -- venmo | cash | check | other
  note               text,
  discord_message_id text,
  created_at         timestamptz not null default now(),
  paid_at            timestamptz
);
create index if not exists tuition_payments_account_idx on public.tuition_payments (account_id, created_at desc);

alter table public.tuition_accounts enable row level security;
alter table public.tuition_installments enable row level security;
alter table public.tuition_payments enable row level security;

-- Families: read their own (writes go through server routes).
drop policy if exists "Members read own tuition" on public.tuition_accounts;
create policy "Members read own tuition" on public.tuition_accounts for select to authenticated using (user_id = auth.uid());
drop policy if exists "Members read own installments" on public.tuition_installments;
create policy "Members read own installments" on public.tuition_installments for select to authenticated
  using (exists (select 1 from public.tuition_accounts a where a.id = account_id and a.user_id = auth.uid()));
drop policy if exists "Members read own tuition payments" on public.tuition_payments;
create policy "Members read own tuition payments" on public.tuition_payments for select to authenticated
  using (exists (select 1 from public.tuition_accounts a where a.id = account_id and a.user_id = auth.uid()));

-- Staff: full access.
drop policy if exists "Staff manage tuition" on public.tuition_accounts;
create policy "Staff manage tuition" on public.tuition_accounts for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "Staff manage installments" on public.tuition_installments;
create policy "Staff manage installments" on public.tuition_installments for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "Staff manage tuition payments" on public.tuition_payments;
create policy "Staff manage tuition payments" on public.tuition_payments for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop trigger if exists tuition_accounts_updated_at on public.tuition_accounts;
create trigger tuition_accounts_updated_at before update on public.tuition_accounts
  for each row execute function public.update_updated_at();

-- Accounts Apex creates (import) carry app_metadata.apex_verified = true. app_metadata can only be set
-- server-side, so it proves Apex supplied this email. Those accounts see every store order placed with
-- their email, signed in or not.
drop policy if exists "Verified members read orders by email" on public.store_orders;
create policy "Verified members read orders by email" on public.store_orders for select to authenticated
  using (
    coalesce((auth.jwt() -> 'app_metadata' ->> 'apex_verified')::boolean, false)
    and lower(email) = lower(auth.jwt() ->> 'email')
  );
