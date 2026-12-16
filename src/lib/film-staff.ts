import { createServerSupabase } from "@/lib/supabase/server";

/** The signed-in staff member (admin_profiles), or null. */
export async function staffUser() {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  return staff ? user : null;
}

export const staffName = (user: { user_metadata?: Record<string, unknown> }) =>
  String(user.user_metadata?.display_name || user.user_metadata?.full_name || "Apex Staff");
