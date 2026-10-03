-- ═══════════════════════════════════════
-- Showcase prospect nominations
-- Run after 005_store.sql
-- ═══════════════════════════════════════
-- /api/nominate previously only emailed. If Resend was down or the address
-- bounced, the nomination was gone with no record anywhere — and before that
-- it only console.logged, so every nomination submitted on the live site was
-- lost. Persist first, notify second. Idempotent.

create table if not exists public.nominations (
  id uuid primary key default gen_random_uuid(),

  -- Nominating coach
  coach_name    text not null,
  coach_email   text not null,
  coach_phone   text,
  coach_role    text not null,
  organization  text not null,

  -- Player
  player_name       text not null,
  player_age        text not null,
  player_grad_year  text not null,
  player_position   text not null,
  player_secondary  text,
  player_school     text not null,
  player_city       text not null,
  player_state      text,
  reason            text not null,

  -- Review lifecycle, mirroring teams.status in 003_registrations.sql
  status       text not null default 'pending_review'
               check (status in ('pending_review', 'contacted', 'invited', 'declined')),
  admin_notes  text,
  reviewed_at  timestamptz,

  created_at timestamptz not null default now()
);

create index if not exists idx_nominations_status  on public.nominations(status);
create index if not exists idx_nominations_created on public.nominations(created_at desc);

alter table public.nominations enable row level security;

-- Nominations are staff-only. The public submits through /api/nominate, which
-- uses the service role; no anon read or write.
drop policy if exists "Service role manages nominations" on public.nominations;
create policy "Service role manages nominations"
  on public.nominations for all
  using (auth.role() = 'service_role');
