"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DashCard, DashEmpty, DashHeader, REG_STATUS, StatusPill, shortDate } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { cn } from "@/components/ui/cn";

type Reg = { id: string; status: string; player_name: string; grad_year: string | null; primary_position: string | null; email: string | null; parent_email: string | null; data: Record<string, string>; staff_notes: string | null; created_at: string };

const LABELS: Record<string, string> = {
  dob: "DOB", phone: "Phone", parentName: "Parent", parentPhone: "Parent phone", city: "City", state: "State", school: "School", currentTeam: "Current team",
  secondaryPosition: "Secondary", throws: "Throws", bats: "Bats", height: "Height", weight: "Weight", exitVelo: "Exit velo", pitchingVelo: "Pitching velo",
  sixtyYard: "60 yd", popTime: "Pop time", gpa: "GPA", highlightUrl: "Highlights", profileUrl: "Profile", instagram: "Instagram", notes: "Notes",
};

function StaffRegs() {
  const [regs, setRegs] = useState<Reg[] | null>(null);
  const [filter, setFilter] = useState<string>("open");
  const [openId, setOpenId] = useState<string | null>(null);

  async function load() {
    const { data } = await createClient().from("tryout_registrations").select("*").order("created_at", { ascending: false }).limit(500);
    setRegs((data as Reg[]) ?? []);
  }
  useEffect(() => {
    (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function update(id: string, patch: Partial<Reg>) {
    await createClient().from("tryout_registrations").update(patch).eq("id", id);
    load();
  }

  const views: { id: string; label: string; match: (s: string) => boolean }[] = [
    { id: "open", label: "To Review", match: (s) => s === "received" || s === "reviewing" },
    { id: "accepted", label: "Accepted", match: (s) => s === "accepted" },
    { id: "declined", label: "Not Selected", match: (s) => s === "declined" },
    { id: "all", label: "All", match: () => true },
  ];
  const v = views.find((x) => x.id === filter)!;
  const shown = (regs ?? []).filter((r) => v.match(r.status));

  return (
    <>
      <DashHeader eyebrow="Staff" title="Tryout" accent="Registrations" intro="Review each player and update their status. Families see status changes in their dashboard." />
      <div role="tablist" className="mb-5 flex flex-wrap gap-1">
        {views.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={filter === x.id} onClick={() => setFilter(x.id)} className={cn("group relative isolate inline-flex min-h-10 cursor-pointer items-center gap-2 px-4 font-display text-micro font-bold uppercase", filter === x.id ? "text-ink" : "text-fg-muted hover:text-fg")}>
            <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex border", filter === x.id ? "border-apex bg-apex" : "border-line-strong bg-raised")} />
            {x.label} <span className="font-perf">{(regs ?? []).filter((r) => x.match(r.status)).length}</span>
          </button>
        ))}
      </div>
      {regs === null ? <div className="h-48 animate-pulse rounded-apex bg-surface" /> : shown.length === 0 ? (
        <DashCard><DashEmpty title="Nothing Here">No registrations in this view.</DashEmpty></DashCard>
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
                      <label className="mt-5 block font-display text-micro font-bold uppercase text-fg-subtle" htmlFor={`n-${r.id}`}>Staff notes (only staff see these)</label>
                      <textarea id={`n-${r.id}`} defaultValue={r.staff_notes ?? ""} onBlur={(e) => e.target.value !== (r.staff_notes ?? "") && update(r.id, { staff_notes: e.target.value })} rows={2} className="mt-1.5 w-full rounded-apex border border-line-strong bg-ink px-3 py-2 text-body-sm text-fg focus:border-apex focus:outline-none" />
                      <div className="mt-4 flex flex-wrap gap-2">
                        {(["reviewing", "accepted", "declined", "received"] as const).filter((s) => s !== r.status).map((s) => (
                          <button key={s} type="button" onClick={() => update(r.id, { status: s })} className={cn("min-h-9 cursor-pointer rounded-apex border px-3 font-display text-micro font-bold uppercase transition-colors", s === "accepted" ? "border-apex/60 text-apex hover:bg-apex hover:text-ink" : s === "declined" ? "border-line-strong text-fg-muted hover:border-red-400 hover:text-red-300" : "border-line-strong text-fg-muted hover:border-apex hover:text-fg")}>
                            Mark {REG_STATUS[s].label}
                          </button>
                        ))}
                      </div>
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

export default function Page() {
  return <StaffOnly><StaffRegs /></StaffOnly>;
}
