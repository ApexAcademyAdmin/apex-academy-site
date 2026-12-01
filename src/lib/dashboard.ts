import { getFamilyId } from "@/lib/family";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export type DashboardRole = "admin" | "coach" | "applicant";

export type DashboardContext = {
  user: User;
  /** Family records are keyed to this id (the primary account; same as user.id unless a linked parent). */
  familyId: string;
  /** The role the dashboard renders as (may be an admin preview override). */
  role: DashboardRole;
  /** The user's true role, before any admin "View as" preview. */
  realRole: DashboardRole;
  displayName: string;
  firstName: string;
  teamStatus?: string;
};

/**
 * Loads the signed-in user and derives their dashboard role.
 *
 * Role precedence: admin (admin_profiles) > coach (owns a team) > applicant.
 * Display name comes from user_profiles when present, otherwise the email
 * local-part. Returns null when no user is signed in.
 */
export async function loadDashboardContext(): Promise<DashboardContext | null> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Run the independent lookups together.
  const familyId = await getFamilyId(supabase, user.id);
  const [adminRes, teamRes, profileRes, playerRes] = await Promise.all([
    supabase.from("admin_profiles").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("teams").select("status").eq("user_id", user.id).maybeSingle(),
    supabase.from("user_profiles").select("display_name").eq("user_id", user.id).maybeSingle(),
    supabase.from("player_profiles").select("first_name,last_name").eq("user_id", familyId).order("created_at").limit(1).maybeSingle(),
  ]);

  let realRole: DashboardRole = "applicant";
  let teamStatus: string | undefined;

  if (adminRes.data) {
    realRole = "admin";
  } else if (teamRes.data) {
    realRole = "coach";
    teamStatus = teamRes.data.status;
  }

  // One view per account: staff always see the staff dashboard.
  const role = realRole;

  const displayName =
    profileRes.data?.display_name?.trim() ||
    [playerRes.data?.first_name, playerRes.data?.last_name].filter(Boolean).join(" ").trim() ||
    user.email?.split("@")[0] ||
    "Member";

  const firstName = displayName.split(/\s+/)[0] || "Member";

  return { user, familyId, role, realRole, displayName, firstName, teamStatus };
}
