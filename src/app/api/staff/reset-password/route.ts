import { randomBytes } from "node:crypto";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Staff reset a family's password to a one-time temporary password (shown to staff to pass along).
 * The family is asked to choose a new password the next time they sign in.
 * Staff accounts can't be reset from here.
 */
export async function POST(request: Request) {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!staff) return Response.json({ error: "Staff only." }, { status: 403 });

  let b: { userId?: string };
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!b.userId || !/^[0-9a-f-]{36}$/i.test(b.userId)) return Response.json({ error: "Missing account." }, { status: 400 });

  const db = createAdminClient();
  const { data: isStaff } = await db.from("admin_profiles").select("user_id").eq("user_id", b.userId).maybeSingle();
  if (isStaff) return Response.json({ error: "Staff accounts can't be reset here." }, { status: 403 });

  const { data: target, error: getErr } = await db.auth.admin.getUserById(b.userId);
  if (getErr || !target.user) return Response.json({ error: "Account not found." }, { status: 404 });

  const password = `Apex-${randomBytes(4).toString("hex").toUpperCase()}`;
  const { error } = await db.auth.admin.updateUserById(b.userId, {
    password,
    user_metadata: { ...target.user.user_metadata, must_change_password: true },
  });
  if (error) return Response.json({ error: "Couldn't reset the password." }, { status: 500 });
  return Response.json({ password, email: target.user.email });
}
