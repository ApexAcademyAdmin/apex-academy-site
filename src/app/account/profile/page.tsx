"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { activeFields, PROFILE_FIELDS, PROFILE_GROUPS, profileCompletion, toValues, type ProfileValues } from "@/lib/player-profile";
import { Button, Input, Label, Select } from "@/components/ui";
import { DashCard, DashHeader, StatusPill } from "@/components/dashboard/ui";
import { PlayerCard } from "@/components/dashboard/PlayerCard";
import { VideoPreview } from "@/components/dashboard/HighlightVideo";

const GROUP_INTRO: Record<string, string> = {
  Metrics: "Only the numbers coaches ask for at your position. Use verified measurements from a showcase or Apex testing.",
  Recruiting: "Let coaches know where you stand.",
};

export default function ProfilePage() {
  const [uid, setUid] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(true);
  const [values, setValues] = useState<ProfileValues>({});
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      setUid(user.id);
      const { data } = await sb.from("player_profiles").select("*").eq("user_id", user.id).maybeSingle();
      setValues(toValues(data as Record<string, unknown> | null));
      if (data) {
        setProfileId(data.id);
        setIsPublic(data.status === "published");
      }
      setLoaded(true);
    })();
  }, []);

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
    const { data, error } = await createClient().from("player_profiles").upsert(row, { onConflict: "user_id" }).select("id").single();
    if (data) setProfileId(data.id);
    setSaving(false);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Profile saved." });
  }

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="Player"
        accent="Profile"
        intro="Your recruiting profile — what college coaches see first. Keep it accurate and up to date."
        action={<StatusPill tone={pct === 100 ? "green" : "amber"}>{pct}% Complete</StatusPill>}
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

      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-end gap-4 border-t border-line bg-ink/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-body-sm text-apex" : "text-body-sm text-red-300"}>{msg.text}</p>}
        <Button onClick={save} disabled={!loaded || saving} loading={saving}>{saving ? "Saving..." : "Save Profile"}</Button>
      </div>
    </>
  );
}
