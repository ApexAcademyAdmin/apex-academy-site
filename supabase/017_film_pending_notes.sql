-- A note typed in the Discord /film form when the clip is too big to attach: held here until the clip arrives
-- through the upload link, then moved onto the video. Server-only (no policies; the service role bypasses RLS).
create table if not exists public.film_pending_notes (
  id         uuid primary key default gen_random_uuid(),
  body       text not null check (length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
alter table public.film_pending_notes enable row level security;
