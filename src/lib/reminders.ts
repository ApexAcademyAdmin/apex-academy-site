import { createAdminClient } from "@/lib/supabase/admin";
import { fmtDate, summarize, usd, type TuitionAccount, type TuitionInstallment, type TuitionPayment } from "@/lib/tuition";
import { bundleStates, BUNDLE_PRICE_CENTS, type BundleOrder } from "@/lib/bundle";
import { TAX_RATE } from "@/lib/store-data";

/** Weekly reminders: one email per family login, only for families with unpaid tuition or an unpaid Starter Bundle. */

export const REMINDER_FROM = "Apex Academy <admin@apexacademy.gg>";
const SITE = "https://apexacademy.gg";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type TuitionLine = { player: string; balance: number; next: { label: string; amount: number; due: string | null } | null; overdue: boolean };
type BundleLine = { player: string; state: "needed" | "ordered"; order: string | null; amount: number };
export type FamilyReminder = { familyId: string; to: string[]; lastName: string | null; tuition: TuitionLine[]; bundles: BundleLine[] };

/** Everything every family still owes, with the emails of each family login. */
export async function collectReminders(): Promise<FamilyReminder[]> {
  const db = createAdminClient();
  const [ta, ti, tp, so, fm] = await Promise.all([
    db.from("tuition_accounts").select("*"),
    db.from("tuition_installments").select("*"),
    db.from("tuition_payments").select("*"),
    db.from("store_orders").select("id,order_number,status,total_cents,user_id,created_at,items"),
    db.from("family_members").select("owner_id,member_id").order("created_at"),
  ]);
  const accounts = ((ta.data ?? []) as TuitionAccount[]).filter((a) => a.user_id);
  const bundles = bundleStates(accounts, (so.data ?? []) as BundleOrder[]);

  const emails = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Couldn't load accounts.");
    data.users.forEach((u) => u.email && emails.set(u.id, u.email));
    if (data.users.length < 1000) break;
  }

  const byFamily = new Map<string, FamilyReminder>();
  for (const a of accounts.sort((x, y) => x.player_name.localeCompare(y.player_name))) {
    const fid = a.user_id!;
    const sum = summarize(a, ((ti.data ?? []) as TuitionInstallment[]).filter((i) => i.account_id === a.id), ((tp.data ?? []) as TuitionPayment[]).filter((p) => p.account_id === a.id));
    const fam = byFamily.get(fid) ?? { familyId: fid, to: [], lastName: null, tuition: [], bundles: [] };
    // Money already sent on Venmo and waiting for staff to confirm isn't nagged about.
    const open = sum.balance - sum.pending;
    if (open > 0) fam.tuition.push({ player: a.player_name, balance: open, next: sum.next ? { label: sum.next.label, amount: sum.nextAmount, due: sum.next.due_date } : null, overdue: sum.schedule.some((i) => i.state === "overdue") });
    const b = bundles.get(a.id);
    if (b && b.state !== "paid") fam.bundles.push({ player: a.player_name, state: b.state, order: b.order?.order_number ?? null, amount: b.order?.total_cents ?? BUNDLE_PRICE_CENTS + Math.round(BUNDLE_PRICE_CENTS * TAX_RATE) });
    byFamily.set(fid, fam);
  }

  const out: FamilyReminder[] = [];
  for (const fam of byFamily.values()) {
    if (!fam.tuition.length && !fam.bundles.length) continue;
    const members = (fm.data ?? []).filter((m) => m.owner_id === fam.familyId).map((m) => emails.get(m.member_id as string));
    fam.to = [...new Set([emails.get(fam.familyId), ...members].filter((e): e is string => !!e))];
    const lasts = [...new Set([...fam.tuition, ...fam.bundles].map((x) => x.player.trim().split(/\s+/).slice(1).join(" ")).filter(Boolean))];
    fam.lastName = lasts.length === 1 ? lasts[0] : null;
    if (fam.to.length) out.push(fam);
  }
  return out;
}

/** The reminder letter, in the house email style: plain paragraphs, inline links, small green rule above the signature. */
export function reminderEmail(f: FamilyReminder) {
  const a = (href: string, t: string) => `<a href="${SITE}${href}" style="color:#0a7d08;font-weight:600;text-decoration:none;border-bottom:1px solid #9be89a">${t}</a>`;
  const paras: string[] = [`Hello ${f.lastName ? `${esc(f.lastName)} Family` : "Apex Family"},`];
  paras.push("This is your weekly reminder from Apex Academy. Here's what's still open on your family account.");
  for (const t of f.tuition) {
    const next = t.next && t.next.amount < t.balance ? ` Your next payment is ${usd(t.next.amount)}${t.next.due ? `, due ${fmtDate(t.next.due)}` : ""}.` : "";
    paras.push(`<strong>Tuition for ${esc(t.player)}:</strong> ${usd(t.balance)} remaining${t.overdue ? ", with a payment past due" : ""}.${next} You can see the full schedule and pay on Venmo from your ${a("/account/tuition", "tuition page")}.`);
  }
  for (const b of f.bundles) {
    paras.push(b.state === "needed"
      ? `<strong>Starter Bundle for ${esc(b.player)}:</strong> not ordered yet. Every rostered player needs one. Choose ${esc(b.player.split(/\s+/)[0])}'s sizes and order it from your ${a("/account/tuition#starter-bundle", "account")} (${usd(b.amount)} with tax).`
      : `<strong>Starter Bundle for ${esc(b.player)}:</strong> ordered${b.order ? ` (${b.order})` : ""}, but we haven't received the ${usd(b.amount)} Venmo payment yet. You can pay it from your ${a("/account/tuition#starter-bundle", "account")}.`);
  }
  paras.push(`If you've already sent a payment, thank you. Staff confirm Venmo payments within a day, so you can ignore this note. Questions about your balance? Just reply to this email or sign in at ${a("/signin", "apexacademy.gg/signin")}.`);

  const P = (t: string) => `<p style="margin:0 0 18px;font-family:${FONT};font-size:15px;line-height:1.65;color:#1f2328">${t}</p>`;
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#ffffff">
<div style="max-width:600px;margin:0 auto;padding:28px 20px">
  ${paras.map(P).join("")}
  <div style="margin-top:28px;padding-top:16px;border-top:2px solid #17FC13;width:64px"></div>
  <p style="margin:0;font-family:${FONT};font-size:15px;line-height:1.5;color:#1f2328">Best regards,</p>
  <p style="margin:2px 0 0;font-family:${FONT};font-size:15px;line-height:1.5;font-weight:700;color:#1f2328">Apex Academy</p>
  <p style="margin:2px 0 0;font-family:${FONT};font-size:13px;line-height:1.5;color:#6e7781">Baseball development in Boston</p>
  <p style="margin:2px 0 0;font-family:${FONT};font-size:13px;line-height:1.5"><a href="${SITE}" style="color:#0a7d08;text-decoration:none">apexacademy.gg</a> <span style="color:#c4c9cf">&nbsp;|&nbsp;</span> <a href="mailto:admin@apexacademy.gg" style="color:#0a7d08;text-decoration:none">admin@apexacademy.gg</a></p>
</div></body></html>`;
  const text = paras.map((p) => p.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")).join("\n\n")
    + `\n\nTuition and Starter Bundle: ${SITE}/account/tuition\n\nBest regards,\nApex Academy\napexacademy.gg | admin@apexacademy.gg`;
  const what = [f.tuition.length && "tuition", f.bundles.length && "Starter Bundle"].filter(Boolean).join(" and ");
  return { subject: `Weekly reminder: ${what} on your Apex account`, html, text };
}

/** The Monday a run belongs to (Boston time), so one week never sends twice. */
export function weekKey(d = new Date()) {
  const local = new Date(d.toLocaleString("en-US", { timeZone: "America/New_York" }));
  local.setDate(local.getDate() - ((local.getDay() + 6) % 7));
  return `${local.getFullYear()}-${String(local.getMonth() + 1).padStart(2, "0")}-${String(local.getDate()).padStart(2, "0")}`;
}
