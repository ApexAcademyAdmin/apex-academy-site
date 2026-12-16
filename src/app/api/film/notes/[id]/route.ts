import { createAdminClient } from "@/lib/supabase/admin";
import { deletePics, ownPic } from "@/lib/film";
import { staffUser } from "@/lib/film-staff";

async function load(id: string) {
  const { data } = await createAdminClient().from("player_video_notes")
    .select("id,body,now_image,goal_image,player_videos(player_id)").eq("id", id).maybeSingle();
  return data as { id: string; body: string; now_image: string | null; goal_image: string | null; player_videos: { player_id: string } | null } | null;
}

/** PATCH /api/film/notes/<id> { body?, nowImage?, goalImage? } (a picture set to null is removed): staff edit a note. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await staffUser())) return Response.json({ error: "Staff only." }, { status: 403 });
  const b = await request.json().catch(() => null);
  const n = await load(id);
  if (!b || !n?.player_videos) return Response.json({ error: "Note not found." }, { status: 404 });
  const pid = n.player_videos.player_id;
  const body = typeof b.body === "string" ? b.body.trim().slice(0, 4000) : n.body;
  const now_image = "nowImage" in b ? ownPic(b.nowImage, pid) : n.now_image;
  const goal_image = "goalImage" in b ? ownPic(b.goalImage, pid) : n.goal_image;
  if (!body && !now_image && !goal_image) return Response.json({ error: "Write a note or keep a picture." }, { status: 400 });
  const { data, error } = await createAdminClient().from("player_video_notes")
    .update({ body, now_image, goal_image, updated_at: new Date().toISOString() }).eq("id", id).select("*").single();
  if (error || !data) return Response.json({ error: "Couldn't save. Please try again." }, { status: 500 });
  await deletePics([n.now_image !== now_image ? n.now_image : null, n.goal_image !== goal_image ? n.goal_image : null]);
  return Response.json(data);
}

/** DELETE /api/film/notes/<id>: staff remove a note and its pictures. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await staffUser())) return Response.json({ error: "Staff only." }, { status: 403 });
  const n = await load(id);
  if (!n) return Response.json({ error: "Note not found." }, { status: 404 });
  const { error } = await createAdminClient().from("player_video_notes").delete().eq("id", id);
  if (error) return Response.json({ error: "Couldn't delete. Please try again." }, { status: 500 });
  await deletePics([n.now_image, n.goal_image]);
  return Response.json({ ok: true });
}
