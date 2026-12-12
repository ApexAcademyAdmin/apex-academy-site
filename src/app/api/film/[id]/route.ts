import { createServerSupabase } from "@/lib/supabase/server";
import { deleteFilm, filmUrl } from "@/lib/film";

/**
 * GET /api/film/<id>: plays a player video. Row-level security decides who may watch: staff, or the
 * player's own family. Allowed viewers are redirected to a short-lived private link (seekable).
 * DELETE /api/film/<id>: staff remove a video and its file.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return new Response("Sign in required.", { status: 401 });
  const { data: v } = await sb.from("player_videos").select("blob_path").eq("id", id).maybeSingle();
  if (!v) return new Response("Not found.", { status: 404 });
  try {
    const url = await filmUrl(v.blob_path);
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, max-age=3000" } });
  } catch (e) {
    console.error("film url", e);
    return new Response("Video unavailable right now.", { status: 503 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!staff) return Response.json({ error: "Staff only." }, { status: 403 });
  return (await deleteFilm(id)) ? Response.json({ ok: true }) : Response.json({ error: "Video not found." }, { status: 404 });
}
