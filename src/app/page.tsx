"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ALL_TEAMS } from "@/lib/team-data";
import { getGames } from "@/lib/game-store";
import type { Game } from "@/lib/scoring-types";
import { Badge, Button, Card, CardArrow, Container, Eyebrow, LiveDot, Section, SectionHeading, cn } from "@/components/ui";

const PATHWAY = [
  { label: "10U", tier: "Youth", href: "/teams/10u" },
  { label: "12U", tier: "Youth", href: "/teams/12u" },
  { label: "14U", tier: "Youth", href: "/teams/14u" },
  { label: "Prospects", tier: "Showcase", href: "/teams/prospects" },
  { label: "Premier", tier: "Flagship", href: "/teams/premier" },
  { label: "College", tier: "Next Level", href: "/alumni", dest: true },
];

const PROSPECT_EVENTS = [
  {
    tag: "Showcase",
    title: "All-New England Prospect Games",
    desc: "An invitational showcase pairing combine testing with live games in front of attending college coaches.",
    href: "/league/showcase",
  },
  {
    tag: "Combine",
    title: "Rising Prospects Combine",
    desc: "Professional-level testing and verified player profiles with guaranteed college coach attendance.",
    href: "/events/rising-prospects",
  },
];

const LEAGUE_POINTS = [
  { t: "Town + Travel", d: "Bridging the gap" },
  { t: "Weekday Games", d: "Weekends stay free" },
  { t: "Development", d: "Meaningful reps" },
  { t: "Awards", d: "Recognized annually" },
];

const LIVE_FEATURES = ["Live Streaming", "Live Scoring", "Box Scores", "Player Stats"];

const ALUMNI_FACES = ["oliveira-christian", "clark-kevin", "born-ian", "flaherty-cameron", "seeley-conner", "mcmahon-brandon", "osullivan-aidan"];
const ALUMNI_LOGOS = ["dodgers", "umass-boston", "swarthmore", "saint-michaels", "salisbury", "salem-state", "haverford"];

export default function Home() {
  const [liveGames, setLiveGames] = useState<(Game & { teamName: string })[]>([]);

  useEffect(() => {
    const games: (Game & { teamName: string })[] = [];
    for (const team of Object.values(ALL_TEAMS)) {
      for (const g of getGames(team.id)) {
        if (g.status === "live") games.push({ ...g, teamName: team.name });
      }
    }
    setLiveGames(games);
  }, []);

  return (
    <main>
      {/* ══════════ HERO ══════════ */}
      <section className="relative flex items-center md:min-h-[64svh] overflow-hidden pt-(--spacing-nav)">
        {/* light + texture */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_72%_45%,rgb(23_252_19/0.10),transparent_70%)]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:repeating-linear-gradient(-78deg,transparent_0_46px,rgb(255_255_255/0.025)_46px_47px)] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <div aria-hidden className="pointer-events-none absolute -right-[18%] top-1/2 w-[min(110vw,52rem)] -translate-y-1/2 opacity-[0.1] sm:-right-[8%] lg:right-[2%] lg:opacity-[0.18]">
          <Image src="/logos/apex-a-mark.png" alt="" width={680} height={680} className="h-auto w-full object-contain" priority />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-ink" />

        <Container className="relative pb-6 pt-10 md:py-16">
          <div className="max-w-3xl rise">
            <h1 className="text-display font-extrabold uppercase">
              Built For <span className="accent-text">The Players</span>
            </h1>
            <span aria-hidden className="slant mt-6 block h-1 w-16 bg-apex md:mt-7" />
            <p className="mt-6 max-w-[54ch] text-body-lg text-fg-muted md:mt-7">
              One organization dedicated to helping athletes develop, compete, and create opportunities for themselves — both on and off the field.
            </p>
            <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap sm:items-center md:mt-9">
              <Button href="/join" size="lg">Join Apex</Button>
              <Button href="/teams" variant="outline" size="lg">Explore Teams</Button>
            </div>
          </div>
        </Container>
      </section>

      {/* ══════════ LIVE BANNER (conditional) ══════════ */}
      {liveGames.length > 0 && (
        <div className="border-y border-apex/25 bg-apex/[0.04]">
          <Container className="divide-y divide-line py-1">
            {liveGames.map((g) => (
              <Link key={g.id} href={`/teams/${g.teamId}/game/${g.id}`} className="group flex min-h-14 items-center justify-between gap-4 no-underline">
                <div className="flex min-w-0 items-center gap-3">
                  <Badge tone="live">Live</Badge>
                  <span className="truncate font-display text-body-sm font-extrabold uppercase text-fg">{g.teamName} vs {g.opponent}</span>
                </div>
                <span className="font-perf text-h4 font-bold text-fg">
                  {g.linescore.awayRuns} - <span className="text-apex">{g.linescore.homeRuns}</span>
                </span>
              </Link>
            ))}
          </Container>
        </div>
      )}

      {/* ══════════ 1 · WHO WE ARE ══════════ */}
      <Section>
        <div className="grid gap-6 rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_75%)] p-6 shadow-card md:p-10 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="reveal lg:col-span-5">
            <Eyebrow className="mb-3">Who We Are</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              A Player-First <span className="accent-text">Organization</span>
            </h2>
          </div>
          <div className="reveal lg:col-span-7 lg:border-l lg:border-line lg:pl-10">
            <p className="text-body-lg text-fg-muted">
              Apex Academy was founded in 2020 to give Greater Boston families a better path — high-level baseball built on development, opportunity, and inclusion rather than cost and exclusivity. Everything we do is built to help players grow, on the field and well beyond it.
            </p>
            <div className="mt-6">
              <Button href="/about" variant="outline">Learn More About Apex</Button>
            </div>
          </div>
        </div>
      </Section>

      {/* ══════════ 2 · THE PLAYER PATHWAY ══════════ */}
      <Section tone="glow" divider>
        <div className="reveal">
          <SectionHeading
            align="split"
            eyebrow="The Player Pathway"
            title="One Clear"
            accent="Path"
            intro={<p>Every level runs on the same standards and the same philosophy — so moving up is never a fresh start, just the next step.</p>}
            action={<Button href="/teams" variant="outline">View Teams</Button>}
          />
        </div>

        {/* Desktop: slanted steps that climb toward College */}
        <ol className="reveal hidden list-none grid-cols-6 gap-3 px-1 md:grid">
          {PATHWAY.map((stage, i) => (
            <li key={stage.label}>
              <Link
                href={stage.href}
                className="group relative isolate flex h-full min-h-28 flex-col justify-end px-5 pb-4 pt-8 no-underline focus-visible:outline-none"
              >
                <span
                  aria-hidden
                  className={cn(
                    "slant absolute inset-0 -z-10 rounded-apex border transition-[border-color,background-color,box-shadow] duration-(--dur-base) ease-apex",
                    "group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-[3px] group-focus-visible:outline-apex",
                    stage.dest
                      ? "border-apex/60 bg-apex/[0.08] group-hover:border-apex group-hover:shadow-glow-sm"
                      : "border-line-strong/70 bg-[linear-gradient(180deg,var(--color-raised),var(--color-ink))] shadow-card group-hover:border-apex/60",
                  )}
                />
                {/* climb bar */}
                <span aria-hidden className="slant absolute left-5 top-4 h-1 bg-apex/70 transition-[width] duration-(--dur-slow) ease-apex" style={{ width: `${18 + i * 8}%` }} />
                <span
                  className={cn(
                    "font-display text-h3 font-bold leading-none transition-colors duration-(--dur-fast)",
                    stage.dest ? "text-apex" : "text-fg group-hover:text-apex",
                  )}
                >
                  {stage.label}
                </span>
                <span className="mt-2 font-display text-micro font-extrabold uppercase text-fg-subtle">{stage.tier}</span>
              </Link>
            </li>
          ))}
        </ol>

        {/* Mobile: a vertical track */}
        <ol className="reveal relative list-none md:hidden">
          <span aria-hidden className="absolute bottom-7 left-[7px] top-7 w-px bg-gradient-to-b from-line-strong to-apex" />
          {PATHWAY.map((stage) => (
            <li key={stage.label}>
              <Link href={stage.href} className="group flex min-h-14 items-center gap-5 no-underline">
                <span
                  aria-hidden
                  className={cn(
                    "slant relative z-10 size-[15px] shrink-0 border",
                    stage.dest ? "border-apex bg-apex" : "border-line-strong bg-ink group-active:border-apex",
                  )}
                />
                <span className="flex flex-1 items-baseline justify-between gap-4 border-b border-line py-3.5">
                  <span className={cn("font-display text-h3 font-bold leading-none", stage.dest ? "text-apex" : "text-fg")}>{stage.label}</span>
                  <span className="font-display text-micro font-extrabold uppercase text-fg-subtle">{stage.tier}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

      </Section>

      {/* ══════════ 3 · THE LEAGUE ══════════ */}
      <Section divider>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="reveal lg:col-span-5 lg:py-2">
            <Eyebrow className="mb-3">The League</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Bridging Town & <span className="accent-text">Travel</span>
            </h2>
            <p className="mt-6 text-body text-fg-muted">
              The Apex Academy League brings town and travel baseball together — competitive weekday games that keep weekends free, real development, and season-long awards recognizing players, coaches, and teams.
            </p>
            <div className="mt-6">
              <Button href="/league" variant="outline">Explore The League</Button>
            </div>
          </div>
          <ul className="reveal grid list-none auto-rows-fr grid-cols-2 gap-3 lg:col-span-7">
            {LEAGUE_POINTS.map((f) => (
              <li key={f.t}>
                <Card padding="sm" className="flex h-full flex-col border-l-2 border-l-apex md:p-6">
                  <span aria-hidden className="slant mb-6 block h-1 w-8 bg-apex" />
                  <span aria-hidden className="flex-1" />
                  <h3 className="font-display text-body-sm font-extrabold uppercase text-fg sm:text-h4">{f.t}</h3>
                  <p className="mt-1.5 text-body-sm text-fg-subtle">{f.d}</p>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ══════════ 4 · PROSPECT EVENTS ══════════ */}
      <Section tone="surface" divider>
        <div className="reveal">
          <SectionHeading
            align="split"
            eyebrow="Prospect Events"
            title="Built For"
            accent="Exposure"
            intro={<p>Recruiting events that put players in front of college coaches — with verified metrics and professional evaluations.</p>}
            action={<Button href="/events" variant="outline">View Events</Button>}
          />
        </div>

        <ul className="grid list-none grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {PROSPECT_EVENTS.map((e) => (
            <li key={e.title} className="reveal">
              <Card href={e.href} className="flex h-full flex-col border-l-2 border-l-apex md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <Badge>{e.tag}</Badge>
                  <CardArrow />
                </div>
                <h3 className="mt-6 text-h3 font-extrabold uppercase text-fg transition-colors duration-(--dur-fast) group-hover:text-apex">{e.title}</h3>
                <p className="mt-2.5 text-body-sm text-fg-subtle">{e.desc}</p>
              </Card>
            </li>
          ))}
        </ul>

      </Section>

      {/* ══════════ 5 · ALUMNI ══════════ */}
      <Section divider>
        <div className="reveal">
          <SectionHeading
            align="split"
            eyebrow="Alumni"
            title="Where Our"
            accent="Players Go"
            intro={<p>Apex athletes have advanced to college programs across the Northeast and beyond — and one to the professional level.</p>}
            action={<Button href="/alumni" variant="outline">View Alumni</Button>}
          />
        </div>

        {/* Player photos — swipe strip on mobile, one row on desktop */}
        <div className="reveal -mx-4 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
          <ul className="flex w-max list-none snap-x snap-mandatory gap-3 sm:grid sm:w-auto sm:grid-cols-7">
            {ALUMNI_FACES.map((slug) => (
              <li key={slug} className="relative aspect-[4/5] w-32 shrink-0 snap-start overflow-hidden rounded-apex border border-line-strong/60 bg-surface shadow-card sm:w-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/alumni/players/${slug}.jpg`} alt="" loading="lazy" className="size-full object-cover object-top" />
                <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
              </li>
            ))}
          </ul>
        </div>

        {/* College logos */}
        <ul className="reveal mt-3 flex list-none flex-wrap items-center justify-center gap-x-8 gap-y-5 rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface))] shadow-card px-6 py-5 md:justify-between md:px-10">
          {ALUMNI_LOGOS.map((l) => (
            <li key={l} className="inline-flex h-10 w-11 shrink-0 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/alumni/logos/${l}.png`} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
            </li>
          ))}
        </ul>

      </Section>

      {/* ══════════ 6 · APEX LIVE ══════════ */}
      <Section tone="glow" divider>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="reveal lg:col-span-5 lg:py-2">
            <Eyebrow className="mb-3">Apex Live</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Every Game. <span className="accent-text">Live.</span>
            </h2>
            <p className="mt-6 text-body text-fg-muted">
              Follow Apex teams in real time — live streaming, live scoring, box scores, and player statistics for every game.
            </p>
            <div className="mt-6">
              <Button href="/live" variant="outline">Watch Apex Live</Button>
            </div>
          </div>
          <ul className="reveal grid list-none auto-rows-fr grid-cols-2 gap-3 lg:col-span-7">
            {LIVE_FEATURES.map((f) => (
              <li key={f}>
                <Card padding="sm" className="flex h-full min-h-20 items-center gap-3 border-l-2 border-l-apex md:px-6">
                  <LiveDot />
                  <span className="font-display text-body-sm font-extrabold uppercase text-fg sm:text-h4">{f}</span>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ══════════ FINAL CTA ══════════ */}
      <section className="relative overflow-hidden border-t border-line">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_90%_at_50%_100%,rgb(23_252_19/0.12),transparent_70%)]" />
        <Container className="relative py-section">
          <div className="reveal flex flex-col items-center text-center">
            <span aria-hidden className="slant mb-6 block h-1 w-12 bg-apex" />
            <h2 className="text-h1 font-extrabold uppercase">
              Ready To <span className="accent-text">Get Started?</span>
            </h2>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href="/join" size="lg">Join Apex</Button>
              <Button href="/league/register" variant="outline" size="lg">Register A Team</Button>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
