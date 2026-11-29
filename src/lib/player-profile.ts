/** Player profile fields, grouped for the form. Keys match public.player_profiles columns. */
export type ProfileField = { key: string; label: string; group: string; type?: "text" | "select" | "url" | "date"; options?: string[]; placeholder?: string };

export const PROFILE_FIELDS: ProfileField[] = [
  { key: "first_name", label: "First Name", group: "Player" },
  { key: "last_name", label: "Last Name", group: "Player" },
  { key: "graduation_year", label: "Grad Year", group: "Player", type: "select", options: ["2026", "2027", "2028", "2029", "2030", "2031", "2032", "2033"] },
  { key: "school", label: "School", group: "Player" },
  { key: "city", label: "Hometown", group: "Player" },
  { key: "jersey_number", label: "Jersey #", group: "Player" },
  { key: "primary_position", label: "Primary Position", group: "Baseball", type: "select", options: ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "UT"] },
  { key: "secondary_position", label: "Secondary Position", group: "Baseball", type: "select", options: ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF", "UT"] },
  { key: "bats", label: "Bats", group: "Baseball", type: "select", options: ["R", "L", "S"] },
  { key: "throws", label: "Throws", group: "Baseball", type: "select", options: ["R", "L"] },
  { key: "height", label: "Height", group: "Baseball", placeholder: "5'11\"" },
  { key: "weight", label: "Weight", group: "Baseball", placeholder: "175 lbs" },
  { key: "exit_velocity", label: "Exit Velo (mph)", group: "Metrics" },
  { key: "pitching_velocity", label: "Pitching Velo (mph)", group: "Metrics" },
  { key: "sixty_yard", label: "60 Yard (sec)", group: "Metrics" },
  { key: "pop_time", label: "Pop Time (sec)", group: "Metrics" },
  { key: "gpa", label: "GPA", group: "Academics & Media" },
  { key: "highlight_url", label: "Highlight Video", group: "Academics & Media", type: "url", placeholder: "https://" },
  { key: "social_instagram", label: "Instagram", group: "Academics & Media", placeholder: "@handle" },
];
