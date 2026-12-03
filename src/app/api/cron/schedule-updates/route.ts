import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";
import { familyEmails, scheduleEmail, upcomingNotices } from "@/lib/schedule-notify";

/**
 * Calendar update emails (Vercel Schedule, every 15 minutes, and called right after a schedule deploy).
 * Anything newly added to the calendar is claimed in schedule_notices, then one letter listing it all goes to
 * each family address, one email per address. Pass ?dry=1 to see what would go out without sending.
 */
export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const dry = new URL(request.url).searchParams.get("dry") === "1";

  const db = createAdminClient();
  const notices = upcomingNotices();
  const { data: known, error } = await db.from("schedule_notices").select("key");
  if (error) return Response.json({ error: "Couldn't read schedule notices." }, { status: 500 });

  // First run: what's on the calendar today has already been announced.
  if (!known.length) {
    if (dry) return Response.json({ baseline: true, entries: notices.length });
    await db.from("schedule_notices").upsert(notices.map((n) => ({ key: n.key, summary: `${n.when} · ${n.title}`, emails: 0 })), { onConflict: "key", ignoreDuplicates: true });
    return Response.json({ baseline: true, recorded: notices.length });
  }

  const seen = new Set(known.map((k) => k.key as string));
  const fresh = notices.filter((n) => !seen.has(n.key));
  if (!fresh.length) return Response.json({ added: 0 });

  const to = await familyEmails();
  const { subject, html, text } = scheduleEmail(fresh);
  if (dry) return Response.json({ dry: true, added: fresh.map((n) => `${n.when} · ${n.title}${n.time ? ` · ${n.time}` : ""}`), recipients: to.length, subject });

  // Claim first, so an overlapping run (cron + manual call) can't send the same update twice.
  const { data: claimed } = await db
    .from("schedule_notices")
    .upsert(fresh.map((n) => ({ key: n.key, summary: `${n.when} · ${n.title}`, emails: 0 })), { onConflict: "key", ignoreDuplicates: true })
    .select("key");
  const mine = new Set((claimed ?? []).map((c) => c.key as string));
  const items = fresh.filter((n) => mine.has(n.key));
  if (!items.length) return Response.json({ added: 0, note: "Another run already sent this update." });
  const email = items.length === fresh.length ? { subject, html, text } : scheduleEmail(items);

  let sent = 0;
  for (const addr of to) {
    if (await sendEmail({ to: addr, subject: email.subject, html: email.html, text: email.text, from: "Apex Academy <admin@apexacademy.gg>", replyTo: "admin@apexacademy.gg", template: "schedule_update" })) sent++;
    await new Promise((r) => setTimeout(r, 600)); // stay under Resend's rate limit
  }
  await db.from("schedule_notices").update({ emails: sent }).in("key", items.map((n) => n.key));
  return Response.json({ added: items.length, subject: email.subject, recipients: to.length, sent });
}
