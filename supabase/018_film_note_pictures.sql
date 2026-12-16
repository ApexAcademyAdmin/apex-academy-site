-- Pictures on film notes: an optional "Now" (where the player is) and "Goal" (where they need to be) image per note,
-- stored in the private Blob store under film/<player>/notes/. A note may be just pictures, so the body can be empty.
alter table public.player_video_notes add column if not exists now_image text;
alter table public.player_video_notes add column if not exists goal_image text;
alter table public.player_video_notes drop constraint if exists player_video_notes_body_check;
alter table public.player_video_notes drop constraint if exists player_video_notes_has_content;
alter table public.player_video_notes add constraint player_video_notes_has_content
  check (length(body) <= 4000 and (length(body) > 0 or now_image is not null or goal_image is not null));
