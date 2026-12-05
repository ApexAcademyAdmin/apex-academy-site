import { weekdayOf } from "@/lib/time";

/*
 * ═══════════════════════════════════════════════════════════════
 *  APEX PROGRAM CALENDAR — edit this block to update /schedule.
 *  Practices, games and meetings for the Apex teams.
 *  Dates "YYYY-MM-DD", times "HH:mm" (24h, Boston time).
 *  Team ids: "10u" | "12u" | "14u" | "prospects" | "premier",
 *  or "all" for program-wide entries (e.g. a parent meeting).
 * ═══════════════════════════════════════════════════════════════
 */

export type TeamId = "10u" | "12u" | "14u" | "prospects" | "premier" | "all";
export type EntryType = "practice" | "game" | "meeting";

/**
 * Weekly recurring entries (practices by default, or meetings).
 * They repeat every `weekday` (0 = Sun … 6 = Sat) from `from` to `to`.
 */
export const weeklyPractices: {
  team: TeamId;
  type?: "practice" | "meeting"; // default "practice"
  title?: string;
  weekday: number;
  start?: string;
  end?: string;
  location?: string;
  from: string;
  to: string;
}[] = [
  // { team: "premier", weekday: 2, start: "18:00", end: "20:00", location: "…", from: "2027-01-05", to: "2027-03-30" },
  // Winter practices are added one at a time below (scheduleEntries) as facility time is booked.
  // Player meetings — every Wednesday, starting the week after January practices begin, through Mar 31 (time TBD: add start: "19:00" etc.)
  { team: "all", type: "meeting", title: "Player Meeting", weekday: 3, from: "2027-01-06", to: "2027-03-31" },
  // Spring program meetings — every Sunday, April through June (time TBD)
  { team: "all", type: "meeting", title: "Program Meeting", weekday: 0, from: "2027-04-01", to: "2027-06-30" },
];

/** One-off games, meetings, or extra practices. */
export const scheduleEntries: {
  date: string;
  type: EntryType;
  team: TeamId;
  title?: string;        // defaults to "Practice" / "vs {opponent}" / "Meeting"
  opponent?: string;     // games
  start?: string;
  end?: string;
  location?: string;
}[] = [
  // { date: "2027-01-12", type: "meeting", team: "all", title: "Parent Meeting", start: "19:00", location: "…" },
  // { date: "2027-04-03", type: "game", team: "premier", opponent: "…", start: "13:00", location: "…" },
  // Saturday Dec 12: program practice split by position (player groups to come)
  { date: "2026-12-12", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2026-12-12", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Sunday Dec 13
  { date: "2026-12-13", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2026-12-13", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Saturday Dec 19
  { date: "2026-12-19", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2026-12-19", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Sunday Dec 20
  { date: "2026-12-20", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2026-12-20", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // January: Saturday and Sunday through Jan 17, then Friday and Saturday for the last two weeks
  // Saturday Jan 2
  { date: "2027-01-02", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-02", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Sunday Jan 3
  { date: "2027-01-03", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-03", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Saturday Jan 9
  { date: "2027-01-09", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-09", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Sunday Jan 10
  { date: "2027-01-10", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-10", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Saturday Jan 16
  { date: "2027-01-16", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-16", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Sunday Jan 17
  { date: "2027-01-17", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-17", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Friday Jan 22
  { date: "2027-01-22", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-22", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Saturday Jan 23
  { date: "2027-01-23", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-23", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Friday Jan 29
  { date: "2027-01-29", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-29", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
  // Saturday Jan 30
  { date: "2027-01-30", type: "practice", team: "all", title: "Infield Practice", start: "16:00", end: "17:30", location: "Watertown Extra Innings" },
  { date: "2027-01-30", type: "practice", team: "all", title: "Outfield Practice", start: "17:30", end: "19:00", location: "Watertown Extra Innings" },
];

/** Dates with no practice (holidays, facility closures). Games/meetings on these dates still show. */
export const noPracticeDates: { date: string; name: string; team?: TeamId }[] = [];

// ─────────────────────────────────────────────────────────────

export const TEAM_LABELS: Record<TeamId, string> = {
  "10u": "10U",
  "12u": "12U",
  "14u": "14U",
  prospects: "Prospects",
  premier: "Premier",
  all: "All Teams",
};

export const TEAM_FILTERS: TeamId[] = ["all", "10u", "12u", "14u", "prospects", "premier"];

export const TYPE_LABELS: Record<EntryType, string> = { practice: "Practice", game: "Game", meeting: "Meeting" };

export type CalendarEntry = {
  date: string;
  type: EntryType;
  team: TeamId;
  title: string;
  start?: string;
  end?: string;
  location?: string;
};

const ORDER: Record<EntryType, number> = { game: 0, meeting: 1, practice: 2 };

/** Everything on the given dates, optionally for one team ("all" entries always show). */
export function entriesOn(dates: string[], team: TeamId = "all"): CalendarEntry[] {
  const forTeam = (t: TeamId) => team === "all" || t === team || t === "all";
  return dates
    .flatMap((d) => {
      const wd = weekdayOf(d);
      const practices = weeklyPractices
        .filter((p) => forTeam(p.team) && p.weekday === wd && d >= p.from && d <= p.to)
        .filter((p) => (p.type ?? "practice") !== "practice" || !noPracticeDates.some((n) => n.date === d && (!n.team || n.team === p.team || n.team === "all")))
        .map((p): CalendarEntry => {
          const type = p.type ?? "practice";
          return { date: d, type, team: p.team, title: p.title ?? TYPE_LABELS[type], start: p.start, end: p.end, location: p.location };
        });
      const oneOffs = scheduleEntries
        .filter((e) => e.date === d && forTeam(e.team))
        .map((e): CalendarEntry => ({
          date: d,
          type: e.type,
          team: e.team,
          title: e.title ?? (e.type === "game" ? (e.opponent ? `vs ${e.opponent}` : "Game") : TYPE_LABELS[e.type]),
          start: e.start,
          end: e.end,
          location: e.location,
        }));
      return [...oneOffs, ...practices];
    })
    .sort((a, b) => a.date.localeCompare(b.date) || (a.start ?? "99").localeCompare(b.start ?? "99") || ORDER[a.type] - ORDER[b.type]);
}

export function noPracticeOn(dates: string[], team: TeamId = "all") {
  return noPracticeDates.filter((n) => dates.includes(n.date) && (team === "all" || !n.team || n.team === team || n.team === "all"));
}

/** Earliest date on or after `from` that has anything scheduled (null if none). */
export function nextEntryDate(from: string, team: TeamId = "all"): string | null {
  const cursor = new Date(`${from}T12:00:00Z`);
  for (let i = 0; i < 400; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (entriesOn([key], team).length) return key;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return null;
}

/** "6:00 PM" from "18:00". */
export function clock(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** "6:00–8:00 PM" when both are PM/AM, otherwise "11:00 AM–1:00 PM". */
export function timeRange(e: { start?: string; end?: string }) {
  if (!e.start) return null;
  if (!e.end) return clock(e.start);
  const [a, b] = [clock(e.start), clock(e.end)];
  const sameHalf = a.slice(-2) === b.slice(-2);
  return sameHalf ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

/** The next `count` entries on or after `from` (YYYY-MM-DD), looking up to `days` ahead. */
export function upcomingEntries(from: string, count = 4, days = 400, team: TeamId = "all"): CalendarEntry[] {
  const out: CalendarEntry[] = [];
  const cursor = new Date(`${from}T12:00:00Z`);
  for (let i = 0; i < days && out.length < count; i++) {
    out.push(...entriesOn([cursor.toISOString().slice(0, 10)], team));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return out.slice(0, count);
}
