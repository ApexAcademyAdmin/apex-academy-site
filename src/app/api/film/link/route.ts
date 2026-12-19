import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { createAdminClient } from "@/lib/supabase/admin";
import { FILM_AREAS, FILM_MAX_BYTES, playableType, type FilmArea } from "@/lib/film";
import { verifyFilmLink } from "@/lib/film-link";
import { postFilmCard } from "@/lib/film-discord";

/**
 * Upload page behind the Discord /film "Upload Video" button (no Discord size limit).
 * Authorised by the signed link token, not a site login, so it works from a phone straight out of Discord.
 * - GET ?t=<token>: who the link is for
 * - Blob client-upload events (clientPayload = token): upload token for film/<that player>/…
 * - { action: "register", token, pathname, contentType, size, fileName }: record the uploaded file
 */
export async function GET(request: Request) {
  const link = verifyFilmLink(new URL(request.url).searchParams.get("t"));
  if (!link) return Response.json({ error: "This upload link has expired. Run /film in Discord again for a new one." }, { status: 410 });
  return Response.json({ playerId: link.p, playerName: link.n, area: link.a });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });

  if (body.action !== "register") {
    try {
      const out = await handleUpload({
        request,
        body: body as HandleUploadBody,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          const link = verifyFilmLink(clientPayload);
          if (!link) throw new Error("This upload link has expired. Run /film in Discord again for a new one.");
          if (!new RegExp(`^film/${link.p}/[0-9a-f-]{36}\\.[a-z0-9]{2,5}$`).test(pathname)) throw new Error("Bad file path.");
          return { allowedContentTypes: ["video/*"], maximumSizeInBytes: FILM_MAX_BYTES, addRandomSuffix: false };
        },
      });
      return Response.json(out);
    } catch (e) {
      return Response.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
    }
  }

  const link = verifyFilmLink(body.token);
  if (!link) return Response.json({ error: "This upload link has expired. Run /film in Discord again for a new one." }, { status: 410 });
  const { pathname, contentType, size, fileName } = body as Record<string, unknown>;
  if (typeof pathname !== "string" || !pathname.startsWith(`film/${link.p}/`)) return Response.json({ error: "Bad upload." }, { status: 400 });

  const db = createAdminClient();
  const { data: video, error } = await db.from("player_videos").insert({
    player_id: link.p,
    blob_path: pathname,
    content_type: playableType(String(contentType ?? "")),
    size_bytes: typeof size === "number" ? size : null,
    file_name: typeof fileName === "string" ? fileName.slice(0, 200) : null,
    area: FILM_AREAS.includes(link.a as FilmArea) ? link.a : null,
    source: "discord",
    posted_by: link.by,
  }).select("id").single();
  if (error || !video) return Response.json({ error: error?.code === "23505" ? "That video is already saved." : "Couldn't save the video." }, { status: 500 });
  // The note and pictures from the /film form (if any) go beside this video; then the card is posted in #practice-film.
  if (link.k) {
    const { data: pending } = await db.from("film_pending_notes").delete().eq("id", link.k).select("body,now_image,goal_image").maybeSingle();
    if (pending) await db.from("player_video_notes").insert({ video_id: video.id, body: pending.body, now_image: pending.now_image, goal_image: pending.goal_image, author_name: link.by });
  }
  await postFilmCard(video.id);
  return Response.json({ id: video.id, playerId: link.p });
}
