import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";
import { collectReminders, REMINDER_FROM, reminderEmail, weekKey } from "@/lib/reminders";

/**
 * Weekly reminders (Vercel Schedule, Mondays 9am Boston). Emails each login of every family with unpaid tuition or an
 * unpaid Starter Bundle. Sends nothing unless REMINDERS_ENABLED is "true"; otherwise it only reports who would get one.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });

  const families = await collectReminders();
  const recipients = families.reduce((n, f) => n + f.to.length, 0);
  if (process.env.REMINDERS_ENABLED !== "true") return Response.json({ sent: false, reason: "Reminders are switched off.", families: families.length, recipients });

  const db = createAdminClient();
  const week = weekKey();
  let sent = 0, skipped = 0;
  for (const f of families) {
    // Claim this family's week first; a repeat delivery of the same run finds the row and skips.
    const { error } = await db.from("reminder_log").insert({ family_id: f.familyId, week, emails: f.to });
    if (error) { skipped++; continue; }
    const { subject, html, text } = reminderEmail(f);
    for (const to of f.to) if (await sendEmail({ to, subject, html, text, from: REMINDER_FROM, replyTo: "admin@apexacademy.gg", template: "weekly_reminder" })) sent++;
  }
  return Response.json({ sent: true, week, families: families.length, emails: sent, skippedFamilies: skipped });
}
