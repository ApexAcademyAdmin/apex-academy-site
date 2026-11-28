"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ALL_TEAMS } from "@/lib/team-data";
import { getGames } from "@/lib/game-store";
import { computePlayerBatting, getPlayerGameLog } from "@/lib/stat-calculator";
import type { GameLogEntry } from "@/lib/stat-calculator";
import { Badge, Button, Container, EmptyState, Section, cn } from "@/components/ui";
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { BattingLine } from "@/lib/scoring-types";

/* One panel style for every block on the profile */
function Panel({ label, accent, className, children }: { label: string; accent?: boolean; className?: string; children: ReactNode }) {
  return (
    <section className={cn("reveal overflow-hidden rounded-apex border border-line bg-surface shadow-card", className)}>
      <h2 className={cn("flex items-center gap-3 border-b border-line px-5 py-3.5 font-display text-label font-bold uppercase", accent ? "text-apex" : "text-fg-subtle")}>
        <span aria-hidden className={cn("slant inline-block h-3.5 w-1", accent ? "bg-apex" : "bg-line-strong")} />
        {label}
      </h2>
      {children}
    </section>
  );
}

export default function PlayerProfilePage() {
  const pathname = usePathname();
  const teamId = pathname.split("/")[2];
  const playerId = pathname.split("/")[4];
  const team = ALL_TEAMS[teamId];
  const player = team?.roster.find((p) => p.number === playerId);

  const [stats, setStats] = useState<BattingLine | null>(null);
  const [gameLog, setGameLog] = useState<GameLogEntry[]>([]);

  useEffect(() => {
    if (!team || !player) return;
    const games = getGames(teamId);
    if (games.filter((g) => g.status === "final" || g.status === "live").length > 0) {
      const line = computePlayerBatting(player.number, player.name, games);
      if (line.AB > 0 || line.BB > 0) setStats(line);
      setGameLog(getPlayerGameLog(player.number, teamId, games));
    }
  }, [teamId, player, team]);

  if (!team || !player) {
    return (
      <main>
        <Container className="pt-[calc(var(--spacing-nav)+3rem)] pb-section">
          <EmptyState action={<Button href={`/teams/${teamId}`} variant="outline" size="sm">Back to Roster</Button>}>
            <p className="text-body text-fg-muted">Player not found.</p>
          </EmptyState>
        </Container>
      </main>
    );
  }

  const teammates = team.roster.filter((p) => p.number !== player.number).slice(0, 6);
  // Layout only: when there is nothing for the main column, the teammates panel takes the full width
  const hasMain = Boolean(player.bio || stats || gameLog.length > 0 || (player.achievements && player.achievements.length > 0));

  const info: { label: string; value: ReactNode }[] = [
    { label: "Position", value: `${player.pos}${player.secondaryPos ? ` / ${player.secondaryPos}` : ""}` },
    { label: "Height", value: player.ht },
    { label: "Weight", value: player.wt },
    { label: "Class", value: player.year },
    { label: "Hometown", value: player.hometown },
    ...(player.school ? [{ label: "School", value: player.school }] : []),
    { label: "B/T", value: `${player.bats}-${player.throws}` },
    { label: "Team", value: team.name },
  ];

  return (
    <main>
      {/* ══════ HEADER ══════ */}
      <header className="relative overflow-hidden border-b border-line pt-[calc(var(--spacing-nav)+2rem)] pb-10 md:pt-[calc(var(--spacing-nav)+3rem)] md:pb-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_15%_0%,rgb(23_252_19/0.07),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 select-none font-perf text-mega font-bold leading-none text-fg/[0.04]">{player.number}</div>

        <Container className="relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-micro font-bold uppercase text-fg-subtle">
              <li className="flex items-center gap-2">
                <Link href={`/teams/${teamId}`} className="no-underline transition-colors duration-(--dur-fast) hover:text-fg">{team.age} Roster</Link>
                <span aria-hidden className="text-line-strong">/</span>
              </li>
              <li aria-current="page" className="text-apex">{player.name}</li>
            </ol>
          </nav>

          {/* Player Name + Number */}
          <div className="rise flex items-end gap-4 md:gap-6">
            <div className="font-perf text-display font-bold leading-none text-apex">{player.number}</div>
            <div className="min-w-0 pb-0.5">
              <h1 className="text-h1 font-extrabold uppercase">{player.name}</h1>
              {player.committed && <Badge className="mt-3">{player.committed}</Badge>}
            </div>
          </div>

          {/* Info grid — joined cells with hairline dividers */}
          <div className="rise mt-8 overflow-hidden rounded-apex border border-line bg-surface/80 shadow-card backdrop-blur-sm md:mt-10">
            <dl className="-ml-px -mt-px grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
              {info.map((it) => (
                <div key={it.label} className="min-w-0 border-l border-t border-line px-4 py-4 md:px-5">
                  <dt className="font-display text-micro font-bold uppercase text-fg-subtle">{it.label}</dt>
                  <dd className="mt-1.5 break-words font-display text-h4 font-bold text-fg">{it.value}</dd>
                </div>
              ))}
            </dl>

            {/* Social Icons */}
            {(player.instagram || player.twitter) && (
              <div className="flex items-center gap-1 border-t border-line px-2 py-1">
                {player.instagram && (
                  <a href={`https://instagram.com/${player.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer" className="flex size-11 items-center justify-center text-fg-subtle no-underline transition-colors duration-(--dur-fast) hover:text-apex" title="Instagram" aria-label="Instagram">
                    <svg className="size-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                  </a>
                )}
                {player.twitter && (
                  <a href={`https://twitter.com/${player.twitter.replace("@", "")}`} target="_blank" rel="noopener noreferrer" className="flex size-11 items-center justify-center text-fg-subtle no-underline transition-colors duration-(--dur-fast) hover:text-apex" title="X / Twitter" aria-label="X / Twitter">
                    <svg className="size-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </a>
                )}
              </div>
            )}
          </div>
        </Container>
      </header>

      {/* ══════ CONTENT ══════ */}
      <Section>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">

          {/* ─── MAIN (8 cols) ─── */}
          {hasMain && (
            <div className="space-y-4 lg:col-span-8 lg:space-y-6">

              {/* Bio */}
              {player.bio && (
                <Panel label="About">
                  <p className="px-5 py-5 text-body text-fg-muted">{player.bio}</p>
                </Panel>
              )}

              {/* Stats */}
              {stats && (
                <Panel label="Season Stats" accent>
                  <div className="-ml-px -mt-px grid grid-cols-4 sm:grid-cols-6 md:grid-cols-11">
                    {[
                      { l: "AB", v: stats.AB }, { l: "H", v: stats.H }, { l: "2B", v: stats["2B"] }, { l: "3B", v: stats["3B"] },
                      { l: "HR", v: stats.HR }, { l: "RBI", v: stats.RBI }, { l: "BB", v: stats.BB }, { l: "K", v: stats.K },
                      { l: "AVG", v: stats.AVG }, { l: "OBP", v: stats.OBP }, { l: "SLG", v: stats.SLG },
                    ].map((s) => (
                      <div key={s.l} className="border-l border-t border-line px-1 py-3 text-center">
                        <div className="font-display text-micro font-bold uppercase text-fg-subtle">{s.l}</div>
                        <div className="mt-1 font-perf text-body-sm font-bold text-fg">{s.v}</div>
                      </div>
                    ))}
                  </div>
                </Panel>
              )}

              {/* Game Log */}
              {gameLog.length > 0 && (
                <Panel label="Game Log">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[32rem] text-body-sm">
                      <thead>
                        <tr className="border-b border-line bg-raised/60">
                          {["Date", "Opp", "", "AB", "H", "HR", "RBI", "BB", "K"].map((h) => (
                            <th key={h} className={cn(h === "Date" || h === "Opp" ? "px-4 text-left" : "px-2 text-center", "py-2.5 font-display text-micro font-bold uppercase text-fg-subtle")}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {gameLog.map((g) => (
                          <tr key={g.gameId} className="transition-colors duration-(--dur-fast) hover:bg-raised/60">
                            <td className="whitespace-nowrap px-4 py-2.5 text-fg-subtle">{g.date}</td>
                            <td className="px-4 py-2.5 font-display font-bold uppercase">
                              <Link href={`/teams/${teamId}/game/${g.gameId}`} className="text-fg no-underline transition-colors hover:text-apex">{g.opponent}</Link>
                            </td>
                            <td className="px-2 py-2.5 text-center"><span className={cn("font-display font-extrabold", g.result.startsWith("W") ? "text-apex" : "text-fg-subtle")}>{g.result.split(" ")[0]}</span></td>
                            <td className="px-2 py-2.5 text-center font-perf text-fg-muted">{g.AB}</td>
                            <td className="px-2 py-2.5 text-center font-perf text-fg-muted">{g.H}</td>
                            <td className="px-2 py-2.5 text-center font-perf text-fg-muted">{g.HR}</td>
                            <td className="px-2 py-2.5 text-center font-perf text-fg-muted">{g.RBI}</td>
                            <td className="px-2 py-2.5 text-center font-perf text-fg-muted">{g.BB}</td>
                            <td className="px-2 py-2.5 text-center font-perf text-fg-muted">{g.K}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              )}

              {/* Achievements */}
              {player.achievements && player.achievements.length > 0 && (
                <Panel label="Achievements">
                  <ul className="flex list-none flex-wrap gap-2 px-5 py-5">
                    {player.achievements.map((a, i) => (
                      <li key={i} className="inline-flex items-center gap-2 rounded-apex border border-line px-3 py-1.5 font-display text-micro font-bold uppercase text-fg-muted">
                        <span aria-hidden className="slant inline-block h-2.5 w-1 bg-apex" />{a}
                      </li>
                    ))}
                  </ul>
                </Panel>
              )}
            </div>
          )}

          {/* ─── SIDE (4 cols) ─── */}
          <div className={cn(hasMain ? "lg:col-span-4" : "lg:col-span-12")}>

            {/* Teammates */}
            <Panel label="Teammates">
              <ul className={cn("list-none divide-y divide-line", !hasMain && "sm:grid sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3")}>
                {teammates.map((t) => (
                  <li key={t.number} className={cn(!hasMain && "sm:border-b sm:border-line")}>
                    <Link href={`/teams/${teamId}/player/${t.number}`} className="group flex min-h-12 items-center justify-between gap-3 px-5 py-2 no-underline transition-colors duration-(--dur-fast) hover:bg-raised">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="w-8 shrink-0 font-perf text-body-sm font-bold text-apex/70">#{t.number}</span>
                        <span className="truncate font-display text-body-sm font-bold uppercase text-fg transition-colors group-hover:text-apex">{t.name}</span>
                      </span>
                      <span className="shrink-0 font-display text-micro font-bold uppercase text-fg-subtle">{t.pos}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`/teams/${teamId}`} className={cn("flex min-h-12 items-center justify-center gap-2 font-display text-label font-bold uppercase tracking-button text-fg-subtle no-underline transition-colors duration-(--dur-fast) hover:bg-raised hover:text-apex", hasMain && "border-t border-line")}>
                Full Roster
              </Link>
            </Panel>
          </div>
        </div>
      </Section>
    </main>
  );
}
