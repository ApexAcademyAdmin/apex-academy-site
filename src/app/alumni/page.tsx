"use client";

import { useMemo } from "react";
import Image from "next/image";
import { CONTACT } from "@/lib/constants";
import { Button, Card, Eyebrow, PageHero, Section, cn } from "@/components/ui";

type Level = "Professional" | "College" | "Committed";
type Alum = {
  slug: string;
  name: string;
  level: Level;
  school?: string;  // primary / highest-level school (key into LOGO); omitted = announcement pending
  photo?: string;   // /alumni/players/<slug>.jpg — omitted falls back to monogram
};

// Exact school name -> standardized logo asset
const LOGO: Record<string, string> = {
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

const ALUMNI: Alum[] = [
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

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

/* Standardized logo — sized consistently, sitting on the dark surface */
function LogoTile({ school, size = "sm" }: { school?: string; size?: "sm" | "md" | "lg" }) {
  const src = school ? LOGO[school] : undefined;
  if (!src) return null;
  const box = { sm: "size-6", md: "size-8", lg: "size-11" }[size];
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", box)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`${school} logo`} className="max-h-full max-w-full object-contain" />
    </span>
  );
}

/* Uniform headshot — identical aspect, crop, and fallback for every player */
function Headshot({ photo, name, className }: { photo?: string; name: string; className?: string }) {
  return (
    <div className={cn("relative aspect-[4/5] w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,var(--color-raised),var(--color-ink)_75%)]", className)}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={name}
          loading="lazy"
          className="size-full object-cover object-top transition-transform duration-(--dur-slow) ease-apex group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          <Image src="/logos/a-mark-sm.png" alt="" width={96} height={96} aria-hidden className="absolute w-1/2 opacity-[0.06] grayscale" />
          <span className="relative font-display text-h1 font-extrabold text-apex/40">{initials(name)}</span>
        </div>
      )}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
    </div>
  );
}

function AlumCard({ a }: { a: Alum }) {
  return (
    <Card padding="sm" className="group flex h-full flex-col !p-0 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-apex/50 hover:shadow-card-hover">
      <div className="relative">
        <Headshot photo={a.photo} name={a.name} />
      </div>
      <div className="relative -mt-6 flex flex-1 flex-col px-4 pb-4 md:px-5 md:pb-5">
        <h3 className="font-display text-body-sm font-extrabold uppercase leading-tight text-fg sm:text-h4">{a.name}</h3>
        <div className="mt-3 flex min-h-11 items-center gap-3 border-t border-line pt-3">
          {a.school ? (
            <>
              <span className="contents sm:hidden"><LogoTile school={a.school} /></span><span className="hidden sm:contents"><LogoTile school={a.school} size="md" /></span>
              <span className="min-w-0 font-display text-micro font-bold uppercase leading-tight tracking-[0.04em] text-fg-muted sm:text-label sm:tracking-[0.1em]">{a.school}</span>
            </>
          ) : (
            <span className="font-display text-micro font-bold uppercase leading-tight text-apex">Coming Soon</span>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function AlumniPage() {
  const grid = useMemo(() => {
    const rank: Record<Level, number> = { Professional: 0, College: 1, Committed: 2 };
    const last = (n: string) => n.trim().split(/\s+/).slice(-1)[0].toLowerCase();
    return [...ALUMNI].sort((a, b) => rank[a.level] - rank[b.level] || last(a.name).localeCompare(last(b.name)));
  }, []);


  return (
    <main>
      {/* ══════════ HERO + LOGO STRIP ══════════ */}
      <PageHero
        breadcrumb={false}
        eyebrow="The Next Level"
        title="Apex Academy"
        accent="Alumni"
      />

      {/* ══════════ ALUMNI GRID ══════════ */}
      <Section>
        <div className="mb-8 md:mb-10">
          <div>
            <Eyebrow className="mb-3">The Roster of Alumni</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Where They <span className="accent-text">Play</span>
            </h2>
          </div>
        </div>

        <ul className="grid list-none grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {grid.map((a) => (
            <li key={a.slug} className="reveal">
              <AlumCard a={a} />
            </li>
          ))}
        </ul>
      </Section>

      {/* ══════════ CTA ══════════ */}
      <Section divider>
        <div className="reveal relative overflow-hidden rounded-apex border border-line bg-[linear-gradient(110deg,var(--color-raised),var(--color-surface)_60%)] p-6 shadow-card md:p-10">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_120%_at_100%_50%,rgb(23_252_19/0.10),transparent_70%)]" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-h2 font-extrabold uppercase">
                Be <span className="accent-text">Next</span>
              </h3>
              <p className="mt-2 max-w-[48ch] text-body text-fg-muted">Development creates opportunity. Your path to the next level starts at Apex.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button href="/join" size="lg">Register</Button>
              <Button href={CONTACT.instagram} variant="outline" size="lg" external>{CONTACT.instagramHandle}</Button>
            </div>
          </div>
        </div>
      </Section>
    </main>
  );
}
