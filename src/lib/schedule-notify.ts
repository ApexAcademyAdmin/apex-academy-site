import { createAdminClient } from "@/lib/supabase/admin";
import { scheduleEntries, weeklyPractices, timeRange, TYPE_LABELS, TEAM_LABELS, type TeamId, type EntryType } from "@/lib/schedule";
import { dateKey, longDay } from "@/lib/time";
import { signatureHtml, signatureText } from "@/lib/letter";

/**
 * Calendar update emails. Every calendar entry has a stable key; any upcoming entry whose key isn't in
 * schedule_notices yet is new, and families get one letter listing everything new. The first run with an empty
 * table records what's already on the calendar without emailing.
 */

const SITE = "https://apexacademy.gg";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export type Notice = {
  key: string;
  sort: string;           // date (or series start) for ordering
  type: EntryType;
  team: TeamId;
  title: string;
  when: string;           // "Saturday, December 26" or "Every Wednesday, Jan 1 – Mar 31"
  time: string | null;
  location?: string;
};

const short = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Everything on the calendar from today on, with its key. */
export function upcomingNotices(today = dateKey(new Date())): Notice[] {
  const one: Notice[] = scheduleEntries
    .filter((e) => e.date >= today)
    .map((e) => {
      const title = e.title ?? (e.type === "game" ? (e.opponent ? `vs ${e.opponent}` : "Game") : TYPE_LABELS[e.type]);
      return { key: ["one", e.date, e.type, e.team, title, e.start ?? "", e.end ?? "", e.location ?? ""].join("|"), sort: e.date, type: e.type, team: e.team, title, when: longDay(e.date), time: timeRange(e), location: e.location };
    });
  const weekly: Notice[] = weeklyPractices
    .filter((p) => p.to >= today)
    .map((p) => {
      const type = p.type ?? "practice";
      const title = p.title ?? TYPE_LABELS[type];
      return { key: ["weekly", p.weekday, type, p.team, title, p.start ?? "", p.end ?? "", p.location ?? "", p.from, p.to].join("|"), sort: p.from, type, team: p.team, title, when: `Every ${WEEKDAYS[p.weekday]}, ${short(p.from)} – ${short(p.to)}`, time: timeRange(p), location: p.location };
    });
  return [...one, ...weekly].sort((a, b) => a.sort.localeCompare(b.sort) || (a.time ?? "").localeCompare(b.time ?? ""));
}

/** Every family login (each parent's own email), one entry per address. */
export async function familyEmails(): Promise<string[]> {
  const db = createAdminClient();
  const [ta, fm] = await Promise.all([db.from("tuition_accounts").select("user_id"), db.from("family_members").select("owner_id,member_id")]);
  const owners = new Set((ta.data ?? []).map((a) => a.user_id as string | null).filter((x): x is string => !!x));
  const ids = new Set(owners);
  for (const m of fm.data ?? []) if (owners.has(m.owner_id as string)) ids.add(m.member_id as string);

  const out = new Set<string>();
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Couldn't load accounts.");
    for (const u of data.users) if (u.email && ids.has(u.id) && !u.email.toLowerCase().endsWith("@apexacademy.gg")) out.add(u.email.toLowerCase());
    if (data.users.length < 1000) break;
  }
  // Extra addresses that get every family email (kept in env, not in the code).
  for (const e of (process.env.FAMILY_EMAIL_CC ?? "").split(",")) if (e.trim()) out.add(e.trim().toLowerCase());
  return [...out];
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** "2 practices added", "1 practice and 1 game added". */
function headline(items: Notice[]) {
  const counts = (["practice", "game", "meeting"] as EntryType[]).map((t) => [t, items.filter((i) => i.type === t).length] as const).filter(([, n]) => n);
  const parts = counts.map(([t, n]) => plural(n, TYPE_LABELS[t].toLowerCase()));
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
}

/** The letter, in the house style: plain paragraphs, inline links, Gary's signature. */
export function scheduleEmail(items: Notice[]) {
  const link = (href: string, t: string) => `<a href="${href}" style="color:#0a7d08;font-weight:600;text-decoration:none;border-bottom:1px solid #9be89a">${t}</a>`;
  const P = (t: string) => `<p style="margin:0 0 18px;font-family:${FONT};font-size:15px;line-height:1.65;color:#1f2328">${t}</p>`;
  const dates = [...new Set(items.filter((i) => !i.key.startsWith("weekly")).map((i) => i.when))];
  const what = headline(items);
  const subject = dates.length === 1 && items.every((i) => !i.key.startsWith("weekly"))
    ? `Schedule update: ${what} on ${dates[0]}`
    : `Schedule update: ${what} added to the calendar`;

  // Group by day so a split session (infield, then outfield) reads as one day.
  const groups = new Map<string, Notice[]>();
  for (const i of items) groups.set(i.when, [...(groups.get(i.when) ?? []), i]);

  const block = [...groups.entries()].map(([when, list]) => {
    const rows = list.map((i) => {
      const team = i.team === "all" ? "" : ` (${TEAM_LABELS[i.team]})`;
      const where = i.location ? ` · ${link(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(i.location)}`, esc(i.location))}` : "";
      return `<li style="margin:0 0 4px"><strong>${esc(i.title)}</strong>${team}${i.time ? `, ${i.time}` : ""}${where}</li>`;
    }).join("");
    return `<p style="margin:0 0 6px;font-family:${FONT};font-size:15px;line-height:1.5;font-weight:700;color:#000">${esc(when)}</p>
<ul style="margin:0 0 18px;padding-left:22px;font-family:${FONT};font-size:15px;line-height:1.65;color:#1f2328">${rows}</ul>`;
  }).join("");

  const intro = `We've added the following to the ${link(`${SITE}/schedule`, "program calendar")}:`;
  const outro = `All times are Eastern. The full schedule, with directions to each location, is always on the ${link(`${SITE}/schedule`, "schedule page")}. If your player can't make a session, please ${link("mailto:admin@apexacademy.gg", "let me know")}.`;
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#ffffff">
<div style="max-width:600px;margin:0 auto;padding:28px 20px">
  ${P("Hello Apex Families,")}${P(intro)}${block}${P(outro)}
  ${signatureHtml()}
</div></body></html>`;

  const textBlock = [...groups.entries()].map(([when, list]) => `${when}\n${list.map((i) => `  - ${i.title}${i.team === "all" ? "" : ` (${TEAM_LABELS[i.team]})`}${i.time ? `, ${i.time}` : ""}${i.location ? ` · ${i.location}` : ""}`).join("\n")}`).join("\n\n");
  const text = `Hello Apex Families,\n\nWe've added the following to the program calendar (${SITE}/schedule):\n\n${textBlock}\n\nAll times are Eastern. The full schedule, with directions to each location, is always at ${SITE}/schedule. If your player can't make a session, please let me know at admin@apexacademy.gg.\n\n${signatureText}`;
  return { subject, html, text };
}
