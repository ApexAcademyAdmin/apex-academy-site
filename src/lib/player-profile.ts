/**
 * Player profile — the fields college recruiters look for (the Prep Baseball Report / Perfect Game
 * player-page standard), kept lean. Keys match public.player_profiles columns.
 * Metrics are position-aware: each one only applies to the positions a coach measures it for.
 */
export type ProfileValues = Record<string, string>;
export type ProfileField = {
  key: string;
  label: string;
  group: "Player" | "Baseball" | "Metrics" | "Academics" | "Recruiting" | "Media";
  type?: "text" | "select" | "url";
  options?: { value: string; label: string }[] | string[];
  placeholder?: string;
  hint?: string;
  /** not counted toward completion */
  optional?: boolean;
  /** only shown/used when this returns true */
  when?: (v: ProfileValues) => boolean;
  /** short label for the profile card */
  short?: string;
};

export const POSITIONS = ["RHP", "LHP", "C", "1B", "2B", "SS", "3B", "LF", "CF", "RF", "OF", "UTIL"];
const IF = ["1B", "2B", "SS", "3B", "UTIL"];
const OF = ["LF", "CF", "RF", "OF", "UTIL"];
const PITCH = ["RHP", "LHP"];

const positions = (v: ProfileValues) => [v.primary_position, v.secondary_position].filter(Boolean);
export const isPitcher = (v: ProfileValues) => positions(v).some((p) => PITCH.includes(p));
export const isCatcher = (v: ProfileValues) => positions(v).includes("C");
export const isInfielder = (v: ProfileValues) => positions(v).some((p) => IF.includes(p));
export const isOutfielder = (v: ProfileValues) => positions(v).some((p) => OF.includes(p));
/** two-way or position player — anyone who hits */
export const isHitter = (v: ProfileValues) => positions(v).some((p) => !PITCH.includes(p));

const year = new Date().getFullYear();
export const PROFILE_FIELDS: ProfileField[] = [
  // Player
  { key: "apex_team", label: "Apex Team", group: "Player", type: "select", options: [{ value: "premier", label: "Apex Premier" }, { value: "prospects", label: "Apex Prospects" }], hint: "Your profile appears on this team's roster" },
  { key: "first_name", label: "First Name", group: "Player" },
  { key: "last_name", label: "Last Name", group: "Player" },
  { key: "graduation_year", label: "Grad Year", short: "Class", group: "Player", type: "select", options: Array.from({ length: 8 }, (_, i) => String(year + i)) },
  { key: "school", label: "High School", group: "Player" },
  { key: "city", label: "Hometown", group: "Player" },
  { key: "state", label: "State", group: "Player", placeholder: "MA" },
  { key: "jersey_number", label: "Jersey #", short: "#", group: "Player", placeholder: "12", optional: true },

  // Baseball
  { key: "primary_position", label: "Primary Position", short: "Pos", group: "Baseball", type: "select", options: POSITIONS },
  { key: "secondary_position", label: "Secondary Position", group: "Baseball", type: "select", options: POSITIONS, optional: true },
  { key: "bats", label: "Bats", group: "Baseball", type: "select", options: [{ value: "R", label: "Right" }, { value: "L", label: "Left" }, { value: "S", label: "Switch" }] },
  { key: "throws", label: "Throws", group: "Baseball", type: "select", options: [{ value: "R", label: "Right" }, { value: "L", label: "Left" }] },
  { key: "height", label: "Height", short: "Ht", group: "Baseball", placeholder: `6'1"` },
  { key: "weight", label: "Weight (lbs)", short: "Wt", group: "Baseball", placeholder: "185" },

  // Metrics — position-aware, the numbers colleges ask for
  { key: "pitching_velocity", label: "Fastball Velo (mph)", short: "FB", group: "Metrics", placeholder: "84", hint: "Top fastball velocity", when: isPitcher },
  { key: "sixty_yard", label: "60-Yard Dash (sec)", short: "60", group: "Metrics", placeholder: "7.10", when: isHitter },
  { key: "exit_velocity", label: "Exit Velo (mph)", short: "EV", group: "Metrics", placeholder: "90", hint: "Max exit velocity", when: isHitter },
  { key: "infield_velocity", label: "Infield Velo (mph)", short: "IF", group: "Metrics", placeholder: "80", hint: "Across-the-diamond throw", when: isInfielder },
  { key: "outfield_velocity", label: "Outfield Velo (mph)", short: "OF", group: "Metrics", placeholder: "85", hint: "Crow-hop throw", when: isOutfielder },
  { key: "pop_time", label: "Pop Time (sec)", short: "Pop", group: "Metrics", placeholder: "2.05", hint: "Catch to 2B", when: isCatcher },
  { key: "catcher_velocity", label: "Catcher Velo (mph)", short: "C", group: "Metrics", placeholder: "76", hint: "Throw to 2B from the crouch", when: isCatcher },

  // Academics
  { key: "gpa", label: "GPA", group: "Academics", placeholder: "3.6" },
  { key: "sat_score", label: "SAT", group: "Academics", optional: true },
  { key: "act_score", label: "ACT", group: "Academics", optional: true },

  // Recruiting
  { key: "recruiting_status", label: "Status", group: "Recruiting", type: "select", options: [{ value: "uncommitted", label: "Uncommitted" }, { value: "committed", label: "Committed" }, { value: "signed", label: "Signed" }] },
  { key: "committed_school", label: "College", group: "Recruiting", when: (v) => v.recruiting_status === "committed" || v.recruiting_status === "signed" },

  // Media
  { key: "highlight_url", label: "Highlight Video", group: "Media", type: "url", placeholder: "https://youtube.com/…", hint: "YouTube or Vimeo links play right on your profile" },
  { key: "social_instagram", label: "Instagram", group: "Media", placeholder: "@handle", optional: true },
  { key: "social_twitter", label: "X / Twitter", group: "Media", placeholder: "@handle", optional: true },
];

export const PROFILE_GROUPS = ["Player", "Baseball", "Metrics", "Academics", "Recruiting", "Media"] as const;

/** Fields that apply to this player (position-aware). */
export const activeFields = (v: ProfileValues) => PROFILE_FIELDS.filter((f) => !f.when || f.when(v));

/** Completion % over required fields that apply to this player. */
export function profileCompletion(v: ProfileValues) {
  const req = activeFields(v).filter((f) => !f.optional);
  return Math.round((req.filter((f) => String(v[f.key] ?? "").trim()).length / req.length) * 100);
}

export const optionLabel = (f: ProfileField, value: string) => {
  const o = (f.options ?? []).find((x) => (typeof x === "string" ? x : x.value) === value);
  return typeof o === "string" ? o : o?.label ?? value;
};

export const TEAM_LABEL: Record<string, string> = { premier: "Apex Premier", prospects: "Apex Prospects", "14u": "Apex 14U", "12u": "Apex 12U", "10u": "Apex 10U" };

/** Turn a player_profiles row into form/card values. */
export const toValues = (row: Record<string, unknown> | null | undefined): ProfileValues =>
  Object.fromEntries(PROFILE_FIELDS.map((f) => [f.key, row?.[f.key] != null ? String(row[f.key]) : ""]));
