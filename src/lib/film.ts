import { del, issueSignedToken, presignUrl, put } from "@vercel/blob";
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
  if (input.note?.trim()) {
    await db.from("player_video_notes").insert({ video_id: video.id, body: input.note.trim().slice(0, 4000), author_name: input.postedBy });
  }
  return video.id as string;
}

export async function deleteFilm(id: string) {
  const db = createAdminClient();
  const { data: v } = await db.from("player_videos").select("blob_path").eq("id", id).maybeSingle();
  if (!v) return false;
  await del(v.blob_path).catch((e) => console.error("film blob delete", e));
  const { error } = await db.from("player_videos").delete().eq("id", id);
  return !error;
}
