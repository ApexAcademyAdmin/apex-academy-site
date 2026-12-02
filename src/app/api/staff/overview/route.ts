import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Staff overview data only the server can see: which family logins have been activated
 * (signed in and chose their own password) and which haven't been used yet.
 */
export async function GET() {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!staff) return Response.json({ error: "Staff only." }, { status: 403 });

  const db = createAdminClient();
  const { data: admins } = await db.from("admin_profiles").select("user_id");
  const staffIds = new Set((admins ?? []).map((a) => a.user_id as string));
  const users = [];
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return Response.json({ error: "Couldn't load accounts." }, { status: 500 });
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }
  const families = users.filter((u) => !staffIds.has(u.id));
  const waiting = families.filter((u) => u.user_metadata?.must_change_password === true);
  return Response.json({
    reminders: process.env.REMINDERS_ENABLED === "true",
    logins: families.length,
    activated: families.length - waiting.length,
    waiting: waiting
      .map((u) => ({ email: u.email ?? "", player: (u.user_metadata?.player_name as string | undefined) ?? "" }))
      .sort((a, b) => a.player.localeCompare(b.player)),
    newThisWeek: families.filter((u) => Date.now() - Date.parse(u.created_at) < 7 * 86400000 && u.user_metadata?.must_change_password !== true).length,
  });
}
