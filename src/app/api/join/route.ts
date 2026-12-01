import { postReceipt } from "@/lib/discord";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ensurePlayerProfile, familyIdOf } from "@/lib/family-server";

// Tryout registration → receipt in the private 📥│registrations staff channel.
type Form = Record<string, string | undefined>;
const s = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let f: Form;
  try {
    f = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const first = s(f.firstName, 60), last = s(f.lastName, 60);
  const email = s(f.email, 120), parentEmail = s(f.parentEmail, 120);
  if (!first || !last) return Response.json({ error: "Player name is required." }, { status: 400 });
  if (!/\S+@\S+\.\S+/.test(email) && !/\S+@\S+\.\S+/.test(parentEmail)) {
    return Response.json({ error: "A player or parent email is required." }, { status: 400 });
  }

  // Save the registration (linked to the account when signed in) so the family can track its status.
  const { data: { user } } = await (await createServerSupabase()).auth.getUser().catch(() => ({ data: { user: null } }));
  const clean = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, s(v, 1000)]).filter(([, v]) => v));
  const db = createAdminClient();
  const familyId = user ? await familyIdOf(db, user.id) : null;
  // Signed-in families: attach to this child's profile (created as a draft if it's a new player).
  const playerProfileId = user
    ? await ensurePlayerProfile(db, familyId ?? user.id, `${first} ${last}`, { graduation_year: s(f.gradYear, 10) || null, primary_position: s(f.primaryPosition, 40) || null }).catch(() => null)
    : null;
  const { error: dbError } = await db.from("tryout_registrations").insert({
    user_id: familyId,
    player_profile_id: playerProfileId,
    status: "reviewing",
    player_name: `${first} ${last}`,
    grad_year: s(f.gradYear, 10) || null,
    primary_position: s(f.primaryPosition, 40) || null,
    email: email || null,
    parent_email: parentEmail || null,
    data: clean,
  });
  if (dbError) console.error("tryout_registrations insert", dbError);

  const line = (...parts: [string, string][]) => parts.filter(([, v]) => v).map(([k, v]) => `**${k}:** ${v}`).join("\n");
  const { ok } = await postReceipt(process.env.DISCORD_JOIN_WEBHOOK, {
    title: `New Registration · ${first} ${last}`,
    description: [s(f.gradYear, 10) && `Class of ${s(f.gradYear, 10)}`, s(f.primaryPosition, 40), [s(f.city, 60), s(f.state, 20)].filter(Boolean).join(", ")].filter(Boolean).join("  ·  "),
    fields: [
      { name: "Player", value: line(["DOB", s(f.dob, 20)], ["Email", email], ["Phone", s(f.phone, 30)]), inline: true },
      { name: "Parent / Guardian", value: line(["Name", s(f.parentName, 80)], ["Email", parentEmail], ["Phone", s(f.parentPhone, 30)]), inline: true },
      { name: "Baseball", value: line(["Position", [s(f.primaryPosition, 40), s(f.secondaryPosition, 40)].filter(Boolean).join(" / ")], ["Throws / Bats", [s(f.throws, 10), s(f.bats, 10)].filter(Boolean).join(" / ")], ["Height / Weight", [s(f.height, 20), s(f.weight, 20)].filter(Boolean).join(" / ")], ["School", s(f.school, 80)], ["Current team", s(f.currentTeam, 80)]) },
      { name: "Metrics", value: line(["Exit velo", s(f.exitVelo, 20)], ["Pitching velo", s(f.pitchingVelo, 20)], ["60 yd", s(f.sixtyYard, 20)], ["Pop time", s(f.popTime, 20)], ["GPA", s(f.gpa, 10)]), inline: true },
      { name: "Links", value: line(["Highlights", s(f.highlightUrl, 300)], ["Profile", s(f.profileUrl, 300)], ["Instagram", s(f.instagram, 60)]), inline: true },
      { name: "Notes", value: s(f.notes, 1000) },
    ],
    footer: "apexacademy.gg/join",
  });

  if (!ok && dbError) return Response.json({ error: "We couldn't submit your registration. Please try again, or email admin@apexacademy.gg." }, { status: 502 });
  return Response.json({ ok: true });
}
