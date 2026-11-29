"use client";

import { LIVE_ENABLED } from "@/lib/constants";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ALL_TEAMS } from "@/lib/team-data";
import { getGames, isCoachSession } from "@/lib/game-store";
import type { Game } from "@/lib/scoring-types";
import { GAME_TYPE_LABELS } from "@/lib/scoring-types";
import { Badge, Button, Card, Container, EmptyState, LiveDot, Section, SectionHeading, cn } from "@/components/ui";
import { CONTACT } from "@/lib/constants";

/* Small uppercase label above a list */
function ListLabel({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 font-display text-label font-bold uppercase text-fg-subtle">{children}</h3>;
}

const listCls = "list-none overflow-hidden rounded-apex border border-line bg-surface shadow-card divide-y divide-line";
const rowCls = "flex min-h-16 items-center justify-between gap-4 px-4 py-3.5 md:px-5";

export default function TeamPage() {
  const pathname = usePathname();
  const teamId = pathname.split("/")[2];
  const team = ALL_TEAMS[teamId];

  const [games, setGames] = useState<Game[]>([]);
  const [isCoach, setIsCoach] = useState(false);

  useEffect(() => {
    if (!team) return;
    setGames(getGames(teamId));
    setIsCoach(isCoachSession(teamId));
  }, [teamId, team]);

  if (!team) {
    return (
      <Container className="pt-[calc(var(--spacing-nav)+3rem)] pb-section">
        <EmptyState>
          <p className="text-body text-fg-muted">Team not found.</p>
        </EmptyState>
      </Container>
    );
  }

  const liveGames = games.filter((g) => g.status === "live");
  const upcomingGames = games.filter((g) => g.status === "upcoming");
  const recentGames = games.filter((g) => g.status === "final").reverse();

  // ══════ COMING SOON ══════
  if (team.comingSoon) {
    return (
      <Section>
        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <h2 className="text-h2 font-extrabold uppercase">
            {team.age} <span className="accent-text">Coming Soon</span>
          </h2>
          <p className="mt-4 text-body text-fg-muted">{team.description}</p>
          <div className="mt-8">
            <Button href="/join">Register Interest</Button>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <>
      {/* ══════ LIVE BANNER ══════ */}
      {LIVE_ENABLED && liveGames.length > 0 && (
        <div className="border-b border-apex/30 bg-apex/[0.04]">
          <Container className="divide-y divide-line">
            {liveGames.map((g) => (
              <Link key={g.id} href={`/teams/${teamId}/game/${g.id}`} className="flex min-h-14 items-center justify-between gap-4 py-3 no-underline">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 font-display text-micro font-bold uppercase text-apex"><LiveDot />Live</span>
                  <span className="font-display text-body-sm font-bold uppercase text-fg">vs {g.opponent}</span>
                </div>
                <span className="font-perf text-h4 font-bold text-fg">{g.linescore.awayRuns} - <span className="text-apex">{g.linescore.homeRuns}</span></span>
              </Link>
            ))}
          </Container>
        </div>
      )}

      {/* ══════ ROSTER ══════ */}
      <Section atmosphere="left">
        <div className="reveal">
          <SectionHeading eyebrow={team.roster.length > 0 ? `${team.roster.length} Players` : undefined} title="Active" accent="Roster" />
        </div>
        {team.roster.length === 0 ? (
          <div className="reveal relative overflow-hidden rounded-apex border border-line bg-[linear-gradient(110deg,var(--color-raised),var(--color-surface)_60%)] shadow-card">
            <ul aria-hidden className="grid list-none grid-cols-2 gap-3 p-4 opacity-40 sm:grid-cols-4 md:gap-4 md:p-5">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className={cn(i > 1 && "hidden sm:block")}>
                  <div className="flex aspect-[4/3] items-center justify-center rounded-apex border border-line bg-[radial-gradient(ellipse_at_50%_40%,var(--color-raised),var(--color-ink)_75%)]">
                    <span className="font-perf text-h1 font-bold leading-none text-fg-subtle/50">00</span>
                  </div>
                  <span className="mt-3 block h-2 w-1/2 rounded-apex bg-line-strong" />
                  <span className="mt-2 block h-2 w-3/4 rounded-apex bg-line" />
                </li>
              ))}
            </ul>
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="relative isolate px-5 py-2 font-display text-label font-extrabold uppercase text-fg">
                <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex border border-apex/50 bg-ink/90 shadow-glow-sm" />
                Roster coming soon.
              </p>
            </div>
          </div>
        ) : (
        <ul className="grid list-none grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {[...team.roster].sort((a, b) => a.name.split(" ").pop()!.localeCompare(b.name.split(" ").pop()!)).map((player, i) => (
            <li key={i} className="reveal">
              <Card href={`/teams/${teamId}/player/${player.number}`} padding="sm" className="flex h-full flex-col !p-0">
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_50%_40%,var(--color-raised),var(--color-ink)_75%)]">
                  <span className="font-perf text-display font-bold leading-none text-fg-subtle transition-colors duration-(--dur-base) ease-apex group-hover:text-apex">{player.number}</span>
                  {player.committed && <Badge className="absolute left-2.5 top-2.5">Committed</Badge>}
                </div>
                <div className="flex flex-1 flex-col p-4 md:p-5">
                  <p className="font-display text-micro font-bold uppercase text-apex">#{player.number} &middot; {player.pos}</p>
                  <p className="mt-1.5 font-display text-body-sm font-extrabold uppercase leading-tight text-fg transition-colors duration-(--dur-fast) group-hover:text-apex sm:text-h4">{player.name}</p>
                  <p className="mt-2 text-body-sm text-fg-subtle">{player.year} &middot; {player.hometown}</p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
        )}
      </Section>

      {/* ══════ SCHEDULE & RESULTS ══════ */}
      <Section tone="surface" divider>
        <div className="reveal">
          <SectionHeading
            align="split"
            title="Schedule &"
            accent="Results"
            action={isCoach ? <Button href={`/teams/${teamId}/schedule`} variant="outline" size="sm">Manage Games</Button> : undefined}
          />
        </div>

        <div className="reveal grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6">
          {/* Upcoming */}
          <div>
            <ListLabel>Upcoming</ListLabel>
            {upcomingGames.length > 0 ? (
              <ul className={listCls}>
                {upcomingGames.map((g) => (
                  <li key={g.id}>
                    <Link href={`/teams/${teamId}/game/${g.id}`} className={cn(rowCls, "no-underline transition-colors duration-(--dur-fast) hover:bg-raised")}>
                      <div className="min-w-0">
                        <div className="text-body-sm text-fg-subtle">{g.date} &middot; {g.time}</div>
                        <div className="mt-0.5 font-display text-body-sm font-bold uppercase text-fg">vs {g.opponent}</div>
                      </div>
                      <div className="min-w-0 text-right">
                        <div className="font-display text-micro font-bold uppercase text-fg-subtle">{GAME_TYPE_LABELS[g.gameType]}</div>
                        {g.venue?.name && <div className="mt-0.5 truncate text-body-sm text-fg-subtle">{g.venue.name}</div>}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState compact>No upcoming games</EmptyState>
            )}
          </div>

          {/* Recent Results */}
          <div>
            <ListLabel>Recent Results</ListLabel>
            {recentGames.length > 0 ? (
              <ul className={listCls}>
                {recentGames.slice(0, 8).map((g) => {
                  const won = g.linescore.homeRuns > g.linescore.awayRuns;
                  return (
                    <li key={g.id}>
                      <Link href={`/teams/${teamId}/game/${g.id}`} className={cn(rowCls, "no-underline transition-colors duration-(--dur-fast) hover:bg-raised")}>
                        <div className="min-w-0">
                          <div className="text-body-sm text-fg-subtle">{g.date}</div>
                          <div className="mt-0.5 font-display text-body-sm font-bold uppercase text-fg">vs {g.opponent}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className={cn("font-display text-body-sm font-extrabold", won ? "text-apex" : "text-fg-subtle")}>{won ? "W" : "L"}</span>
                          <span className="font-perf text-body-sm font-bold text-fg">{g.linescore.awayRuns}-{g.linescore.homeRuns}</span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : team.schedule.length > 0 ? (
              <ul className={listCls}>
                {team.schedule.map((g, i) => (
                  <li key={i} className={rowCls}>
                    <div className="min-w-0">
                      <div className="text-body-sm text-fg-subtle">{g.date}</div>
                      <div className="mt-0.5 font-display text-body-sm font-bold uppercase text-fg">vs {g.opponent}</div>
                    </div>
                    <span className={cn("shrink-0 font-perf text-body-sm font-bold", g.result === "W" ? "text-apex" : "text-fg-subtle")}>{g.result} {g.score}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState compact>No results yet</EmptyState>
            )}
          </div>
        </div>
      </Section>

      {/* ══════ COACHING STAFF ══════ */}
      <Section divider>
        <div className="reveal">
          <SectionHeading title="Coaching" accent="Staff" />
        </div>
        <ul className="grid list-none grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {team.coaches.map((c, i) => (
            <li key={i} className="reveal">
              <Card className="h-full border-l-2 border-l-apex">
                <p className="font-display text-micro font-bold uppercase text-apex">{c.role}</p>
                <h3 className="mt-2 text-h4 font-extrabold uppercase">{c.name}</h3>
                {c.bio && <p className="mt-3 text-body-sm text-fg-muted">{c.bio}</p>}
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      {/* ══════ CTA ══════ */}
      <Section divider>
        <div className="reveal relative overflow-hidden rounded-apex border border-line bg-[linear-gradient(110deg,var(--color-raised),var(--color-surface)_60%)] p-6 shadow-card md:p-10">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_120%_at_100%_50%,rgb(23_252_19/0.10),transparent_70%)]" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-h2 font-extrabold uppercase">
                Join {team.name.split(" ").slice(0, -1).join(" ")} <span className="accent-text">{team.name.split(" ").pop()}</span>
              </h3>
              <p className="mt-2 max-w-[48ch] text-body text-fg-muted">Interested in trying out? Register for upcoming tryouts.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button href="/join" size="lg">Register</Button>
              <Button href={`mailto:${CONTACT.email}?subject=${team.age} Tryout Inquiry`} variant="outline" size="lg">Contact</Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
