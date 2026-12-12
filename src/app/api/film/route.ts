import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FILM_AREAS, FILM_MAX_BYTES, playableType, type FilmArea } from "@/lib/film";

/**
 * Staff upload practice film from the dashboard, straight from the browser to the private Blob store.
 * - Blob client-upload events (`type: blob.generate-client-token`): issue an upload token, staff only, videos only.
 * - { action: "register", playerId, pathname, contentType, size, fileName, area, note }: record the uploaded file.
 */
async function staffUser() {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  return staff ? user : null;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });
  const user = await staffUser();
  if (!user) return Response.json({ error: "Staff only." }, { status: 403 });

  if (body.action !== "register") {
    try {
      const out = await handleUpload({
        request,
        body: body as HandleUploadBody,
        onBeforeGenerateToken: async (pathname) => {
          if (!/^film\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(pathname)) throw new Error("Bad file path.");
          return { allowedContentTypes: ["video/*"], maximumSizeInBytes: FILM_MAX_BYTES, addRandomSuffix: false };
        },
      });
      return Response.json(out);
    } catch (e) {
      return Response.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
    }
  }

  const { playerId, pathname, contentType, size, fileName, area, note } = body as Record<string, unknown>;
  if (typeof playerId !== "string" || typeof pathname !== "string" || !pathname.startsWith(`film/${playerId}/`)) {
    return Response.json({ error: "Bad upload." }, { status: 400 });
  }
  const who = String(user.user_metadata?.display_name || user.user_metadata?.full_name || "Apex Staff");
  const db = createAdminClient();
  const { data: video, error } = await db.from("player_videos").insert({
    player_id: playerId,
    blob_path: pathname,
    content_type: playableType(String(contentType ?? "")),
    size_bytes: typeof size === "number" ? size : null,
    file_name: typeof fileName === "string" ? fileName.slice(0, 200) : null,
    area: FILM_AREAS.includes(area as FilmArea) ? area : null,
    source: "site",
    posted_by: who,
    created_by: user.id,
  }).select("id").single();
  if (error || !video) return Response.json({ error: "Couldn't save the video." }, { status: 500 });
  if (typeof note === "string" && note.trim()) {
    await db.from("player_video_notes").insert({ video_id: video.id, body: note.trim().slice(0, 4000), author_name: who, created_by: user.id });
  }
  return Response.json({ id: video.id });
}
