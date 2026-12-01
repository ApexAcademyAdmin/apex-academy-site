import type { SupabaseClient } from "@supabase/supabase-js";
import { normName } from "@/lib/family";

/** The family a login belongs to (admin client): a linked parent maps to the primary account. */
export async function familyIdOf(db: SupabaseClient, userId: string): Promise<string> {
  const { data } = await db.from("family_members").select("owner_id").eq("member_id", userId).maybeSingle();
  return (data?.owner_id as string | undefined) ?? userId;
}

/**
 * Find this family's profile for a player by name, or create a draft one, so registrations,
 * evaluations and tuition attach to the right child. Server-only (admin client).
 */
export async function ensurePlayerProfile(
  db: SupabaseClient,
  userId: string,
  fullName: string,
  extra: Record<string, string | null> = {},
): Promise<string | null> {
  const { data: mine } = await db.from("player_profiles").select("id,first_name,last_name").eq("user_id", userId);
  const hit = (mine ?? []).find((p) => normName(`${p.first_name ?? ""} ${p.last_name ?? ""}`) === normName(fullName));
  if (hit) return hit.id;
  const [first, ...rest] = fullName.trim().split(/\s+/);
  const clean = Object.fromEntries(Object.entries(extra).filter(([, v]) => v));
  const { data } = await db
    .from("player_profiles")
    .insert({ user_id: userId, first_name: first, last_name: rest.join(" ") || null, status: "draft", ...clean })
    .select("id")
    .single();
  return data?.id ?? null;
}
