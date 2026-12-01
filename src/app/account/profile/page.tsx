"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { activeFields, PROFILE_FIELDS, PROFILE_GROUPS, profileCompletion, toValues, type ProfileValues } from "@/lib/player-profile";
import { Button, Input, Label, Select } from "@/components/ui";
import { DashCard, DashHeader, StatusPill } from "@/components/dashboard/ui";
import { PlayerCard } from "@/components/dashboard/PlayerCard";
import { VideoPreview } from "@/components/dashboard/HighlightVideo";
import { PlayerTabs } from "@/components/dashboard/PlayerTabs";
import { playerName, readSelectedPlayer, writeSelectedPlayer, type FamilyPlayer, getFamilyId } from "@/lib/family";

const GROUP_INTRO: Record<string, string> = {
  Metrics: "Only the numbers coaches ask for at your position. Use verified measurements from a showcase or Apex testing.",
  Recruiting: "Let coaches know where you stand.",
};

const NEW = "new";

export default function ProfilePage() {
  const [uid, setUid] = useState<string | null>(null);
  const [players, setPlayers] = useState<FamilyPlayer[]>([]);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(true);
  const [values, setValues] = useState<ProfileValues>({});
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function show(p: FamilyPlayer | null) {
    setProfileId(p?.id ?? null);
    setValues(toValues(p as Record<string, unknown> | null));
    setIsPublic(p ? p.status === "published" : true);
    setMsg(null);
    writeSelectedPlayer(p?.id ?? null);
  }

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const fid = await getFamilyId(sb, user.id);
      setUid(fid);
      const { data } = await sb.from("player_profiles").select("*").eq("user_id", fid).order("created_at");
      const list = (data ?? []) as FamilyPlayer[];
      setPlayers(list);
      const want = readSelectedPlayer();
      const first = want === NEW ? null : list.find((p) => p.id === want) ?? list[0] ?? null;
      setProfileId(first?.id ?? null);
      setValues(toValues(first as Record<string, unknown> | null));
      setIsPublic(first ? first.status === "published" : true);
      setLoaded(true);
    })();
  }, []);

  async function remove() {
    if (!profileId) return show(players[0] ?? null);
    const p = players.find((x) => x.id === profileId);
    if (!window.confirm(`Remove ${playerName(p) || "this player"} from your account? Their profile will be deleted.`)) return;
    await createClient().from("player_profiles").delete().eq("id", profileId);
    const rest = players.filter((x) => x.id !== profileId);
    setPlayers(rest);
    show(rest[0] ?? null);
  }

  const set = (k: string, v: string) => {
    setMsg(null);
    setValues((prev) => ({ ...prev, [k]: v }));
  };
  const fields = activeFields(values);
  const pct = profileCompletion(values);

  async function save() {
    if (!uid) return;
    setSaving(true);
    setMsg(null);
    // Save every known column; fields that no longer apply (e.g. pop time after switching off catcher) are cleared.
    const active = new Set(fields.map((f) => f.key));
    const row: Record<string, string | null> = { user_id: uid, status: isPublic ? "published" : "draft" };
    for (const f of PROFILE_FIELDS) row[f.key] = active.has(f.key) ? values[f.key]?.trim() || null : null;
    if (!row.first_name || !row.last_name) {
      setSaving(false);
      return setMsg({ ok: false, text: "Add the player's first and last name." });
    }
    const sb = createClient();
    const { data, error } = profileId
      ? await sb.from("player_profiles").update(row).eq("id", profileId).select("*").single()
      : await sb.from("player_profiles").insert(row).select("*").single();
    setSaving(false);
    if (error || !data) return setMsg({ ok: false, text: error?.message ?? "Couldn't save." });
    const saved = data as FamilyPlayer;
    setProfileId(saved.id);
    writeSelectedPlayer(saved.id);
    setPlayers((prev) => (prev.some((x) => x.id === saved.id) ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved]));
    setMsg({ ok: true, text: "Profile saved." });
  }

  const currentName = playerName(values as Record<string, unknown>);
  const tabs = [
    ...players.map((p) => ({ id: p.id, label: playerName(p) || "Unnamed Player", sub: [p.graduation_year && `Class of ${p.graduation_year}`, p.primary_position].filter(Boolean).join(" · ") || undefined })),
    ...(profileId === null && players.length > 0 ? [{ id: NEW, label: currentName || "New Player", sub: "Not saved yet" }] : []),
  ];

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="Player"
        accent="Profile"
        intro={players.length > 1 ? "Each of your players has their own recruiting profile. Choose a player to edit." : "Your recruiting profile — what college coaches see first. Keep it accurate and up to date."}
        action={<StatusPill tone={pct === 100 ? "green" : "amber"}>{pct}% Complete</StatusPill>}
      />

      <PlayerTabs
        tabs={tabs}
        active={profileId ?? (players.length ? NEW : null)}
        onSelect={(id) => id !== NEW && show(players.find((p) => p.id === id) ?? null)}
        onAdd={loaded && (profileId !== null || players.length === 0) ? () => { show(null); } : undefined}
        addLabel={players.length ? "Add Another Player" : "Add Player"}
      />

      {/* Live preview: identical to the public profile page */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Profile Preview · exactly what the public sees</p>
        {profileId && isPublic && (
          <a href={`/players/${profileId}`} target="_blank" rel="noopener noreferrer" className="font-display text-micro font-bold uppercase text-apex no-underline hover:underline">View Public Profile →</a>
        )}
      </div>
      <PlayerCard v={values} className="mb-8" />

      <div className="space-y-4">
        {PROFILE_GROUPS.map((g) => {
          const gf = fields.filter((f) => f.group === g);
          if (!gf.length) {
            return g === "Metrics" ? (
              <DashCard key={g} title={g}>
                <p className="text-body-sm text-fg-muted">Select your position above to see the metrics coaches look for.</p>
              </DashCard>
            ) : null;
          }
          return (
            <DashCard key={g} title={g}>
              {GROUP_INTRO[g] && <p className="-mt-1 mb-4 text-body-sm text-fg-muted">{GROUP_INTRO[g]}</p>}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gf.map((f) => (
                  <div key={f.key} className={f.type === "url" ? "sm:col-span-2" : undefined}>
                    <Label htmlFor={f.key}>
                      {f.label}
                      {f.optional && <span className="ml-1 font-sans text-micro font-normal normal-case tracking-normal text-fg-subtle">(optional)</span>}
                    </Label>
                    {f.type === "select" ? (
                      <Select id={f.key} value={values[f.key] ?? ""} disabled={!loaded} onChange={(e) => set(f.key, e.target.value)}>
                        <option value="">Select</option>
                        {(f.options ?? []).map((o) => {
                          const value = typeof o === "string" ? o : o.value;
                          return <option key={value} value={value}>{typeof o === "string" ? o : o.label}</option>;
                        })}
                      </Select>
                    ) : (
                      <Input
                        id={f.key}
                        type={f.type === "url" ? "url" : "text"}
                        inputMode={f.group === "Metrics" || ["gpa", "weight", "sat_score", "act_score"].includes(f.key) ? "decimal" : undefined}
                        value={values[f.key] ?? ""}
                        disabled={!loaded}
                        placeholder={f.placeholder}
                        onChange={(e) => set(f.key, e.target.value)}
                      />
                    )}
                    {f.hint && <p className="mt-1.5 text-micro text-fg-subtle">{f.hint}</p>}
                    {f.key === "highlight_url" && <VideoPreview url={values.highlight_url ?? ""} />}
                  </div>
                ))}
              </div>
            </DashCard>
          );
        })}
      </div>

      <DashCard title="Visibility" className="mt-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={isPublic} onChange={(e) => { setIsPublic(e.target.checked); setMsg(null); }} className="mt-1 size-4 accent-[var(--color-apex)]" />
          <span>
            <span className="block font-display text-body-sm font-bold uppercase text-fg">Public profile</span>
            <span className="block text-body-sm text-fg-muted">Show this profile on apexacademy.gg and on your team&apos;s roster so college coaches can find you. Turn it off to keep it visible only to you and Apex staff.</span>
          </span>
        </label>
      </DashCard>

      {(players.length > 1 || (profileId === null && players.length > 0)) && (
        <div className="mt-4 flex justify-end">
          <button type="button" onClick={remove} className="cursor-pointer border-none bg-transparent font-display text-micro font-bold uppercase text-fg-subtle hover:text-red-300">
            {profileId ? `Remove ${currentName || "this player"}` : "Discard new player"}
          </button>
        </div>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-end gap-4 border-t border-line bg-ink/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-body-sm text-apex" : "text-body-sm text-red-300"}>{msg.text}</p>}
        <Button onClick={save} disabled={!loaded || saving} loading={saving}>{saving ? "Saving..." : profileId ? `Save ${values.first_name?.trim() || "Profile"}` : "Save New Player"}</Button>
      </div>
    </>
  );
}
