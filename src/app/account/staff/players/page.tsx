"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { activeFields, PROFILE_FIELDS, profileCompletion, TEAM_LABEL, toValues, type ProfileValues } from "@/lib/player-profile";
import { DashCard, DashEmpty, DashHeader, StatusPill } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { FamilyLogins } from "@/components/dashboard/FamilyLogins";
import { DevelopmentBoard } from "@/components/dashboard/DevelopmentBoard";
import { ProfileFields } from "@/components/dashboard/ProfileFields";
import { Button } from "@/components/ui";
import { cn } from "@/components/ui/cn";

type Player = Record<string, unknown> & { id: string; user_id: string | null; status: string | null; first_name: string | null; last_name: string | null; apex_team: string | null; jersey_number: string | null; graduation_year: string | null; primary_position: string | null };

const INTROS: Record<string, string> = {
  Metrics: "Verified numbers from Apex testing or a showcase. Metrics follow the positions set above.",
};
const name = (p: { first_name?: unknown; last_name?: unknown }) => [p.first_name, p.last_name].filter(Boolean).join(" ") || "Unnamed player";

function StaffPlayers() {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [team, setTeam] = useState<string>("all");
  const [values, setValues] = useState<ProfileValues>({});
  const [isPublic, setIsPublic] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await createClient().from("player_profiles").select("*").order("last_name");
      setPlayers((data as Player[]) ?? []);
    })();
  }, []);

  function select(p: Player) {
    if (dirty && !window.confirm("You have unsaved changes. Leave this player without saving?")) return;
    setSel(p.id);
    setValues(toValues(p));
    setIsPublic(p.status === "published");
    setDirty(false);
    setMsg(null);
  }
  const set = (k: string, v: string) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    setDirty(true);
    setMsg(null);
  };

  async function save() {
    if (!sel) return;
    const active = new Set(activeFields(values).map((f) => f.key));
    const row: Record<string, string | null> = { status: isPublic ? "published" : "draft" };
    for (const f of PROFILE_FIELDS) row[f.key] = active.has(f.key) ? values[f.key]?.trim() || null : null;
    if (!row.first_name || !row.last_name) return setMsg({ ok: false, text: "First and last name are required." });
    setSaving(true);
    const { data, error } = await createClient().from("player_profiles").update(row).eq("id", sel).select("*").single();
    setSaving(false);
    if (error || !data) return setMsg({ ok: false, text: "Couldn't save. Please try again." });
    setPlayers((prev) => (prev ?? []).map((p) => (p.id === sel ? (data as Player) : p)));
    setDirty(false);
    setMsg({ ok: true, text: `${name(data as Player)} saved. The family sees it right away.` });
  }

  const shown = (players ?? []).filter((p) => name(p).toLowerCase().includes(q.toLowerCase()) && (team === "all" || (team === "none" ? !p.apex_team : p.apex_team === team)));
  const current = players?.find((p) => p.id === sel) ?? null;
  const pct = current ? profileCompletion(values) : 0;

  return (
    <>
      <DashHeader eyebrow="Staff" title="Player" accent="Profiles" intro="Every player in the program. Select a player to add development goals and notes, or edit their profile, metrics and team. Changes show on the family's dashboard right away." />
      {players === null ? <div className="h-64 animate-pulse rounded-apex bg-surface" /> : players.length === 0 ? (
        <DashCard><DashEmpty title="No Player Profiles Yet">Players appear here once a profile is created.</DashEmpty></DashCard>
      ) : (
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
              {shown.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => select(p)} aria-pressed={sel === p.id} className={cn("flex w-full cursor-pointer items-center gap-3 border-none px-4 py-3 text-left transition-colors", sel === p.id ? "bg-apex/[0.08]" : "bg-transparent hover:bg-white/[0.02]")}>
                    <span className="w-8 shrink-0 font-perf text-body-sm font-bold text-apex">{p.jersey_number ? `#${p.jersey_number}` : "—"}</span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate font-display text-body-sm font-bold uppercase", sel === p.id ? "text-apex" : "text-fg")}>{name(p)}</span>
                      <span className="block truncate text-body-sm text-fg-subtle">{[p.apex_team && TEAM_LABEL[p.apex_team], p.graduation_year, p.primary_position].filter(Boolean).join(" · ") || "Profile incomplete"}</span>
                    </span>
                  </button>
                </li>
              ))}
              {!shown.length && <li className="px-4 py-6 text-body-sm text-fg-muted">No players match.</li>}
            </ul>
          </DashCard>

          <div className="min-w-0 space-y-4 lg:col-span-8">
            {!current ? (
              <DashCard><DashEmpty title="Select A Player">Choose a player on the left to edit their profile.</DashEmpty></DashCard>
            ) : (
              <>
                <DashCard>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-h3 font-extrabold uppercase leading-tight text-fg">{name(values)}</h2>
                      <p className="mt-1 text-body-sm text-fg-subtle">{[values.apex_team && TEAM_LABEL[values.apex_team], values.graduation_year && `Class of ${values.graduation_year}`].filter(Boolean).join(" · ") || "No team set"}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={pct === 100 ? "green" : "amber"}>{pct}% Complete</StatusPill>
                      <StatusPill tone={isPublic ? "green" : "neutral"}>{isPublic ? "Public" : "Private"}</StatusPill>
                      {isPublic && <a href={`/players/${current.id}`} target="_blank" rel="noopener noreferrer" className="font-display text-micro font-bold uppercase text-apex no-underline hover:underline">View Public →</a>}
                    </div>
                  </div>
                  <div className="mt-5 border-t border-line pt-4"><FamilyLogins userId={current.user_id} name={name(current)} /></div>
                </DashCard>

                <DevelopmentBoard playerId={current.id} playerName={name(current)} editable />

                <ProfileFields key={current.id} values={values} onChange={set} intros={INTROS} idPrefix="staff-" />

                <DashCard title="Visibility">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" checked={isPublic} onChange={(e) => { setIsPublic(e.target.checked); setDirty(true); setMsg(null); }} className="mt-1 size-4 accent-[var(--color-apex)]" />
                    <span>
                      <span className="block font-display text-body-sm font-bold uppercase text-fg">Public profile</span>
                      <span className="block text-body-sm text-fg-muted">Shown on apexacademy.gg and the team roster for college coaches. Off keeps it visible only to the family and staff.</span>
                    </span>
                  </label>
                </DashCard>

                <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-4 border-t border-line bg-ink/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-apex lg:border lg:px-5">
                  {msg ? <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-body-sm text-apex" : "text-body-sm text-red-300"}>{msg.text}</p>
                    : dirty && <p className="text-body-sm text-amber-300">Unsaved changes</p>}
                  <Button type="button" onClick={save} disabled={saving || !dirty}>{saving ? "Saving..." : "Save Player"}</Button>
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
  return <StaffOnly><StaffPlayers /></StaffOnly>;
}
