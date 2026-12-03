import crypto from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { postReceipt } from "@/lib/discord";

/**
 * Family emails to admin@apexacademy.gg, posted to the staff Discord replies channel.
 * Outlook redirects a copy of incoming mail to Resend's receiving address; Resend calls this
 * webhook (email.received) and we fetch the message. Only emails from a parent address on the
 * site are posted; everything else is ignored. The full email always stays in admin@.
 */
const ADMIN = "admin@apexacademy.gg";

/** Svix-style signature check (Resend webhooks): HMAC-SHA256 of "id.timestamp.body" with the whsec_ secret. */
function verified(secret: string, id: string | null, ts: string | null, sig: string | null, body: string) {
  if (!id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = crypto.createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest();
  return sig.split(" ").some((part) => {
    const [, v] = part.split(",");
    if (!v) return false;
    const got = Buffer.from(v, "base64");
    return got.length === expected.length && crypto.timingSafeEqual(got, expected);
  });
}

const addr = (s: string | null | undefined) => (String(s ?? "").match(/<([^>]+)>/)?.[1] ?? String(s ?? "")).trim().toLowerCase();
const nameOf = (s: string | null | undefined) => String(s ?? "").replace(/<[^>]*>/, "").replace(/"/g, "").trim();

/** The new message only: drops quoted history and signatures that Outlook/Gmail/iPhone add below a reply. */
function newPart(text: string) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: string[] = [];
  for (const l of lines) {
    if (/^\s*>/.test(l)) break;
    if (/^On .+wrote:\s*$/i.test(l.trim()) || /^-{2,}\s*Original Message/i.test(l.trim()) || /^_{5,}/.test(l.trim())) break;
    if (/^From:\s/i.test(l.trim()) && out.length) break;
    if (/^Sent from my (iPhone|iPad|Android)/i.test(l.trim())) break;
    out.push(l);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** If Outlook forwarded (rather than redirected), the parent's address is in the forwarded header block. */
function forwardedSender(text: string) {
  const m = text.match(/^\s*From:\s*(.+)$/im);
  return m ? { email: addr(m[1]), name: nameOf(m[1]) } : null;
}

export async function POST(request: Request) {
  const body = await request.text();
  const secret = process.env.RESEND_INBOUND_SECRET;
  if (!secret || !verified(secret, request.headers.get("svix-id"), request.headers.get("svix-timestamp"), request.headers.get("svix-signature"), body)) {
    return new Response("Unauthorized", { status: 401 });
  }
  let event: { type?: string; data?: { email_id?: string } };
  try { event = JSON.parse(body); } catch { return new Response("Bad payload", { status: 400 }); }
  if (event.type !== "email.received" || !event.data?.email_id) return Response.json({ ignored: true });

  const res = await fetch(`https://api.resend.com/emails/receiving/${event.data.email_id}`, { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` } });
  if (!res.ok) return new Response("Couldn't load email", { status: 502 });
  const mail = (await res.json()) as { from?: string; subject?: string; text?: string | null; html?: string | null; attachments?: unknown[]; created_at?: string };
  const text = mail.text || String(mail.html ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

  let sender = { email: addr(mail.from), name: nameOf(mail.from) };
  let message = text;
  let subject = String(mail.subject ?? "").trim();
  if (sender.email === ADMIN) {
    // Forwarded copy: take the original sender and drop Outlook's forward header.
    const fw = forwardedSender(text);
    if (!fw) return Response.json({ ignored: "no original sender" });
    sender = fw;
    message = text.slice(text.search(/^\s*From:\s/im)).replace(/^(\s*(From|Sent|Date|To|Cc|Subject):.*\n)+/im, "");
    subject = subject.replace(/^(FW|Fwd?):\s*/i, "");
  }

  // Families only: the sender must be a login linked to a player.
  const db = createAdminClient();
  const { data: users } = await db.auth.admin.listUsers({ perPage: 1000 });
  const user = users?.users.find((u) => u.email?.toLowerCase() === sender.email);
  if (!user) return Response.json({ ignored: "not a family" });
  const { data: link } = await db.from("family_members").select("owner_id").eq("member_id", user.id).maybeSingle();
  const familyId = (link?.owner_id as string | undefined) ?? user.id;
  const { data: players } = await db.from("tuition_accounts").select("player_name").eq("user_id", familyId).order("player_name");
  if (!players?.length) return Response.json({ ignored: "not a family" });

  const names = players.map((p) => p.player_name as string);
  const last = [...new Set(names.map((n) => n.trim().split(/\s+/).slice(1).join(" ")))];
  const family = last.length === 1 ? `the ${last[0]} family` : names.join(", ");
  const body1 = newPart(message) || "(no message text)";
  const files = mail.attachments?.length ?? 0;

  await postReceipt(process.env.DISCORD_REPLIES_WEBHOOK, {
    notify: true,
    title: `📬 Email from ${family}`,
    url: `https://apexacademy.gg/account/staff/tuition`,
    description: body1.length > 1800 ? body1.slice(0, 1800) + "…\n\n*(continues in admin@)*" : body1,
    fields: [
      { name: "From", value: sender.name && sender.name.toLowerCase() !== sender.email ? `${sender.name}\n${sender.email}` : sender.email, inline: true },
      { name: names.length > 1 ? "Players" : "Player", value: names.join("\n"), inline: true },
      { name: "Subject", value: subject || "(no subject)" },
      ...(files ? [{ name: "Attachments", value: `${files} file${files > 1 ? "s" : ""}: open the email in admin@ to see ${files > 1 ? "them" : "it"}` }] : []),
    ],
    footer: `Reply from ${ADMIN} · full email is in Outlook`,
  });
  return Response.json({ posted: true });
}
