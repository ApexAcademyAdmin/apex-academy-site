"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DashCard, DashEmpty, DashHeader } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { ResetPassword } from "@/components/dashboard/ResetPassword";
import { cn } from "@/components/ui/cn";

type Player = { id: string; user_id: string; first_name: string | null; last_name: string | null; graduation_year: string | null; primary_position: string | null; jersey_number: string | null; school: string | null; highlight_url: string | null; exit_velocity: string | null; pitching_velocity: string | null };

function StaffPlayers() {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");

  async function load() {
    const sb = createClient();
    const { data } = await sb.from("player_profiles").select("id,user_id,first_name,last_name,graduation_year,primary_position,jersey_number,school,highlight_url,exit_velocity,pitching_velocity").order("last_name");
    setPlayers((data as Player[]) ?? []);
  }
  useEffect(() => {
    (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const name = (p: Player) => [p.first_name, p.last_name].filter(Boolean).join(" ") || "Unnamed player";
  const shown = (players ?? []).filter((p) => name(p).toLowerCase().includes(q.toLowerCase()));
  const current = players?.find((p) => p.id === sel) ?? null;
  return (
    <>
      <DashHeader eyebrow="Staff" title="Player" accent="Profiles" intro="Every player with an account and a saved profile. Select a player to see their recruiting profile." />
      {players === null ? <div className="h-64 animate-pulse rounded-apex bg-surface" /> : players.length === 0 ? (
        <DashCard><DashEmpty title="No Player Profiles Yet">Players appear here once they create an account and save their Player Profile.</DashEmpty></DashCard>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <DashCard title={`Players · ${players.length}`} className="lg:col-span-4" pad={false}>
            <div className="border-b border-line p-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search players" aria-label="Search players" className="w-full rounded-apex border border-line-strong bg-ink px-3 py-2 text-body-sm text-fg focus:border-apex focus:outline-none" />
            </div>
            <ul className="max-h-[36rem] list-none divide-y divide-line overflow-y-auto">
              {shown.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setSel(p.id)} aria-pressed={sel === p.id} className={cn("flex w-full cursor-pointer items-center gap-3 border-none px-4 py-3 text-left transition-colors", sel === p.id ? "bg-apex/[0.08]" : "bg-transparent hover:bg-white/[0.02]")}>
                    <span className="w-8 shrink-0 font-perf text-body-sm font-bold text-apex">{p.jersey_number ? `#${p.jersey_number}` : "—"}</span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate font-display text-body-sm font-bold uppercase", sel === p.id ? "text-apex" : "text-fg")}>{name(p)}</span>
                      <span className="block text-body-sm text-fg-subtle">{[p.graduation_year, p.primary_position].filter(Boolean).join(" · ") || "Profile incomplete"}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </DashCard>

          <div className="space-y-4 lg:col-span-8">
            {!current ? (
              <DashCard><DashEmpty title="Select A Player">Choose a player on the left to see their profile.</DashEmpty></DashCard>
            ) : (
              <>
                <DashCard title={name(current)}>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-body-sm sm:grid-cols-4">
                    {([["Grad", current.graduation_year], ["Position", current.primary_position], ["School", current.school], ["Exit velo", current.exit_velocity], ["Pitch velo", current.pitching_velocity]] as const).map(([k, val]) => (
                      <div key={k}><dt className="font-display text-micro font-bold uppercase text-fg-subtle">{k}</dt><dd className="text-fg">{val || "—"}</dd></div>
                    ))}
                    {current.highlight_url && <div className="col-span-2"><dt className="font-display text-micro font-bold uppercase text-fg-subtle">Highlights</dt><dd><a href={current.highlight_url} target="_blank" rel="noopener noreferrer" className="break-all text-apex no-underline hover:underline">Watch video</a></dd></div>}
                  </dl>
                  <div className="mt-5 border-t border-line pt-4"><ResetPassword userId={current.user_id} name={name(current)} /></div>
                </DashCard>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default function Page() {
  return <StaffOnly><StaffPlayers /></StaffOnly>;
}
