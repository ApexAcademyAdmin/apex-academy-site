import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { EVAL_METRICS, TEAM_OPTIONS } from "@/lib/evaluation";
import { ensurePlayerProfile } from "@/lib/family-server";
import { CURRENT_SEASON, DOWN_PAYMENT_CENTS, DOWN_PAYMENT_DAYS, DOWN_PAYMENT_LABEL } from "@/lib/tuition";

/**
 * Staff save a tryout evaluation: measured metrics, team assignment, decision and private notes.
 * The family's registration page updates; when accepted, the team and any metrics the player
 * hasn't filled in yet are copied into their player profile.
 */
export async function POST(request: Request) {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!staff) return Response.json({ error: "Staff only." }, { status: 403 });

  let b: { id?: string; status?: string; team?: string | null; metrics?: Record<string, string>; summary?: string; notes?: string };
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!b.id) return Response.json({ error: "Missing registration." }, { status: 400 });
  const status = ["reviewing", "accepted", "declined"].includes(String(b.status)) ? String(b.status) : "reviewing";
  const team = b.team === "premier" || b.team === "prospects" ? b.team : null;
  const metrics: Record<string, string> = {};
  for (const m of EVAL_METRICS) {
    const v = String(b.metrics?.[m.key] ?? "").trim().slice(0, 10);
    if (v) metrics[m.key] = v;
  }
  const summary = String(b.summary ?? "").trim().slice(0, 1500);
  const evaluation = Object.keys(metrics).length || summary ? { ...metrics, ...(summary ? { summary } : {}) } : null;

  const db = createAdminClient();
  const { data: reg, error } = await db
    .from("tryout_registrations")
    .update({ status, assigned_team: status === "accepted" ? team : null, evaluation, evaluated_at: evaluation || status !== "reviewing" ? new Date().toISOString() : null })
    .eq("id", b.id)
    .select("id,user_id,player_name,player_profile_id,email,parent_email")
    .single();
  if (error || !reg) return Response.json({ error: "Couldn't save the evaluation." }, { status: 500 });

  if (typeof b.notes === "string") {
    await db.from("staff_notes").upsert({ entity: "registration", entity_id: reg.id, notes: b.notes.slice(0, 4000), updated_at: new Date().toISOString() });
  }

  // Accepted players: put the team on their profile and fill any metrics they haven't entered.
  let playerProfileId: string | null = reg.player_profile_id;
  if (status === "accepted" && reg.user_id) {
    playerProfileId ??= await ensurePlayerProfile(db, reg.user_id, reg.player_name);
    if (playerProfileId && playerProfileId !== reg.player_profile_id) await db.from("tryout_registrations").update({ player_profile_id: playerProfileId }).eq("id", reg.id);
    const { data: prof } = playerProfileId ? await db.from("player_profiles").select("*").eq("id", playerProfileId).maybeSingle() : { data: null };
    const patch: Record<string, string> = {};
    if (team) patch.apex_team = team;
    for (const [k, v] of Object.entries(metrics)) if (!prof?.[k]) patch[k] = v;
    if (prof && Object.keys(patch).length) await db.from("player_profiles").update(patch).eq("id", prof.id);
  }
  // Accepted players: open their tuition account with the $500 down payment (once).
  if (status === "accepted") {
    const { data: linked } = await db.from("tuition_accounts").select("id").eq("registration_id", reg.id).maybeSingle();
    if (!linked) {
      const teamLabel = TEAM_OPTIONS.find((t) => t.value === team)?.label.replace(/^Apex /, "") ?? null;
      // A returning family may already have an account for this player and season: link it instead.
      const { data: existing } = reg.user_id
        ? await db.from("tuition_accounts").select("id").eq("user_id", reg.user_id).eq("season", CURRENT_SEASON).ilike("player_name", reg.player_name).maybeSingle()
        : { data: null };
      if (existing) {
        await db.from("tuition_accounts").update({ registration_id: reg.id, player_profile_id: playerProfileId }).eq("id", existing.id);
      } else {
        const { data: acct } = await db
          .from("tuition_accounts")
          .insert({ user_id: reg.user_id, registration_id: reg.id, player_profile_id: playerProfileId, email: (reg.parent_email || reg.email || "").toLowerCase(), player_name: reg.player_name, team: teamLabel, season: CURRENT_SEASON, total_cents: DOWN_PAYMENT_CENTS })
          .select("id")
          .single();
        if (acct) {
          const due = new Date(Date.now() + DOWN_PAYMENT_DAYS * 86400000).toISOString().slice(0, 10);
          await db.from("tuition_installments").insert({ account_id: acct.id, label: DOWN_PAYMENT_LABEL, amount_cents: DOWN_PAYMENT_CENTS, due_date: due, sort: 0 });
        }
      }
    }
  }
  return Response.json({ ok: true });
}
