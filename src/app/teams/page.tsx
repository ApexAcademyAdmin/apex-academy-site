import type { CSSProperties } from "react";
import Link from "next/link";
import { Button, Card, CardArrow, Eyebrow, PageHero, Section, SectionHeading, cn } from "@/components/ui";
import { activeTeamItems, isTeamActive } from "@/lib/constants";

const TEAMS = [
  { id: "premier", age: "Premier", name: "Apex Premier", tagline: "The Flagship", desc: "The highest level of competition within the organization. College-ready athletes competing against elite competition throughout New England and beyond.", focus: ["Recruiting Exposure", "National Events", "Advanced Development", "College Preparation"] },
  { id: "prospects", age: "Prospects", name: "Apex Prospects", tagline: "Next Up", desc: "High-level competition for athletes preparing to transition into showcase baseball and advanced recruiting opportunities.", focus: ["Exposure Preparation", "Advanced Skill Development", "Recruiting Readiness"] },
  { id: "14u", age: "14U", name: "Apex 14U", tagline: "The Bridge", desc: "The bridge between youth baseball and advanced competition. Players begin preparing for larger fields, increased game speed, and higher expectations.", focus: ["Baseball IQ", "Positional Development", "Physical Preparation"] },
  { id: "12u", age: "12U", name: "Apex 12U", tagline: "Building Habits", desc: "Building complete players through fundamentals, competition, and structured development.", focus: ["Skill Development", "Position Training", "Athletic Foundations"] },
  { id: "10u", age: "10U", name: "Apex 10U", tagline: "Day One", desc: "Introducing players to competitive baseball while building confidence, athleticism, and a love for the game.", focus: ["Fundamentals", "Athletic Movement", "Positive Experiences"] },
];

const PATHWAY = [
  { label: "10U", sub: "Foundation", href: "/teams/10u" },
  { label: "12U", sub: "Development", href: "/teams/12u" },
  { label: "14U", sub: "Transition", href: "/teams/14u" },
  { label: "Prospects", sub: "Preparation", href: "/teams/prospects" },
  { label: "Premier", sub: "Competition", href: "/teams/premier" },
  { label: "College", sub: "Next Level", href: "/alumni", dest: true },
];

const PHILOSOPHY = [
  { title: "One System", desc: "Every team follows the same development framework — training methodology, practice structure, and coaching approach are consistent across all age groups." },
  { title: "Position Development", desc: "Players are developed at positions that align with their long-term trajectory, not just where the team needs them today." },
  { title: "Recruiting Preparation", desc: "From player profiles to verified metrics to college coach exposure, the recruiting process begins before players realize it." },
];

export default function TeamsPage() {
  const steps = activeTeamItems(PATHWAY);

  return (
    <main>
      {/* ══════════ HEADER ══════════ */}
      <PageHero
        current="Teams"
        title="Our"
        accent="Teams"
        intro={
          <p>
            Five teams. One development system. One standard. From first-time travel players to college-bound athletes, every Apex team follows the same commitment to development, competition, and opportunity.
          </p>
        }
      />

      {/* ══════════ THE PATHWAY ══════════ */}
      <Section>
        <div className="reveal">
          <SectionHeading
            eyebrow="Player Development"
            title="The"
            accent="Pathway"
            intro={<p>Every player enters the system at the level that fits their development — and the goal is always the same: prepare them for the next one.</p>}
          />
        </div>

        {/* Joined steps — one panel, thin dividers, climbing toward College */}
        <ol
          className="reveal grid list-none overflow-hidden rounded-apex border border-line bg-surface shadow-card max-md:divide-y max-md:divide-line md:grid-cols-[repeat(var(--steps),minmax(0,1fr))] md:divide-x md:divide-line"
          style={{ "--steps": steps.length } as CSSProperties}
        >
          {steps.map((step, i) => (
            <li key={step.label}>
              <Link
                href={step.href}
                className={cn(
                  "group relative flex h-full min-h-20 items-center justify-between gap-4 px-5 py-5 no-underline transition-colors duration-(--dur-base) ease-apex md:min-h-32 md:flex-col md:items-start md:justify-end md:px-6 md:py-6",
                  step.dest ? "bg-apex/[0.06] hover:bg-apex/[0.1]" : "hover:bg-raised",
                )}
              >
                {/* climb bar */}
                <span
                  aria-hidden
                  className={cn("slant absolute left-5 top-0 hidden h-1 md:left-6 md:block", step.dest ? "bg-apex" : "bg-apex/50")}
                  style={{ width: `${2 + (i / Math.max(1, steps.length - 1)) * 3}rem` }}
                />
                <span>
                  <span
                    className={cn(
                      "block font-display text-h3 font-bold leading-none transition-colors duration-(--dur-fast)",
                      step.dest ? "text-apex" : "text-fg group-hover:text-apex",
                    )}
                  >
                    {step.label}
                  </span>
                  <span className="mt-2 block font-display text-micro font-extrabold uppercase text-fg-subtle">{step.sub}</span>
                </span>
                {i < steps.length - 1 && (
                  <span
                    aria-hidden
                    className="font-display text-body text-fg-subtle transition-[transform,color] duration-(--dur-base) ease-apex group-hover:text-apex max-md:rotate-90 md:absolute md:right-6 md:top-6 md:group-hover:translate-x-1"
                  >
                    &rarr;
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      {/* ══════════ OUR PROGRAMS ══════════ */}
      <Section tone="surface" divider>
        <div className="reveal">
          <SectionHeading
            eyebrow="The Roster"
            title="Our"
            accent="Programs"
            intro={<p>One standard across every age group. Select a team to view its roster, coaches, and schedule.</p>}
          />
        </div>
        <ul className="grid list-none gap-4 md:grid-cols-2">
          {TEAMS.filter((t) => isTeamActive(t.id)).map((t) => (
            <li key={t.id} className="reveal">
              <Card href={`/teams/${t.id}`} className="flex h-full flex-col">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-h3 font-extrabold uppercase transition-colors duration-(--dur-fast) group-hover:text-apex">{t.name}</h3>
                  <CardArrow className="mt-0.5 shrink-0" />
                </div>
                <p className="mt-3 max-w-[60ch] flex-1 text-body-sm text-fg-muted">{t.desc}</p>
                <ul className="mt-6 flex list-none flex-wrap gap-2 border-t border-line pt-5">
                  {t.focus.map((f) => (
                    <li key={f} className="rounded-apex border border-line px-2.5 py-1 font-display text-micro font-bold uppercase text-fg-subtle">
                      {f}
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      {/* ══════════ COLLEGE PLACEMENT ══════════ */}
      <Section divider>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="reveal lg:col-span-6">
            <Eyebrow className="mb-3">Results</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              College <span className="accent-text">Placement</span>
            </h2>
            <p className="mt-6 text-body text-fg-muted">
              The ultimate measure of a development program is where its players end up. Apex Academy athletes have advanced to programs across NCAA Division I, II, III, NAIA, and NJCAA.
            </p>
            <p className="mt-4 text-body-sm text-fg-subtle">
              Every team operates with the same development standards, coaching philosophy, and commitment to preparing players for the next level — whether that means the next age group or a college roster.
            </p>
            <div className="mt-8">
              <Button href="/alumni" variant="outline">View Alumni</Button>
            </div>
          </div>

          <div className="reveal overflow-hidden rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] shadow-card lg:col-span-6">
            <h3 className="flex items-center gap-3 border-b border-line px-6 py-4 font-display text-label font-bold uppercase tracking-eyebrow text-apex md:px-7">
              <span aria-hidden className="slant inline-block h-3.5 w-1 bg-apex" />
              Development Philosophy
            </h3>
            <ul className="list-none divide-y divide-line">
              {PHILOSOPHY.map((item) => (
                <li key={item.title} className="px-6 py-5 md:px-7">
                  <h4 className="font-display text-h4 font-extrabold uppercase text-fg">{item.title}</h4>
                  <p className="mt-1.5 text-body-sm text-fg-subtle">{item.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* ══════════ CTA ══════════ */}
      <Section divider>
        <div className="reveal relative overflow-hidden rounded-apex border border-line bg-[linear-gradient(110deg,var(--color-raised),var(--color-surface)_60%)] p-6 shadow-card md:p-10">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_120%_at_100%_50%,rgb(23_252_19/0.10),transparent_70%)]" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <Eyebrow className="mb-3">Join The Program</Eyebrow>
              <h2 className="text-h2 font-extrabold uppercase">
                Find Your <span className="accent-text">Team</span>
              </h2>
              <p className="mt-3 max-w-[52ch] text-body text-fg-muted">
                Tryouts and registration for all age groups. Reach out to learn more about joining the Apex Academy program.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button href="/join" size="lg">Register for Tryouts</Button>
              <Button href="mailto:admin@apexacademy.gg" variant="outline" size="lg">Contact Us</Button>
            </div>
          </div>
        </div>
      </Section>
    </main>
  );
}
