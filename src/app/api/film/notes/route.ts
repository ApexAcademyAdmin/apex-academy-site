import { createAdminClient } from "@/lib/supabase/admin";
import { ownPic } from "@/lib/film";
import { staffName, staffUser } from "@/lib/film-staff";

/** POST /api/film/notes { videoId, body, nowImage?, goalImage? }: staff add a note (pictures already uploaded). */
export async function POST(request: Request) {
  const user = await staffUser();
  if (!user) return Response.json({ error: "Staff only." }, { status: 403 });
  const b = await request.json().catch(() => null);
  if (!b || typeof b.videoId !== "string") return Response.json({ error: "Invalid request." }, { status: 400 });
  const db = createAdminClient();
  const { data: v } = await db.from("player_videos").select("player_id").eq("id", b.videoId).maybeSingle();
  if (!v) return Response.json({ error: "That video isn't on the site anymore." }, { status: 404 });
  const body = typeof b.body === "string" ? b.body.trim().slice(0, 4000) : "";
  const now_image = ownPic(b.nowImage, v.player_id), goal_image = ownPic(b.goalImage, v.player_id);
  if (!body && !now_image && !goal_image) return Response.json({ error: "Write a note or add a picture." }, { status: 400 });
  const { data, error } = await db.from("player_video_notes")
    .insert({ video_id: b.videoId, body, now_image, goal_image, author_name: staffName(user), created_by: user.id }).select("*").single();
  if (error || !data) return Response.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  return Response.json(data);
}
