"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GALLERY, GALLERY_SECTIONS } from "@/lib/gallery";
import { DashCard, DashEmpty, DashHeader, StatusPill } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { cn } from "@/components/ui/cn";

type Player = { user_id: string; first_name: string | null; last_name: string | null; graduation_year: string | null; primary_position: string | null; jersey_number: string | null; school: string | null; highlight_url: string | null; exit_velocity: string | null; pitching_velocity: string | null };

function StaffPlayers() {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [tags, setTags] = useState<Record<string, Set<string>>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  async function load() {
    const sb = createClient();
    const [p, t] = await Promise.all([
      sb.from("player_profiles").select("user_id,first_name,last_name,graduation_year,primary_position,jersey_number,school,highlight_url,exit_velocity,pitching_velocity").order("last_name"),
      sb.from("photo_tags").select("user_id,photo_src"),
    ]);
    setPlayers((p.data as Player[]) ?? []);
    const m: Record<string, Set<string>> = {};
    for (const r of t.data ?? []) (m[r.user_id] ??= new Set()).add(r.photo_src);
    setTags(m);
  }
  useEffect(() => {
    (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const name = (p: Player) => [p.first_name, p.last_name].filter(Boolean).join(" ") || "Unnamed player";
  const shown = (players ?? []).filter((p) => name(p).toLowerCase().includes(q.toLowerCase()));
  const current = players?.find((p) => p.user_id === sel) ?? null;
  const mine = (sel && tags[sel]) || new Set<string>();
  const photos = useMemo(() => GALLERY.filter((p) => cat === "all" || p.cat === cat), [cat]);

  async function toggle(src: string) {
    if (!sel) return;
    const sb = createClient();
    const next = { ...tags, [sel]: new Set(mine) };
    if (mine.has(src)) {
      next[sel].delete(src);
      setTags(next);
      await sb.from("photo_tags").delete().eq("user_id", sel).eq("photo_src", src);
    } else {
      next[sel].add(src);
      setTags(next);
      const { data: { user } } = await sb.auth.getUser();
      await sb.from("photo_tags").insert({ user_id: sel, photo_src: src, created_by: user?.id });
    }
  }

  return (
    <>
      <DashHeader eyebrow="Staff" title="Players &" accent="Photos" intro="Every player with an account and a profile. Select a player, then click gallery photos to tag them. Tagged photos appear in that player's My Photos." />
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
                <li key={p.user_id}>
                  <button type="button" onClick={() => setSel(p.user_id)} aria-pressed={sel === p.user_id} className={cn("flex w-full cursor-pointer items-center gap-3 border-none px-4 py-3 text-left transition-colors", sel === p.user_id ? "bg-apex/[0.08]" : "bg-transparent hover:bg-white/[0.02]")}>
                    <span className="w-8 shrink-0 font-perf text-body-sm font-bold text-apex">{p.jersey_number ? `#${p.jersey_number}` : "—"}</span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate font-display text-body-sm font-bold uppercase", sel === p.user_id ? "text-apex" : "text-fg")}>{name(p)}</span>
                      <span className="block text-body-sm text-fg-subtle">{[p.graduation_year, p.primary_position].filter(Boolean).join(" · ") || "Profile incomplete"}</span>
                    </span>
                    <StatusPill tone={tags[p.user_id]?.size ? "green" : "neutral"}>{tags[p.user_id]?.size ?? 0}</StatusPill>
                  </button>
                </li>
              ))}
            </ul>
          </DashCard>

          <div className="space-y-4 lg:col-span-8">
            {!current ? (
              <DashCard><DashEmpty title="Select A Player">Choose a player on the left to see their profile and tag their photos.</DashEmpty></DashCard>
            ) : (
              <>
                <DashCard title={name(current)} action={<StatusPill tone="green">{mine.size} Tagged</StatusPill>}>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-body-sm sm:grid-cols-4">
                    {([["Grad", current.graduation_year], ["Position", current.primary_position], ["School", current.school], ["Exit velo", current.exit_velocity], ["Pitch velo", current.pitching_velocity]] as const).map(([k, val]) => (
                      <div key={k}><dt className="font-display text-micro font-bold uppercase text-fg-subtle">{k}</dt><dd className="text-fg">{val || "—"}</dd></div>
                    ))}
                    {current.highlight_url && <div className="col-span-2"><dt className="font-display text-micro font-bold uppercase text-fg-subtle">Highlights</dt><dd><a href={current.highlight_url} target="_blank" rel="noopener noreferrer" className="break-all text-apex no-underline hover:underline">Watch video</a></dd></div>}
                  </dl>
                </DashCard>
                <DashCard title="Tag Photos" action={
                  <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter photos" className="cursor-pointer rounded-apex border border-line-strong bg-ink px-2 py-1 text-body-sm text-fg">
                    <option value="all">All photos</option>
                    {GALLERY_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                }>
                  <ul className="grid list-none grid-cols-3 gap-2 md:grid-cols-4">
                    {photos.map((p) => {
                      const on = mine.has(p.src);
                      return (
                        <li key={p.src}>
                          <button type="button" onClick={() => toggle(p.src)} aria-pressed={on} aria-label={`${on ? "Untag" : "Tag"}: ${p.alt}`} className={cn("relative block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-apex border-2 transition-colors", on ? "border-apex" : "border-transparent hover:border-line-strong")}>
                            <Image src={p.thumb} alt="" fill sizes="12rem" className={cn("object-cover transition-opacity", !on && "opacity-80")} />
                            {on && <span className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-apex bg-apex text-ink"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-3.5"><path d="M3.5 8.5l3 3 6-7" /></svg></span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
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
