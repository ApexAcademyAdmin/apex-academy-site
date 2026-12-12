-- Player film: practice videos staff send to a player (from the Discord /film command or the staff dashboard),
-- each with its own running coach notes. Files live in the private Vercel Blob store; this holds the metadata.
-- Families watch and read their own players'; only staff add, note and delete.
create table if not exists public.player_videos (
  id                 uuid primary key default gen_random_uuid(),
  player_id          uuid not null references public.player_profiles(id) on delete cascade,
  blob_path          text not null unique,
  content_type       text not null default 'video/mp4',
  size_bytes         bigint,
  file_name          text,
  area               text check (area in ('hitting', 'pitching', 'fielding')),
  recorded_on        date not null default ((now() at time zone 'America/New_York')::date),
  source             text not null default 'site' check (source in ('site', 'discord')),
  posted_by          text,
  discord_message_id text,
  created_by         uuid references auth.users(id) on delete set null,
  created_at         timestamptz not null default now()
);
create index if not exists player_videos_player_idx on public.player_videos (player_id, recorded_on desc, created_at desc);
alter table public.player_videos enable row level security;

drop policy if exists "Staff manage player videos" on public.player_videos;
create policy "Staff manage player videos" on public.player_videos
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "Families read their player videos" on public.player_videos;
create policy "Families read their player videos" on public.player_videos
  for select to authenticated using (exists (select 1 from public.player_profiles p
    where p.id = player_videos.player_id and p.user_id in (auth.uid(), public.family_id())));

create table if not exists public.player_video_notes (
  id          uuid primary key default gen_random_uuid(),
  video_id    uuid not null references public.player_videos(id) on delete cascade,
  body        text not null check (length(body) between 1 and 4000),
  author_name text,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists player_video_notes_video_idx on public.player_video_notes (video_id, created_at);
alter table public.player_video_notes enable row level security;

drop policy if exists "Staff manage video notes" on public.player_video_notes;
create policy "Staff manage video notes" on public.player_video_notes
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "Families read their video notes" on public.player_video_notes;
create policy "Families read their video notes" on public.player_video_notes
  for select to authenticated using (exists (select 1 from public.player_videos v
    join public.player_profiles p on p.id = v.player_id
    where v.id = player_video_notes.video_id and p.user_id in (auth.uid(), public.family_id())));
