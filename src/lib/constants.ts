// Apex Live (streaming, live scores, /live page). Off for now — flip to true to restore
// the nav link, home section, /live page, live banners and Apex Live copy everywhere.
export const LIVE_ENABLED = false;

// League: menu link + dropdown, footer link, and the League section on About.
// Off for now; league pages still work by URL. Flip to true to restore.
export const LEAGUE_ENABLED = false;

// Apex teams shown on the site. Add "14u", "12u", "10u" back as the program expands.
export const ACTIVE_TEAMS: string[] = ["prospects", "premier"];
export const isTeamActive = (id: string) => ACTIVE_TEAMS.includes(id);
const teamHrefActive = (href: string) => !href.startsWith("/teams/") || isTeamActive(href.split("/")[2]);

export type NavLink = {
  title: string;
  href: string;
  live?: boolean;
  children?: { title: string; href: string }[];
};

const ALL_NAV_LINKS: NavLink[] = [
  { title: "Home", href: "/" },
  { title: "About", href: "/about" },
  {
    title: "Teams",
    href: "/teams",
    children: [
      { title: "10U - Youth", href: "/teams/10u" },
      { title: "12U - Youth", href: "/teams/12u" },
      { title: "14U - Youth", href: "/teams/14u" },
      { title: "Prospects", href: "/teams/prospects" },
      { title: "Premier", href: "/teams/premier" },
    ],
  },
  { title: "Schedule", href: "/schedule" },
  { title: "Alumni", href: "/alumni" },
  { title: "Gallery", href: "/gallery" },
  {
    title: "League",
    href: "/league",
    children: [
      { title: "Standings", href: "/league/standings" },
      { title: "Schedule", href: "/league/schedule" },
      { title: "Results", href: "/league/results" },
      { title: "League Rules", href: "/league/rules" },
      { title: "Field Locations", href: "/league/fields" },
      { title: "Submit Result", href: "/league/submit-result" },
      { title: "Prospect Games", href: "/league/showcase" },
      { title: "Awards & Banquet", href: "/league/banquet" },
      { title: "Register Team", href: "/league/register" },
    ],
  },
  { title: "Store", href: "/shop" },
  { title: "Apex Live", href: "/live", live: true },
];

export const NAV_LINKS: NavLink[] = ALL_NAV_LINKS.filter(
  (n) => (LIVE_ENABLED || !n.live) && (LEAGUE_ENABLED || n.href !== "/league"),
).map((n) => (n.children ? { ...n, children: n.children.filter((c) => teamHrefActive(c.href)) } : n));

/** Keep only pathway/list items that point at an active team (non-team links always stay). */
export function activeTeamItems<T extends { href: string }>(items: T[]): T[] {
  return items.filter((i) => teamHrefActive(i.href));
}

/** Google sign-in button: turn on once the Google provider is enabled in Supabase. */
export const GOOGLE_AUTH_ENABLED = false;

/** Store payments: customers pay the program's Venmo with the order number in the note. */
export const VENMO = {
  handle: "apex-baseball",
  profile: "https://venmo.com/u/apex-baseball",
  /** Opens Venmo (app on phones) with recipient, amount and note filled in. */
  payLink: (totalCents: number, note: string) =>
    `https://venmo.com/apex-baseball?txn=pay&amount=${(totalCents / 100).toFixed(2)}&note=${encodeURIComponent(note)}`,
} as const;

export const CONTACT = {
  email: "admin@apexacademy.gg",
  location: "Boston, Massachusetts",
  instagram: "https://www.instagram.com/apexacademybb",
  instagramHandle: "@apexacademybb",
  twitter: "https://x.com/apexacademybb",
  twitterHandle: "@apexacademybb",
} as const;

// League age groups offered for town-team registration. Centralized so the
// list can be adjusted in one place, and later moved to an admin-editable
// setting. (Separate from the Apex travel program.)
export const AGE_GROUPS = [
  "10U", "12U", "14U", "16U", "18U",
] as const;

// Each age group runs two conferences (competitive tier) — think Varsity vs JV.
// Stored in the teams.division column.
export const CONFERENCES = [
  { value: "Premier", desc: "Competitive conference" },
  { value: "Prospect", desc: "Development conference" },
] as const;

// Team registration review lifecycle.
export type TeamStatus = "pending_review" | "needs_info" | "approved" | "rejected" | "published";

export const TEAM_STATUS_META: Record<TeamStatus, { label: string; tone: "amber" | "blue" | "green" | "red" | "orange" }> = {
  pending_review: { label: "Pending Review", tone: "amber" },
  needs_info:     { label: "Needs Info",     tone: "orange" },
  approved:       { label: "Approved",       tone: "blue" },
  rejected:       { label: "Rejected",       tone: "red" },
  published:      { label: "Published",      tone: "green" },
};
