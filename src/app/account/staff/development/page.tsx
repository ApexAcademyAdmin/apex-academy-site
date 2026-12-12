"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TEAM_LABEL } from "@/lib/player-profile";
import { DashCard, DashEmpty, DashHeader } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { DevelopmentBoard } from "@/components/dashboard/DevelopmentBoard";
import { FilmRoom } from "@/components/dashboard/FilmRoom";
import { cn } from "@/components/ui/cn";

type Player = { id: string; first_name: string | null; last_name: string | null; apex_team: string | null; jersey_number: string | null; graduation_year: string | null; primary_position: string | null };
type Counts = Record<string, { goals: number; notes: number; last: string | null }>;

const name = (p: { first_name?: unknown; last_name?: unknown }) => [p.first_name, p.last_name].filter(Boolean).join(" ") || "Unnamed player";
const ago = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : d < 30 ? `${d} days ago` : new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

function StaffDevelopment() {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [counts, setCounts] = useState<Counts>({});
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("all");

  async function loadCounts() {
    const { data } = await createClient().from("development_notes").select("player_id,kind,status,created_at");
    const c: Counts = {};
    for (const n of data ?? []) {
      const x = (c[n.player_id] ??= { goals: 0, notes: 0, last: null });
      if (n.kind === "goal") { if (n.status === "active") x.goals++; } else x.notes++;
      if (!x.last || n.created_at > x.last) x.last = n.created_at;
    }
    setCounts(c);
  }

  useEffect(() => {
    (async () => {
      const { data } = await createClient().from("player_profiles").select("id,first_name,last_name,apex_team,jersey_number,graduation_year,primary_position").order("last_name");
      setPlayers((data as Player[]) ?? []);
      // Deep link from the Discord /film confirmation: ?player=<id>
      const want = new URLSearchParams(window.location.search).get("player");
      if (want && (data ?? []).some((p) => p.id === want)) setSel(want);
    })();
    loadCounts();
  }, []);

  const shown = (players ?? []).filter((p) => name(p).toLowerCase().includes(q.toLowerCase()) && (team === "all" || (team === "none" ? !p.apex_team : p.apex_team === team)));
  const current = players?.find((p) => p.id === sel) ?? null;

  return (
    <>
      <DashHeader eyebrow="Staff" title="Player" accent="Development" intro="Practice film, coach notes and hitting, pitching and fielding goals for every player. Families see their player's entries on their dashboard as soon as you save. Send film from Discord with /film in #practice-film." />
      {players === null ? <div className="h-64 animate-pulse rounded-apex bg-surface" /> : (
        <div className="grid items-start gap-4 lg:grid-cols-12">
          <DashCard title={`Players · ${shown.length}`} className="lg:sticky lg:top-6 lg:col-span-4" pad={false}>
            <div className="grid gap-2 border-b border-line p-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search players" aria-label="Search players" className="w-full rounded-apex border border-line-strong bg-ink px-3 py-2 text-body-sm text-fg focus:border-apex focus:outline-none" />
              <select value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Filter by team" className="w-full cursor-pointer rounded-apex border border-line-strong bg-ink px-3 py-2 text-body-sm text-fg focus:border-apex focus:outline-none">
                <option value="all">All teams</option>
                <option value="premier">Apex Premier</option>
                <option value="prospects">Apex Prospects</option>
                <option value="none">No team set</option>
              </select>
            </div>
            <ul className="max-h-[32rem] list-none divide-y divide-line overflow-y-auto lg:max-h-[calc(100vh-14rem)]">
              {shown.map((p) => {
                const c = counts[p.id];
                return (
                  <li key={p.id}>
                    <button type="button" onClick={() => setSel(p.id)} aria-pressed={sel === p.id} className={cn("flex w-full cursor-pointer items-center gap-3 border-none px-4 py-3 text-left transition-colors", sel === p.id ? "bg-apex/[0.08]" : "bg-transparent hover:bg-white/[0.02]")}>
                      <span className="w-8 shrink-0 font-perf text-body-sm font-bold text-apex">{p.jersey_number ? `#${p.jersey_number}` : "—"}</span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate font-display text-body-sm font-bold uppercase", sel === p.id ? "text-apex" : "text-fg")}>{name(p)}</span>
                        <span className="block truncate text-body-sm text-fg-subtle">
                          {c ? [c.goals && `${c.goals} open goal${c.goals === 1 ? "" : "s"}`, c.notes && `${c.notes} note${c.notes === 1 ? "" : "s"}`, c.last && `updated ${ago(c.last)}`].filter(Boolean).join(" · ")
                            : [p.apex_team && TEAM_LABEL[p.apex_team], p.primary_position].filter(Boolean).join(" · ") || "No entries yet"}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
              {!shown.length && <li className="px-4 py-6 text-body-sm text-fg-muted">No players match.</li>}
            </ul>
          </DashCard>

          <div className="min-w-0 lg:col-span-8">
            {!current ? (
              <DashCard><DashEmpty title="Select A Player">Choose a player on the left to add goals and notes.</DashEmpty></DashCard>
            ) : (
              <>
                <div className="mb-4">
                  <h2 className="truncate font-display text-h3 font-extrabold uppercase leading-tight text-fg">{name(current)}</h2>
                  <p className="mt-1 text-body-sm text-fg-subtle">{[current.apex_team && TEAM_LABEL[current.apex_team], current.graduation_year && `Class of ${current.graduation_year}`, current.primary_position].filter(Boolean).join(" · ") || "No team set"}</p>
                </div>
                <div className="grid gap-4">
                  <FilmRoom key={`film-${current.id}`} playerId={current.id} playerName={name(current)} editable />
                  <DevelopmentBoard key={current.id} playerId={current.id} playerName={name(current)} editable onChange={loadCounts} />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default function Page() {
  return <StaffOnly><StaffDevelopment /></StaffOnly>;
}
