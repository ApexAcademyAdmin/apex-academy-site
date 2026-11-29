/** Apex Academy alumni — single source for the Alumni page and the home page. */

export type Level = "Professional" | "College" | "Committed";
export type Alum = {
  slug: string;
  name: string;
  level: Level;
  school?: string;  // primary / highest-level school (key into LOGO); omitted = announcement pending
  photo?: string;   // /alumni/players/<slug>.jpg — omitted falls back to monogram
};

// Exact school name -> standardized logo asset
export const LOGO: Record<string, string> = {
  "Wheaton College": "/alumni/logos/wheaton.png",
  "Swarthmore College": "/alumni/logos/swarthmore.png",
  "UMass Boston": "/alumni/logos/umass-boston.png",
  "Wentworth Institute of Technology": "/alumni/logos/wentworth.png",
  "Saint Michael's College": "/alumni/logos/saint-michaels.png",
  "Haverford College": "/alumni/logos/haverford.png",
  "UMass Dartmouth": "/alumni/logos/umass-dartmouth.png",
  "Bunker Hill Community College": "/alumni/logos/bunker-hill.png",
  "Dickinson College": "/alumni/logos/dickinson.png",
  "Salem State University": "/alumni/logos/salem-state.png",
  "Ithaca College": "/alumni/logos/ithaca.png",
  "Salisbury University": "/alumni/logos/salisbury.png",
  "Northern Essex Community College": "/alumni/logos/northern-essex.png",
  "Los Angeles Dodgers": "/alumni/logos/dodgers.png",
};

export const ALUMNI: Alum[] = [
  { slug: "oliveira-christian", name: "Christian Oliveira", level: "Professional", school: "Los Angeles Dodgers", photo: "/alumni/players/oliveira-christian.jpg" },
  { slug: "born-ian", name: "Ian Born", level: "College", school: "Swarthmore College", photo: "/alumni/players/born-ian.jpg" },
  { slug: "clark-kevin", name: "Kevin Clark", level: "College", school: "UMass Boston", photo: "/alumni/players/clark-kevin.jpg" },
  { slug: "cummings-kyle", name: "Kyle Cummings", level: "College", school: "UMass Boston", photo: "/alumni/players/cummings-kyle.jpg" },
  { slug: "figueroa-christian", name: "Christian Figueroa", level: "College", school: "Wentworth Institute of Technology", photo: "/alumni/players/figueroa-christian.jpg" },
  { slug: "flaherty-cameron", name: "Cameron Flaherty", level: "College", school: "Saint Michael's College", photo: "/alumni/players/flaherty-cameron.jpg" },
  { slug: "lewis-matthew", name: "Matthew Lewis", level: "College", school: "Bunker Hill Community College", photo: "/alumni/players/lewis-matthew.jpg" },
  { slug: "mcmahon-brandon", name: "Brandon McMahon", level: "College", school: "Salem State University", photo: "/alumni/players/mcmahon-brandon.jpg" },
  { slug: "osullivan-aidan", name: "Aidan O'Sullivan", level: "College", school: "Haverford College", photo: "/alumni/players/osullivan-aidan.jpg" },
  { slug: "sack-brendan", name: "Brendan Sack", level: "College", school: "Bunker Hill Community College", photo: "/alumni/players/sack-brendan.jpg" },
  { slug: "brienze-joseph", name: "Joseph Brienze", level: "College", school: "Bunker Hill Community College" },
  { slug: "salerno-max", name: "Max Salerno", level: "College", school: "Ithaca College", photo: "/alumni/players/salerno-max.jpg" },
  { slug: "seeley-conner", name: "Conner Seeley", level: "College", school: "Salisbury University", photo: "/alumni/players/seeley-conner.jpg" },
  { slug: "sullivan-seth", name: "Seth Sullivan", level: "College", school: "Salem State University", photo: "/alumni/players/sullivan-seth.jpg" },
  { slug: "valente-tyler", name: "Tyler Valente", level: "College", school: "Northern Essex Community College" },
  { slug: "rojas-cruz-joel", name: "Joel Rojas Cruz", level: "College", school: "UMass Boston" },
  { slug: "alexandrov-stefan", name: "Stefan Alexandrov", level: "Committed", school: "Wheaton College" },
  { slug: "henke-oliver", name: "Oliver Henke", level: "Committed", school: "Swarthmore College" },
  { slug: "mariani-matthew", name: "Matthew Mariani", level: "Committed", school: "Dickinson College" },
];


const RANK: Record<Level, number> = { Professional: 0, College: 1, Committed: 2 };
const lastName = (n: string) => n.trim().split(/\s+/).slice(-1)[0].toLowerCase();

/** Pro first, then college, then committed; last name within each. */
export function sortedAlumni(list: Alum[] = ALUMNI): Alum[] {
  return [...list].sort((a, b) => RANK[a.level] - RANK[b.level] || lastName(a.name).localeCompare(lastName(b.name)));
}
