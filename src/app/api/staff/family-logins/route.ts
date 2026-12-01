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
  const db = createAdminClient();

  // No owner given: every family's login emails at once, keyed by the primary account (for staff lists).
  if (!owner) {
    const { data: links } = await db.from("family_members").select("owner_id,member_id").order("created_at");
    const emails = new Map<string, string>();
    for (let page = 1; ; page++) {
      const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) return Response.json({ error: "Couldn't load accounts." }, { status: 500 });
      data.users.forEach((u) => emails.set(u.id, u.email ?? ""));
      if (data.users.length < 1000) break;
    }
    const families: Record<string, string[]> = {};
    for (const l of links ?? []) {
      const o = l.owner_id as string, m = emails.get(l.member_id as string);
      if (!m) continue;
      families[o] ??= [emails.get(o) ?? ""].filter(Boolean);
      families[o].push(m);
    }
    return Response.json({ families });
  }
  if (!/^[0-9a-f-]{36}$/i.test(owner)) return Response.json({ error: "Missing account." }, { status: 400 });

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
