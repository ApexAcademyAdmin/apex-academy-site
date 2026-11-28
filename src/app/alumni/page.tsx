"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { CONTACT } from "@/lib/constants";
import { Badge, Button, Card, Container, EmptyState, Eyebrow, PageHero, Section, SectionHeading, cn } from "@/components/ui";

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
  { slug: "lewis-matthew", name: "Matthew Lewis", level: "College", school: "UMass Dartmouth", photo: "/alumni/players/lewis-matthew.jpg" },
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

const FILTERS: ("All" | Level)[] = ["All", "Professional", "College", "Committed"];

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
        <span className="absolute left-3 top-3">
          <Badge tone={a.level === "Professional" ? "apex" : "neutral"} className="bg-ink/50 backdrop-blur-sm">
            {a.level}
          </Badge>
        </span>
      </div>
      <div className="relative -mt-6 flex flex-1 flex-col px-4 pb-4 md:px-5 md:pb-5">
        <h3 className="font-display text-body-sm font-extrabold uppercase leading-tight text-fg sm:text-h4">{a.name}</h3>
        <div className="mt-3 flex min-h-8 items-center gap-2.5 border-t border-line pt-3">
          {a.school ? (
            <>
              <LogoTile school={a.school} />
              <span className="min-w-0 font-display text-micro font-bold uppercase leading-tight text-fg-subtle">{a.school}</span>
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
  const [filter, setFilter] = useState<"All" | Level>("All");

  const grid = useMemo(() => {
    const rank: Record<Level, number> = { Professional: 0, College: 1, Committed: 2 };
    const last = (n: string) => n.trim().split(/\s+/).slice(-1)[0].toLowerCase();
    const sorted = [...ALUMNI].sort((a, b) => rank[a.level] - rank[b.level] || last(a.name).localeCompare(last(b.name)));
    return filter === "All" ? sorted : sorted.filter((a) => a.level === filter);
  }, [filter]);

  const featured = ALUMNI.find((a) => a.level === "Professional")!;

  // Commitment wall — unique schools/programs with player counts
  const wall = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of ALUMNI) if (a.school) counts[a.school] = (counts[a.school] || 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, []);

  return (
    <main>
      {/* ══════════ HERO + LOGO STRIP ══════════ */}
      <PageHero
        breadcrumb={false}
        eyebrow="The Next Level"
        title="Apex Academy"
        accent="Alumni"
        below={
          <Container>
            <ul className="grid list-none grid-cols-5 border-x border-line sm:grid-cols-7 lg:grid-cols-14">
              {wall.map(([school]) => (
                <li key={school} className="flex h-20 items-center justify-center border-b border-r border-line last:border-r-0 lg:border-b-0 md:h-24">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={LOGO[school]} alt={`${school} logo`} className="max-h-10 max-w-10 object-contain transition-transform duration-(--dur-base) ease-apex hover:scale-110 md:max-h-11 md:max-w-11" />
                </li>
              ))}
            </ul>
          </Container>
        }
      />

      {/* ══════════ FEATURED — PROFESSIONAL ══════════ */}
      <Section>
        <Eyebrow className="mb-5">Featured</Eyebrow>
        <div className="reveal relative grid overflow-hidden rounded-apex border border-apex/40 bg-[linear-gradient(120deg,rgb(23_252_19/0.08),var(--color-surface)_45%)] shadow-card sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="relative border-b border-apex/25 sm:border-b-0 sm:border-r">
            <Headshot photo={featured.photo} name={featured.name} className="sm:h-full sm:aspect-auto sm:min-h-80" />
          </div>
          <div className="relative flex flex-col justify-center gap-5 p-6 md:p-10">
            {featured.school && LOGO[featured.school] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={LOGO[featured.school]} alt="" aria-hidden className="pointer-events-none absolute -right-6 top-1/2 hidden w-64 -translate-y-1/2 opacity-[0.06] md:block" />
            )}
            <Badge className="self-start">Professional</Badge>
            <h2 className="text-h1 font-extrabold uppercase">{featured.name}</h2>
            <p className="max-w-[52ch] text-body text-fg-muted">Signed professionally out of high school — the first Apex Academy athlete to reach affiliated professional baseball.</p>
            <div className="flex items-center gap-3 border-t border-line pt-5">
              <LogoTile school={featured.school} size="md" />
              <span className="font-display text-body-sm font-extrabold uppercase text-fg">{featured.school}</span>
            </div>
          </div>
        </div>
      </Section>

      {/* ══════════ ALUMNI GRID ══════════ */}
      <Section divider>
        <div className="mb-8 flex flex-col gap-6 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow className="mb-3">The Roster of Alumni</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Where They <span className="accent-text">Play</span>
            </h2>
          </div>
          {/* Filters — segmented control */}
          <div role="group" aria-label="Filter alumni" className="grid grid-cols-2 gap-1 rounded-apex border border-line bg-surface p-1 shadow-card sm:flex sm:self-start md:self-auto">
            {FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  aria-pressed={active}
                  className={cn(
                    "group relative isolate min-h-11 cursor-pointer px-4 font-display text-label font-bold uppercase transition-colors duration-(--dur-fast) ease-apex focus-visible:outline-none",
                    active ? "text-ink" : "text-fg-subtle hover:text-fg",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "slant absolute inset-y-0 inset-x-1 -z-10 rounded-apex transition-[background-color,opacity] duration-(--dur-base) ease-apex",
                      "group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-apex",
                      active ? "bg-apex" : "bg-transparent group-hover:bg-white/[0.05]",
                    )}
                  />
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <ul className="grid list-none grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {grid.map((a) => (
            <li key={a.slug} className="reveal">
              <AlumCard a={a} />
            </li>
          ))}
        </ul>
        {grid.length === 0 && <EmptyState compact>No alumni in this category yet.</EmptyState>}
      </Section>

      {/* ══════════ COLLEGE COMMITMENT WALL ══════════ */}
      <Section tone="glow" divider>
        <div className="reveal">
          <SectionHeading
            align="split"
            eyebrow="Commitment Wall"
            title="Programs"
            accent="Represented"
            intro={<p>Apex athletes have advanced to programs across NCAA, NJCAA, and professional baseball.</p>}
          />
        </div>
        <ul className="grid list-none grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {wall.map(([school, count]) => (
            <li key={school} className="reveal">
              <Card padding="sm" className="flex h-full items-center gap-4 border-l-2 border-l-apex">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-apex border border-line bg-ink">
                  <LogoTile school={school} size="md" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-label font-extrabold uppercase leading-tight text-fg">{school}</div>
                  <div className="mt-1 text-body-sm text-fg-subtle">{count} {count > 1 ? "players" : "player"}</div>
                </div>
              </Card>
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
