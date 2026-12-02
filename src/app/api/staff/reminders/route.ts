import { createServerSupabase } from "@/lib/supabase/server";
import { collectReminders, reminderEmail } from "@/lib/reminders";

/** Staff: who this week's reminder would go to, or (with ?family=) the exact email that family would get. Sends nothing. */
export async function GET(request: Request) {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!staff) return Response.json({ error: "Staff only." }, { status: 403 });

  const families = await collectReminders();
  const id = new URL(request.url).searchParams.get("family");
  if (id) {
    const f = families.find((x) => x.familyId === id);
    if (!f) return Response.json({ error: "That family has nothing outstanding." }, { status: 404 });
    const { subject, html } = reminderEmail(f);
    return new Response(html.replace("<body", `<body data-subject="${subject.replace(/"/g, "")}"`), { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  return Response.json({
    enabled: process.env.REMINDERS_ENABLED === "true",
    families: families.map((f) => ({ familyId: f.familyId, to: f.to, subject: reminderEmail(f).subject, tuition: f.tuition.length, bundles: f.bundles.length })),
  });
}
