-- ════════════════════════════════════════════════════════════════
-- Tryout evaluations + staff-only notes.
-- Safe to re-run.
-- ════════════════════════════════════════════════════════════════

-- New registrations start "Under Review".
alter table public.tryout_registrations alter column status set default 'reviewing';

-- Evaluation results the family sees once staff enter them.
alter table public.tryout_registrations add column if not exists assigned_team text
  check (assigned_team in ('premier', 'prospects', '14u', '12u', '10u'));
alter table public.tryout_registrations add column if not exists evaluation jsonb;        -- { sixty_yard, exit_velocity, ... , summary }
alter table public.tryout_registrations add column if not exists evaluated_at timestamptz;

-- Staff-only notes, kept out of any table families can read.
create table if not exists public.staff_notes (
  entity     text not null,            -- 'registration' | 'tuition'
  entity_id  uuid not null,
  notes      text not null default '',
  updated_at timestamptz not null default now(),
  primary key (entity, entity_id)
);
alter table public.staff_notes enable row level security;
drop policy if exists "Staff manage notes" on public.staff_notes;
create policy "Staff manage notes" on public.staff_notes for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Move existing notes out of family-readable rows.
insert into public.staff_notes (entity, entity_id, notes)
  select 'registration', id, staff_notes from public.tryout_registrations where coalesce(staff_notes, '') <> ''
  on conflict (entity, entity_id) do update set notes = excluded.notes;
update public.tryout_registrations set staff_notes = null where staff_notes is not null;
insert into public.staff_notes (entity, entity_id, notes)
  select 'tuition', id, notes from public.tuition_accounts where coalesce(notes, '') <> ''
  on conflict (entity, entity_id) do update set notes = excluded.notes;
update public.tuition_accounts set notes = null where notes is not null;

-- Acceptance creates the family's tuition account with a $500 down payment.
alter table public.tuition_accounts add column if not exists registration_id uuid references public.tryout_registrations(id) on delete set null;
create unique index if not exists tuition_accounts_registration_idx on public.tuition_accounts (registration_id) where registration_id is not null;
-- Where a payment came from: 'site' (Venmo via the site / staff-recorded) or 'import' (tuition history import).
alter table public.tuition_payments add column if not exists source text not null default 'site';
