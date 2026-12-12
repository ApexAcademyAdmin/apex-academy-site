"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DashCard, DashEmpty, DashHeader } from "@/components/dashboard/ui";
import { PlayerTabs } from "@/components/dashboard/PlayerTabs";
import { DevelopmentBoard } from "@/components/dashboard/DevelopmentBoard";
import { FilmRoom } from "@/components/dashboard/FilmRoom";
import { getFamilyId, playerName, readSelectedPlayer, writeSelectedPlayer, type FamilyPlayer } from "@/lib/family";

export default function DevelopmentPage() {
  const [players, setPlayers] = useState<FamilyPlayer[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const fid = await getFamilyId(sb, user.id);
      const { data } = await sb.from("player_profiles").select("id,first_name,last_name,created_at,graduation_year,primary_position").eq("user_id", fid).order("created_at");
      const list = (data ?? []) as FamilyPlayer[];
      setPlayers(list);
      const want = readSelectedPlayer();
      setSel(list.find((p) => p.id === want)?.id ?? list[0]?.id ?? null);
    })();
  }, []);

  const current = players?.find((p) => p.id === sel) ?? null;

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="Player"
        accent="Development"
        intro="Practice film with notes from your Apex coaches, plus hitting, pitching and fielding goals, updated throughout the year."
      />
      {players === null ? <div className="h-64 animate-pulse rounded-apex bg-surface" /> : !current ? (
        <DashCard><DashEmpty title="No Player Yet">Once your player is on your account, their development goals and coach notes will appear here.</DashEmpty></DashCard>
      ) : (
        <>
          <PlayerTabs
            tabs={players.map((p) => ({ id: p.id, label: playerName(p) || "Unnamed Player", sub: [p.graduation_year && `Class of ${p.graduation_year}`, p.primary_position].filter(Boolean).join(" · ") || undefined }))}
            active={sel}
            onSelect={(id) => { setSel(id); writeSelectedPlayer(id); }}
          />
          <div className="grid gap-4">
            <FilmRoom key={current.id} playerId={current.id} playerName={playerName(current) || "Your player"} />
            <DevelopmentBoard playerId={current.id} playerName={playerName(current) || "Your player"} />
          </div>
        </>
      )}
    </>
  );
}
