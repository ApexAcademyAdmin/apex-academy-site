/** Tryout evaluation fields (measured by staff at tryouts). Keys match player_profiles metric columns. */
export const EVAL_METRICS: { key: string; label: string; unit: "mph" | "sec" }[] = [
  { key: "sixty_yard", label: "60-Yard Dash", unit: "sec" },
  { key: "exit_velocity", label: "Exit Velo", unit: "mph" },
  { key: "infield_velocity", label: "Infield Velo", unit: "mph" },
  { key: "outfield_velocity", label: "Outfield Velo", unit: "mph" },
  { key: "pitching_velocity", label: "Fastball Velo", unit: "mph" },
  { key: "pop_time", label: "Pop Time", unit: "sec" },
  { key: "catcher_velocity", label: "Catcher Velo", unit: "mph" },
];

export const TEAM_OPTIONS = [
  { value: "premier", label: "Apex Premier" },
  { value: "prospects", label: "Apex Prospects" },
];

export type Evaluation = Record<string, string> & { summary?: string };
