import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Staff: every login for a family (the primary account and any linked parents), with their emails. */
export async function GET(request: Request) {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!staff) return Response.json({ error: "Staff only." }, { status: 403 });

  const owner = new URL(request.url).searchParams.get("owner") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(owner)) return Response.json({ error: "Missing account." }, { status: 400 });

  const db = createAdminClient();
  // A linked parent's id resolves to the family's primary account.
  const { data: link } = await db.from("family_members").select("owner_id").eq("member_id", owner).maybeSingle();
  const ownerId = (link?.owner_id as string | undefined) ?? owner;
  const { data: members } = await db.from("family_members").select("member_id").eq("owner_id", ownerId).order("created_at");
  const ids = [ownerId, ...(members ?? []).map((m) => m.member_id as string)];
  const logins = (await Promise.all(ids.map(async (id, i) => {
    const { data } = await db.auth.admin.getUserById(id);
    return data.user ? { id, email: data.user.email ?? "", primary: i === 0 } : null;
  }))).filter(Boolean);
  return Response.json({ logins });
}
