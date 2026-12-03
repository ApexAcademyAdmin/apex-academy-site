"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { DashCard, DashEmpty, StatusPill } from "@/components/dashboard/ui";

export type DevArea = "hitting" | "pitching" | "fielding";
export type DevNote = {
  id: string;
  player_id: string;
  area: DevArea;
  kind: "note" | "goal";
  body: string;
  status: "active" | "achieved";
  created_at: string;
  updated_at: string;
  achieved_at: string | null;
};

export const DEV_AREAS: { id: DevArea; label: string }[] = [
  { id: "hitting", label: "Hitting" },
  { id: "pitching", label: "Pitching" },
  { id: "fielding", label: "Fielding" },
];

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" });
const control = "w-full rounded-apex border border-line-strong bg-ink px-3 py-2.5 text-body-sm leading-relaxed text-fg placeholder:text-fg-subtle focus:border-apex focus:outline-none";

/**
 * A player's development notes and goals, tabbed by Hitting / Pitching / Fielding.
 * Families see it read-only; staff (`editable`) add, edit, complete and delete entries.
 */
export function DevelopmentBoard({ playerId, playerName, editable = false, onChange }: { playerId: string; playerName: string; editable?: boolean; onChange?: () => void }) {
  const [notes, setNotes] = useState<DevNote[] | null>(null);
  const [area, setArea] = useState<DevArea>("hitting");
  const [kind, setKind] = useState<"note" | "goal">("note");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<{ id: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setNotes(null);
    setEditing(null);
    setDraft("");
    setErr(null);
    createClient().from("development_notes").select("*").eq("player_id", playerId).order("created_at", { ascending: false })
      .then(({ data }) => live && setNotes((data as DevNote[]) ?? []));
    return () => { live = false; };
  }, [playerId]);

  const first = playerName.split(/\s+/)[0] || "this player";
  const inArea = (notes ?? []).filter((n) => n.area === area);
  const goals = inArea.filter((n) => n.kind === "goal").sort((a, b) => (a.status === b.status ? 0 : a.status === "active" ? -1 : 1));
  const log = inArea.filter((n) => n.kind === "note");
  const count = (a: DevArea) => (notes ?? []).filter((n) => n.area === a && (n.kind === "note" || n.status === "active")).length;

  async function run(fn: () => PromiseLike<{ data: unknown; error: unknown }>, after: (d: unknown) => void) {
    setBusy(true);
    setErr(null);
    const { data, error } = await fn();
    setBusy(false);
    if (error || data === null) return setErr("Couldn't save. Please try again.");
    after(data);
    onChange?.();
  }

  const add = () => {
    const body = draft.trim();
    if (!body) return;
    run(
      () => createClient().from("development_notes").insert({ player_id: playerId, area, kind, body }).select("*").single(),
      (d) => { setNotes((p) => [d as DevNote, ...(p ?? [])]); setDraft(""); },
    );
  };
  const patch = (id: string, row: Partial<DevNote>) =>
    run(
      () => createClient().from("development_notes").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id).select("*").single(),
      (d) => { setNotes((p) => (p ?? []).map((n) => (n.id === id ? (d as DevNote) : n))); setEditing(null); },
    );
  const remove = (n: DevNote) => {
    if (!window.confirm(`Delete this ${n.kind}? ${playerName}'s family will no longer see it.`)) return;
    run(
      () => createClient().from("development_notes").delete().eq("id", n.id).select("id").single(),
      () => setNotes((p) => (p ?? []).filter((x) => x.id !== n.id)),
    );
  };

  const actions = (n: DevNote) => !editable || editing?.id === n.id ? null : (
    <div className="mt-2 flex flex-wrap gap-4">
      {n.kind === "goal" && (
        <button type="button" disabled={busy} onClick={() => patch(n.id, n.status === "active" ? { status: "achieved", achieved_at: new Date().toISOString() } : { status: "active", achieved_at: null })} className="cursor-pointer border-none bg-transparent p-0 font-display text-micro font-bold uppercase text-apex hover:underline">
          {n.status === "active" ? "Mark Achieved" : "Reopen"}
        </button>
      )}
      <button type="button" disabled={busy} onClick={() => setEditing({ id: n.id, body: n.body })} className="cursor-pointer border-none bg-transparent p-0 font-display text-micro font-bold uppercase text-fg-muted hover:text-fg">Edit</button>
      <button type="button" disabled={busy} onClick={() => remove(n)} className="cursor-pointer border-none bg-transparent p-0 font-display text-micro font-bold uppercase text-fg-subtle hover:text-red-300">Delete</button>
    </div>
  );

  const body = (n: DevNote) => editing?.id === n.id ? (
    <div className="grid gap-2">
      <textarea value={editing.body} onChange={(e) => setEditing({ id: n.id, body: e.target.value })} rows={3} maxLength={4000} aria-label={`Edit ${n.kind}`} className={control} />
      <div className="flex gap-2">
        <Button size="sm" disabled={busy || !editing.body.trim()} onClick={() => patch(n.id, { body: editing.body.trim() })}>Save</Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
      </div>
    </div>
  ) : <p className="whitespace-pre-line text-body-sm leading-relaxed text-fg">{n.body}</p>;

  return (
    <DashCard title="Development" pad={false}>
      <div role="tablist" aria-label="Development area" className="flex border-b border-line">
        {DEV_AREAS.map((a) => {
          const on = a.id === area;
          const c = notes ? count(a.id) : 0;
          return (
            <button key={a.id} type="button" role="tab" aria-selected={on} onClick={() => { setArea(a.id); setEditing(null); }}
              className={cn("relative flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 border-none bg-transparent px-3 font-display text-body-sm font-bold uppercase transition-colors", on ? "text-apex" : "text-fg-muted hover:text-fg")}>
              {a.label}
              {c > 0 && <span className={cn("rounded-apex px-1.5 font-perf text-micro", on ? "bg-apex text-ink" : "bg-white/[0.06] text-fg-muted")}>{c}</span>}
              {on && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 bg-apex" />}
            </button>
          );
        })}
      </div>

      <div className="p-5">
        {editable && (
          <div className="mb-6 rounded-apex border border-line bg-ink/40 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div role="radiogroup" aria-label="Entry type" className="inline-flex rounded-apex border border-line-strong p-0.5">
                {(["note", "goal"] as const).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
                    className={cn("cursor-pointer rounded-apex border-none px-3 py-1.5 font-display text-micro font-bold uppercase transition-colors", kind === k ? "bg-apex text-ink" : "bg-transparent text-fg-muted hover:text-fg")}>
                    {k === "note" ? "Note" : "Goal"}
                  </button>
                ))}
              </div>
              <p className="text-micro text-fg-subtle">{playerName}&apos;s family sees this on their dashboard.</p>
            </div>
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} maxLength={4000}
              aria-label={`New ${DEV_AREAS.find((a) => a.id === area)!.label.toLowerCase()} ${kind}`}
              placeholder={kind === "goal" ? `A ${area} goal for ${first}, e.g. "Consistent load and stride timing off live pitching by March."` : `What you worked on and saw in ${first}'s ${area} today.`}
              className={control} />
            <div className="mt-3 flex items-center justify-end gap-3">
              {err && <p role="alert" className="text-body-sm text-red-300">{err}</p>}
              <Button size="sm" onClick={add} disabled={busy || !draft.trim()} loading={busy}>{kind === "goal" ? "Add Goal" : "Add Note"}</Button>
            </div>
          </div>
        )}

        {notes === null ? <div className="h-40 animate-pulse rounded-apex bg-surface" /> : !inArea.length ? (
          <DashEmpty title={`No ${DEV_AREAS.find((a) => a.id === area)!.label} Notes Yet`}>
            {editable ? `Add ${first}'s first ${area} goal or note above.` : `Your coaches will post ${first}'s ${area} goals and notes here throughout the year.`}
          </DashEmpty>
        ) : (
          <div className="grid gap-8">
            {goals.length > 0 && (
              <section>
                <h3 className="mb-3 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Goals</h3>
                <ul className="grid list-none gap-2">
                  {goals.map((g) => (
                    <li key={g.id} className={cn("flex gap-3 rounded-apex border p-4", g.status === "achieved" ? "border-line bg-transparent" : "border-apex/30 bg-apex/[0.04]")}>
                      <span aria-hidden className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border", g.status === "achieved" ? "border-apex bg-apex text-ink" : "border-apex/60")}>
                        {g.status === "achieved" && <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-3"><path d="M3.5 8.5l3 3 6-7" /></svg>}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className={g.status === "achieved" ? "opacity-70" : ""}>{body(g)}</div>
                        <p className="mt-1.5 flex flex-wrap items-center gap-2 text-micro text-fg-subtle">
                          {g.status === "achieved" ? <StatusPill tone="green">Achieved {g.achieved_at ? fmt(g.achieved_at) : ""}</StatusPill> : <span>Set {fmt(g.created_at)}</span>}
                        </p>
                        {actions(g)}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {log.length > 0 && (
              <section>
                <h3 className="mb-3 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Coach Notes</h3>
                <ol className="relative grid list-none gap-5 border-l border-line pl-5">
                  {log.map((n) => (
                    <li key={n.id} className="relative">
                      <span aria-hidden className="absolute -left-[25px] top-1.5 size-2 rounded-full bg-apex" />
                      <p className="mb-1 font-display text-micro font-bold uppercase text-fg-subtle">{fmt(n.created_at)}{n.updated_at.slice(0, 16) !== n.created_at.slice(0, 16) ? " · edited" : ""}</p>
                      {body(n)}
                      {actions(n)}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        )}
      </div>
    </DashCard>
  );
}
