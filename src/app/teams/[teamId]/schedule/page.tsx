"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { ALL_TEAMS } from "@/lib/team-data";
import { getGames, isCoachSession, cancelGame, postponeGame, deleteGame } from "@/lib/game-store";
import type { Game } from "@/lib/scoring-types";
import { GAME_TYPE_LABELS } from "@/lib/scoring-types";
import { Button, EmptyState, Eyebrow, LiveDot, Section, cn } from "@/components/ui";
import { CoachLogin } from "@/components/scoring/CoachLogin";
import { AddGameForm } from "@/components/scoring/AddGameForm";

const linkCls = "inline-flex min-h-11 items-center px-2 font-display text-label font-bold uppercase tracking-button no-underline transition-colors duration-(--dur-fast)";
const menuItemCls = "flex min-h-11 w-full cursor-pointer items-center border-none bg-transparent px-4 text-left font-display text-label font-bold uppercase tracking-button transition-colors duration-(--dur-fast) hover:bg-raised";

export default function SchedulePage() {
  const pathname = usePathname();
  const teamId = pathname.split("/")[2];
  const team = ALL_TEAMS[teamId];

  const [games, setGames] = useState<Game[]>([]);
  const [isCoach, setIsCoach] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showAddGame, setShowAddGame] = useState(false);
  const [filter, setFilter] = useState<"all" | "upcoming" | "live" | "final">("all");
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  useEffect(() => {
    setGames(getGames(teamId));
    setIsCoach(isCoachSession(teamId));
  }, [teamId]);

  function refresh() { setGames(getGames(teamId)); }

  if (!team) return null;

  // Static + dynamic games
  const staticGames = team.schedule.map((g, i) => ({
    id: `static-${i}`, date: g.date, time: "", opponent: g.opponent,
    gameType: "league" as const, eventName: g.tournament, venue: null,
    status: "final" as const, result: g.result, score: g.score, isStatic: true,
    linescore: null,
  }));

  const dynamicGames = games.map((g) => ({
    id: g.id, date: g.date, time: g.time, opponent: g.opponent,
    gameType: g.gameType, eventName: g.eventName, venue: g.venue,
    status: g.status,
    result: g.status === "final" ? (g.linescore.homeRuns > g.linescore.awayRuns ? "W" : "L") : undefined,
    score: g.status === "live" || g.status === "final" ? `${g.linescore.awayRuns}-${g.linescore.homeRuns}` : undefined,
    isStatic: false, linescore: g.linescore,
  }));

  const allGames = [...dynamicGames, ...staticGames];
  const filtered = filter === "all" ? allGames : allGames.filter((g) => g.status === filter);

  return (
    <>
      <Section>
        <div className="reveal mb-8 flex flex-col gap-6 md:mb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow className="mb-3">{`${team.age} ${team.name}`}</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Schedule &amp; <span className="accent-text">Results</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <div role="group" aria-label="Filter games" className="flex items-center gap-1">
              {(["all", "upcoming", "live", "final"] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
                  className={cn(
                    "group relative isolate inline-flex min-h-11 cursor-pointer items-center border-none bg-transparent px-3.5 font-display text-label font-bold uppercase tracking-button transition-colors duration-(--dur-fast) focus-visible:outline-none sm:px-4",
                    filter === f ? "text-apex" : "text-fg-subtle hover:text-fg",
                  )}>
                  <span
                    aria-hidden
                    className={cn(
                      "slant absolute inset-y-0 inset-x-0.5 -z-10 rounded-apex border transition-[background-color,border-color] duration-(--dur-base) ease-apex",
                      "group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-[3px] group-focus-visible:outline-apex",
                      filter === f ? "border-apex/70 bg-apex/[0.1]" : "border-transparent group-hover:border-line-strong",
                    )}
                  />
                  {f}
                </button>
              ))}
            </div>
            {isCoach ? (
              <Button onClick={() => setShowAddGame(true)} size="sm">+ Add Game</Button>
            ) : (
              <Button onClick={() => setShowLogin(true)} variant="outline" size="sm">Coach Login</Button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState className="reveal">No games found.</EmptyState>
        ) : (
          <ul className="reveal list-none divide-y divide-line rounded-apex border border-line bg-surface shadow-card">
            {filtered.map((g) => (
              <li key={g.id} className={cn(
                "relative transition-colors duration-(--dur-fast) hover:bg-raised/60",
                g.status === "live" && "shadow-[inset_2px_0_0_var(--color-apex)]",
                (g.status === "canceled" || g.status === "postponed") && "opacity-60",
              )}>
                <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-4 md:grid-cols-12 md:gap-4 md:px-5">
                  {/* Status */}
                  <div className="col-span-2 flex items-center gap-2 md:col-span-2">
                    {g.status === "live" && <span className="inline-flex items-center gap-2 font-display text-micro font-bold uppercase text-apex"><LiveDot />Live</span>}
                    {g.status === "final" && g.result && <span className={cn("font-display text-body-sm font-extrabold uppercase", g.result === "W" ? "text-apex" : "text-fg-muted")}>{g.result}</span>}
                    {g.status === "upcoming" && <span className="font-display text-micro font-bold uppercase text-fg-subtle">Upcoming</span>}
                    {g.status === "canceled" && <span className="font-display text-micro font-bold uppercase text-red-400">Canceled</span>}
                    {g.status === "postponed" && <span className="font-display text-micro font-bold uppercase text-yellow-400">Postponed</span>}
                  </div>

                  {/* Date + Type */}
                  <div className="md:col-span-2">
                    <div className="text-body-sm text-fg">{g.date}{g.time ? ` · ${g.time}` : ""}</div>
                    <div className="mt-0.5 font-display text-micro font-bold uppercase text-fg-subtle">{GAME_TYPE_LABELS[g.gameType]}</div>
                  </div>

                  {/* Score — beside date + opponent on mobile */}
                  <div className="row-span-2 self-start text-right font-perf text-h4 font-bold text-fg md:order-4 md:col-span-1 md:row-span-1 md:self-center md:text-left md:text-body-sm">{g.score || "—"}</div>

                  {/* Opponent */}
                  <div className="md:order-3 md:col-span-3">
                    <div className="font-display text-body-sm font-bold uppercase text-fg">{g.opponent}</div>
                    {g.eventName && <div className="mt-0.5 font-display text-micro font-bold uppercase text-fg-subtle">{g.eventName}</div>}
                  </div>

                  {/* Venue */}
                  <div className="col-span-2 min-w-0 md:order-5 md:col-span-2">
                    {g.venue ? (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(g.venue.name + ", " + g.venue.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/venue block no-underline"
                      >
                        <div className="truncate text-body-sm text-fg-muted transition-colors group-hover/venue:text-apex">{g.venue.name}</div>
                        <div className="truncate text-body-sm text-fg-subtle transition-colors group-hover/venue:text-fg-muted">{g.venue.address}</div>
                      </a>
                    ) : (
                      <span className="text-body-sm text-fg-subtle">—</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="relative col-span-2 -mx-2 flex items-center gap-1 empty:hidden md:order-6 md:col-span-2 md:mx-0 md:justify-end">
                    {!g.isStatic && g.status === "live" && isCoach && (
                      <a href={`/teams/${teamId}/game/${g.id}/score`} className={cn(linkCls, "text-apex hover:text-apex-bright")}>Score</a>
                    )}
                    {!g.isStatic && g.status === "live" && (
                      <a href={`/teams/${teamId}/game/${g.id}`} className={cn(linkCls, "text-fg-muted hover:text-fg")}>Watch</a>
                    )}
                    {!g.isStatic && g.status === "upcoming" && isCoach && (
                      <a href={`/teams/${teamId}/game/${g.id}`} className={cn(linkCls, "text-fg-muted hover:text-fg")}>Manage</a>
                    )}
                    {!g.isStatic && g.status === "final" && (
                      <a href={`/teams/${teamId}/game/${g.id}`} className={cn(linkCls, "text-fg-subtle hover:text-fg")}>Box Score</a>
                    )}

                    {/* Coach menu — available for upcoming, live, postponed, and final games */}
                    {!g.isStatic && isCoach && g.status !== "canceled" && (
                      <div className="relative ml-auto md:ml-0">
                        <button onClick={() => setMenuOpen(menuOpen === g.id ? null : g.id)} className="flex size-11 cursor-pointer items-center justify-center rounded-apex border-none bg-transparent text-body text-fg-subtle transition-colors hover:bg-raised hover:text-fg">&#8942;</button>
                        {menuOpen === g.id && (
                          <div className="absolute right-0 top-12 z-20 min-w-44 overflow-hidden rounded-apex border border-line-strong bg-surface py-1 shadow-panel">
                            {g.status === "live" && (
                              <button onClick={() => { postponeGame(teamId, g.id); refresh(); setMenuOpen(null); }} className={cn(menuItemCls, "text-yellow-400")}>Rain Delay / PPD</button>
                            )}
                            {(g.status === "upcoming" || g.status === "postponed") && (
                              <button onClick={() => { postponeGame(teamId, g.id); refresh(); setMenuOpen(null); }} className={cn(menuItemCls, "text-yellow-400")}>Postpone</button>
                            )}
                            {(g.status === "upcoming" || g.status === "live" || g.status === "postponed") && (
                              <button onClick={() => { cancelGame(teamId, g.id); refresh(); setMenuOpen(null); }} className={cn(menuItemCls, "text-red-400")}>Cancel Game</button>
                            )}
                            <button onClick={() => { if (confirm("Delete this game permanently?")) { deleteGame(teamId, g.id); refresh(); } setMenuOpen(null); }} className={cn(menuItemCls, "text-red-400/80")}>Delete</button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {showLogin && <CoachLogin teamId={teamId} onSuccess={() => { setIsCoach(true); setShowLogin(false); }} onCancel={() => setShowLogin(false)} />}
      {showAddGame && <AddGameForm teamId={teamId} onCreated={() => { refresh(); setShowAddGame(false); }} onCancel={() => setShowAddGame(false)} />}
    </>
  );
}
