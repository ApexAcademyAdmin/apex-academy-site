-- /film can carry the player / pro example pictures too. When the clip comes later by upload link, the pictures
-- (already in the store) wait here with the note, then move onto the video's note.
alter table public.film_pending_notes add column if not exists now_image text;
alter table public.film_pending_notes add column if not exists goal_image text;
alter table public.film_pending_notes drop constraint if exists film_pending_notes_body_check;
alter table public.film_pending_notes drop constraint if exists film_pending_notes_has_content;
alter table public.film_pending_notes add constraint film_pending_notes_has_content
  check (length(body) <= 4000 and (length(body) > 0 or now_image is not null or goal_image is not null));
