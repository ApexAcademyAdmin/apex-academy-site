"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DashCard, DashEmpty, DashHeader, REG_STATUS, StatusPill, shortDate } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { cn } from "@/components/ui/cn";
import { EVAL_METRICS, TEAM_OPTIONS } from "@/lib/evaluation";

type Reg = { id: string; status: string; player_name: string; grad_year: string | null; primary_position: string | null; email: string | null; parent_email: string | null; data: Record<string, string>; assigned_team: string | null; evaluation: Record<string, string> | null; created_at: string };

const LABELS: Record<string, string> = {
  dob: "DOB", phone: "Phone", parentName: "Parent", parentPhone: "Parent phone", city: "City", state: "State", school: "School", currentTeam: "Current team",
  secondaryPosition: "Secondary", throws: "Throws", bats: "Bats", height: "Height", weight: "Weight", exitVelo: "Exit velo", pitchingVelo: "Pitching velo",
  sixtyYard: "60 yd", popTime: "Pop time", gpa: "GPA", highlightUrl: "Highlights", profileUrl: "Profile", instagram: "Instagram", notes: "Notes",
};

function StaffRegs() {
  const [regs, setRegs] = useState<Reg[] | null>(null);
  const [filter, setFilter] = useState<string>("open");
  const [openId, setOpenId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function load() {
    const sb = createClient();
    const [{ data }, { data: n }] = await Promise.all([
      sb.from("tryout_registrations").select("*").order("created_at", { ascending: false }).limit(500),
      sb.from("staff_notes").select("entity_id,notes").eq("entity", "registration"),
    ]);
    setRegs((data as Reg[]) ?? []);
    setNotes(Object.fromEntries((n ?? []).map((x) => [x.entity_id, x.notes])));
  }
  useEffect(() => {
    (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const views: { id: string; label: string; match: (s: string) => boolean }[] = [
    { id: "open", label: "Under Review", match: (s) => s === "received" || s === "reviewing" },
    { id: "accepted", label: "Accepted", match: (s) => s === "accepted" },
    { id: "declined", label: "Not Selected", match: (s) => s === "declined" },
    { id: "all", label: "All", match: () => true },
  ];
  const v = views.find((x) => x.id === filter)!;
  const shown = (regs ?? []).filter((r) => v.match(r.status));

  return (
    <>
      <DashHeader eyebrow="Staff" title="Tryouts &" accent="Evaluations" intro="New tryout signups start Under Review. Enter the tryout evaluation, assign a team and set the decision. The family sees it in their dashboard right away." />
      <div role="tablist" className="mb-5 flex flex-wrap gap-1">
        {views.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={filter === x.id} onClick={() => setFilter(x.id)} className={cn("group relative isolate inline-flex min-h-10 cursor-pointer items-center gap-2 px-4 font-display text-micro font-bold uppercase", filter === x.id ? "text-ink" : "text-fg-muted hover:text-fg")}>
            <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex border", filter === x.id ? "border-apex bg-apex" : "border-line-strong bg-raised")} />
            {x.label} <span className="font-perf">{(regs ?? []).filter((r) => x.match(r.status)).length}</span>
          </button>
        ))}
      </div>
      {regs === null ? <div className="h-48 animate-pulse rounded-apex bg-surface" /> : shown.length === 0 ? (
        <DashCard><DashEmpty title="Nothing Here">No tryout signups in this view.</DashEmpty></DashCard>
      ) : (
        <DashCard pad={false}>
          <ul className="list-none divide-y divide-line">
            {shown.map((r) => {
              const st = REG_STATUS[r.status];
              const open = openId === r.id;
              return (
                <li key={r.id}>
                  <button type="button" onClick={() => setOpenId(open ? null : r.id)} aria-expanded={open} className="flex w-full cursor-pointer items-center gap-4 border-none bg-transparent px-5 py-4 text-left hover:bg-white/[0.02]">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-body-sm font-bold uppercase text-fg">{r.player_name}</span>
                      <span className="block text-body-sm text-fg-subtle">{[r.grad_year && `Class of ${r.grad_year}`, r.primary_position, shortDate(r.created_at)].filter(Boolean).join(" · ")}</span>
                    </span>
                    <StatusPill tone={st?.tone}>{st?.label ?? r.status}</StatusPill>
                    <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className={cn("size-4 text-fg-subtle transition-transform", open && "rotate-180")}><path d="M5 8l5 5 5-5" /></svg>
                  </button>
                  {open && (
                    <div className="border-t border-line bg-ink/40 px-5 py-5">
                      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-body-sm sm:grid-cols-2 lg:grid-cols-3">
                        <div><dt className="font-display text-micro font-bold uppercase text-fg-subtle">Email</dt><dd className="break-all text-fg">{r.email || "—"}</dd></div>
                        <div><dt className="font-display text-micro font-bold uppercase text-fg-subtle">Parent email</dt><dd className="break-all text-fg">{r.parent_email || "—"}</dd></div>
                        {Object.entries(LABELS).filter(([k]) => r.data?.[k]).map(([k, label]) => (
                          <div key={k} className={k === "notes" ? "sm:col-span-2 lg:col-span-3" : undefined}><dt className="font-display text-micro font-bold uppercase text-fg-subtle">{label}</dt><dd className="break-words text-fg">{r.data[k]}</dd></div>
                        ))}
                      </dl>
                      <EvaluationForm r={r} notes={notes[r.id] ?? ""} onSaved={load} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </DashCard>
      )}
    </>
  );
}

function EvaluationForm({ r, notes, onSaved }: { r: Reg; notes: string; onSaved: () => void }) {
  const [status, setStatus] = useState(r.status === "received" ? "reviewing" : r.status);
  const [team, setTeam] = useState(r.assigned_team ?? "");
  const [metrics, setMetrics] = useState<Record<string, string>>(() => Object.fromEntries(EVAL_METRICS.map((m) => [m.key, r.evaluation?.[m.key] ?? ""])));
  const [summary, setSummary] = useState(r.evaluation?.summary ?? "");
  const [note, setNote] = useState(notes);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save() {
    if (status === "accepted" && !team) return setMsg("Choose a team to accept this player.");
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/staff/evaluate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: r.id, status, team: team || null, metrics, summary, notes: note }) });
    setBusy(false);
    if (!res.ok) return setMsg((await res.json().catch(() => ({}))).error || "Couldn't save.");
    setMsg("Saved. The family's dashboard is updated.");
    onSaved();
  }

  const field = "min-h-10 w-full rounded-apex border border-line-strong bg-ink px-3 text-body-sm text-fg focus:border-apex focus:outline-none";
  return (
    <div className="mt-6 rounded-apex border border-line bg-surface p-4 md:p-5">
      <p className="mb-4 flex items-center gap-2.5 font-display text-label font-bold uppercase tracking-eyebrow text-apex"><span aria-hidden className="slant inline-block h-3 w-1 bg-apex" />Tryout Evaluation</p>
      <p className="mb-2 font-display text-micro font-bold uppercase text-fg-subtle">Measured at tryouts (the family sees these)</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {EVAL_METRICS.map((m) => (
          <label key={m.key} className="block">
            <span className="mb-1 block font-display text-micro font-bold uppercase text-fg-subtle">{m.label} <span className="normal-case text-fg-subtle/70">({m.unit})</span></span>
            <input value={metrics[m.key]} onChange={(e) => setMetrics({ ...metrics, [m.key]: e.target.value })} inputMode="decimal" className={field} />
          </label>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="mb-1 block font-display text-micro font-bold uppercase text-fg-subtle">Coach&apos;s summary (the family sees this)</span>
        <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} placeholder="Strengths and what to work on" className={cn(field, "py-2")} />
      </label>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block font-display text-micro font-bold uppercase text-fg-subtle">Decision</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
            <option value="reviewing">Under Review</option>
            <option value="accepted">Accepted</option>
            <option value="declined">Not Selected</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-display text-micro font-bold uppercase text-fg-subtle">Team assignment</span>
          <select value={team} onChange={(e) => setTeam(e.target.value)} disabled={status !== "accepted"} className={cn(field, status !== "accepted" && "opacity-50")}>
            <option value="">{status === "accepted" ? "Choose a team" : "Set when accepted"}</option>
            {TEAM_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
      </div>
      <label className="mt-4 block">
        <span className="mb-1 block font-display text-micro font-bold uppercase text-fg-subtle">Staff notes (private, staff only)</span>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={cn(field, "py-2")} />
      </label>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={save} disabled={busy} className="group relative isolate inline-flex min-h-10 cursor-pointer items-center px-5 font-display text-label font-bold uppercase text-ink disabled:opacity-60">
          <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex bg-apex" />
          {busy ? "Saving..." : "Save Evaluation"}
        </button>
        {msg && <p role="status" className={cn("text-body-sm", msg.startsWith("Saved") ? "text-apex" : "text-red-300")}>{msg}</p>}
      </div>
    </div>
  );
}

export default function Page() {
  return <StaffOnly><StaffRegs /></StaffOnly>;
}
