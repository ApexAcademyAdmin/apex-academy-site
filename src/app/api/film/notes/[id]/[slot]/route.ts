import { createServerSupabase } from "@/lib/supabase/server";
import { picResponse } from "@/lib/film";

/**
 * GET /api/film/notes/<note>/<now|goal>: a note's picture. Row-level security decides who may see it
 * (staff, or the player's own family), same as the video.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; slot: string }> }) {
  const { id, slot } = await params;
  if (slot !== "now" && slot !== "goal") return new Response("Not found.", { status: 404 });
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return new Response("Sign in required.", { status: 401 });
  const { data: n } = await sb.from("player_video_notes").select("now_image,goal_image").eq("id", id).maybeSingle();
  const path = slot === "now" ? n?.now_image : n?.goal_image;
  if (!path) return new Response("Not found.", { status: 404 });
  return picResponse(path, "private, max-age=86400");
}
