"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ALL_TEAMS } from "@/lib/team-data";
import { getGames } from "@/lib/game-store";
import type { Game } from "@/lib/scoring-types";
import { LIVE_ENABLED } from "@/lib/constants";
import { Badge, Button, Card, Container, Eyebrow, LiveDot, Section } from "@/components/ui";

const LIVE_FEATURES = ["Live Streaming", "Live Scoring", "Box Scores", "Player Stats"];

/** Live-game banner shown under the hero. Renders nothing while LIVE_ENABLED is off. */
export function HomeLiveBanner() {
  const [liveGames, setLiveGames] = useState<(Game & { teamName: string })[]>([]);

  useEffect(() => {
    if (!LIVE_ENABLED) return;
    const games: (Game & { teamName: string })[] = [];
    for (const team of Object.values(ALL_TEAMS)) {
      for (const g of getGames(team.id)) {
        if (g.status === "live") games.push({ ...g, teamName: team.name });
      }
    }
    setLiveGames(games);
  }, []);

  if (!LIVE_ENABLED || liveGames.length === 0) return null;
  return (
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
  );
}

/** Apex Live section. Renders nothing while LIVE_ENABLED is off. */
export function HomeLiveSection() {
  if (!LIVE_ENABLED) return null;
  return (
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
  );
}
