"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PROFILE_FIELDS } from "@/lib/player-profile";
import { Button, Input, Label, Select } from "@/components/ui";
import { DashCard, DashHeader, StatusPill } from "@/components/dashboard/ui";

type Values = Record<string, string>;
const GROUPS = [...new Set(PROFILE_FIELDS.map((f) => f.group))];

export default function ProfilePage() {
  const [uid, setUid] = useState<string | null>(null);
  const [values, setValues] = useState<Values>({});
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
      if (data) setValues(Object.fromEntries(PROFILE_FIELDS.map((f) => [f.key, (data as Record<string, unknown>)[f.key] ? String((data as Record<string, unknown>)[f.key]) : ""])));
      setLoaded(true);
    })();
  }, []);

  const filled = PROFILE_FIELDS.filter((f) => values[f.key]?.trim()).length;
  const pct = Math.round((filled / PROFILE_FIELDS.length) * 100);

  async function save() {
    if (!uid) return;
    setSaving(true);
    setMsg(null);
    const row: Record<string, string | null> = { user_id: uid };
    for (const f of PROFILE_FIELDS) row[f.key] = values[f.key]?.trim() || null;
    const { error } = await createClient().from("player_profiles").upsert(row, { onConflict: "user_id" });
    setSaving(false);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "Profile saved." });
  }

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="Player"
        accent="Profile"
        intro="Coaches use this to get to know you as a player. Keep it current as your numbers improve."
        action={<StatusPill tone={pct === 100 ? "green" : "amber"}>{pct}% Complete</StatusPill>}
      />

      <div className="mb-6 h-1 overflow-hidden rounded-apex bg-line">
        <div className="slant h-full origin-left bg-apex transition-[width] duration-(--dur-slow)" style={{ width: `${pct}%` }} />
      </div>

      <div className="space-y-4">
        {GROUPS.map((g) => (
          <DashCard key={g} title={g}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PROFILE_FIELDS.filter((f) => f.group === g).map((f) => (
                <div key={f.key} className={f.type === "url" ? "sm:col-span-2" : undefined}>
                  <Label htmlFor={f.key}>{f.label}</Label>
                  {f.type === "select" ? (
                    <Select id={f.key} value={values[f.key] ?? ""} disabled={!loaded} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}>
                      <option value="">Select</option>
                      {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                    </Select>
                  ) : (
                    <Input id={f.key} type={f.type === "url" ? "url" : "text"} value={values[f.key] ?? ""} disabled={!loaded} placeholder={f.placeholder} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                  )}
                </div>
              ))}
            </div>
          </DashCard>
        ))}
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-end gap-4 border-t border-line bg-ink/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-body-sm text-apex" : "text-body-sm text-red-300"}>{msg.text}</p>}
        <Button onClick={save} disabled={!loaded || saving} loading={saving}>{saving ? "Saving..." : "Save Profile"}</Button>
      </div>
    </>
  );
}
