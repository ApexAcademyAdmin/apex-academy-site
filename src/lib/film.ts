import { del, get, issueSignedToken, presignUrl, put } from "@vercel/blob";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Player film: practice videos sent to a player's Development page, stored in the private Vercel Blob store
 * (connected to the project, so the SDK authenticates with OIDC / BLOB_STORE_ID). Rows live in player_videos.
 */

export type FilmArea = "hitting" | "pitching" | "fielding";
export const FILM_AREAS: FilmArea[] = ["hitting", "pitching", "fielding"];
/** Largest file the dashboard upload accepts. Discord's own upload limit is usually lower. */
export const FILM_MAX_BYTES = 1024 * 1024 * 1024;

const EXT: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/x-m4v": "m4v" };

/** Blob path for a new video: film/<player>/<random>.<ext>. */
export function filmPath(playerId: string, contentType: string, fileName?: string | null) {
  const fromName = fileName?.match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase();
  const ext = EXT[contentType] ?? fromName ?? "mp4";
  return `film/${playerId}/${crypto.randomUUID()}.${ext}`;
}

/**
 * iPhone .mov files are usually H.264 in a QuickTime box; Chrome and Edge play them when served as mp4,
 * but refuse "video/quicktime". Store them as mp4 so the dashboard player works everywhere.
 */
export const playableType = (t: string) => (t === "video/quicktime" || t === "video/x-m4v" ? "video/mp4" : t || "video/mp4");

/** A short-lived direct link to a private video, for the <video> tag (it supports seeking via range requests). */
export async function filmUrl(path: string, minutes = 180) {
  const validUntil = Date.now() + minutes * 60_000;
  const token = await issueSignedToken({ pathname: path, operations: ["get", "head"], validUntil });
  const { presignedUrl } = await presignUrl(token, { operation: "get", pathname: path, access: "private", validUntil });
  return presignedUrl;
}

/** Downloads a video from a URL (a Discord attachment) into the store and records it for the player. */
export async function saveFilmFromUrl(input: {
  playerId: string;
  url: string;
  contentType: string;
  fileName?: string | null;
  size?: number | null;
  area?: FilmArea | null;
  note?: string | null;
  /** Note pictures already in the store: the player, and a pro example. */
  nowImage?: string | null;
  goalImage?: string | null;
  postedBy: string;
  discordMessageId?: string | null;
}) {
  const res = await fetch(input.url);
  if (!res.ok || !res.body) throw new Error(`download failed: ${res.status}`);
  const path = filmPath(input.playerId, input.contentType, input.fileName);
  await put(path, res.body, { access: "private", contentType: playableType(input.contentType), multipart: true, addRandomSuffix: false });

  const db = createAdminClient();
  const { data: video, error } = await db.from("player_videos").insert({
    player_id: input.playerId,
    blob_path: path,
    content_type: playableType(input.contentType),
    size_bytes: input.size ?? null,
    file_name: input.fileName ?? null,
    area: input.area ?? null,
    source: "discord",
    posted_by: input.postedBy,
    discord_message_id: input.discordMessageId ?? null,
  }).select("id").single();
  if (error || !video) {
    await del(path).catch(() => {});
    throw new Error(`insert failed: ${error?.message}`);
  }
  const body = input.note?.trim().slice(0, 4000) ?? "";
  if (body || input.nowImage || input.goalImage) {
    await db.from("player_video_notes").insert({ video_id: video.id, body, now_image: input.nowImage ?? null, goal_image: input.goalImage ?? null, author_name: input.postedBy });
  }
  return video.id as string;
}

export async function deleteFilm(id: string) {
  const db = createAdminClient();
  const { data: v } = await db.from("player_videos").select("blob_path,player_video_notes(now_image,goal_image)").eq("id", id).maybeSingle();
  if (!v) return false;
  const pics = ((v.player_video_notes ?? []) as { now_image: string | null; goal_image: string | null }[]).flatMap((n) => [n.now_image, n.goal_image]);
  await del([v.blob_path, ...pics.filter((x): x is string => !!x)]).catch((e) => console.error("film blob delete", e));
  const { error } = await db.from("player_videos").delete().eq("id", id);
  return !error;
}

/* ── Note pictures: "Now" (where the player is) and "Goal" (where they need to be) ─────────────────────────── */

export type PicSlot = "now" | "goal";
export const PIC_MAX_BYTES = 20 * 1024 * 1024;
/** Pictures live beside the player's videos: film/<player>/notes/<random>.<ext> (from the site or Discord /pictures). */
export const PIC_PATH = /^film\/[0-9a-f-]{36}\/notes\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|gif|heic)$/;

/** An uploaded picture path, accepted only if it's a note picture of this player. */
export const ownPic = (v: unknown, playerId: string) =>
  typeof v === "string" && PIC_PATH.test(v) && v.startsWith(`film/${playerId}/notes/`) ? v : null;

const PIC_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/heic": "heic" };

/** Copies a picture from a URL (a Discord attachment) into the store as film/<player>/notes/…; returns its path. */
export async function savePicFromUrl(playerId: string, url: string, contentType: string) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`picture download failed: ${res.status}`);
  const path = `film/${playerId}/notes/${crypto.randomUUID()}.${PIC_EXT[contentType] ?? "jpg"}`;
  await put(path, res.body, { access: "private", contentType, addRandomSuffix: false });
  return path;
}

/** Streams a private picture back (for the dashboard and the Discord card). */
export async function picResponse(path: string, cache: string) {
  const r = await get(path, { access: "private" }).catch(() => null);
  if (!r || r.statusCode !== 200) return new Response("Not found.", { status: 404 });
  return new Response(r.stream, { headers: { "Content-Type": r.blob.contentType || "image/jpeg", "Cache-Control": cache } });
}

export async function deletePics(paths: (string | null | undefined)[]) {
  const list = paths.filter((x): x is string => !!x);
  if (list.length) await del(list).catch((e) => console.error("film picture delete", e));
}
