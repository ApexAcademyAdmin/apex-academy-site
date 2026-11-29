"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { activeFields, toValues, type ProfileValues } from "@/lib/player-profile";
import { cn } from "@/components/ui/cn";

type Row = { id: string } & ProfileValues;

/** A team's roster, built from players' public dashboard profiles. */
export function TeamRoster({ teamId, empty }: { teamId: string; empty: React.ReactNode }) {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await createClient().from("player_profiles").select("*").eq("apex_team", teamId).eq("status", "published");
      const list: Row[] = (data ?? []).map((r) => ({ ...toValues(r), id: r.id as string }));
      list.sort((a, b) => (a.last_name || "").localeCompare(b.last_name || "") || (a.first_name || "").localeCompare(b.first_name || ""));
      setRows(list);
    })();
  }, [teamId]);

  if (rows === null) return <div className="h-48 animate-pulse rounded-apex bg-surface" />;
  if (rows.length === 0) return <>{empty}</>;

  return (
    <ul className="grid list-none grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
      {rows.map((p) => {
        const name = [p.first_name, p.last_name].filter(Boolean).join(" ");
        const metrics = activeFields(p).filter((f) => f.group === "Metrics" && p[f.key]).slice(0, 3);
        const committed = (p.recruiting_status === "committed" || p.recruiting_status === "signed") && p.committed_school;
        return (
          <li key={p.id} className="reveal">
            <Link href={`/players/${p.id}`} className="group relative flex h-full flex-col overflow-hidden rounded-apex border border-line bg-[linear-gradient(160deg,var(--color-raised),var(--color-surface)_70%)] no-underline shadow-card transition-[border-color,box-shadow] duration-(--dur-base) hover:border-apex/60 hover:shadow-card-hover">
              <span aria-hidden className="slant absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) group-hover:scale-x-100" />
              <div className="flex items-start gap-4 p-5">
                <span className="w-12 shrink-0 font-perf text-h2 font-bold leading-none text-apex">{p.jersey_number ? `#${p.jersey_number}` : ""}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-h4 font-extrabold uppercase text-fg transition-colors group-hover:text-apex">{name}</span>
                  <span className="mt-1 block text-body-sm text-fg-muted">
                    {[p.graduation_year && `'${p.graduation_year.slice(-2)}`, [p.primary_position, p.secondary_position].filter(Boolean).join("/"), p.height, p.weight && `${p.weight} lbs`].filter(Boolean).join("  ·  ")}
                  </span>
                  <span className="mt-0.5 block truncate text-body-sm text-fg-subtle">{[p.school, [p.city, p.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}</span>
                </span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 border-t border-line px-5 py-3">
                <span className="flex gap-4">
                  {metrics.length ? metrics.map((m) => (
                    <span key={m.key} className="font-display text-micro font-bold uppercase text-fg-subtle">
                      {m.short} <span className="font-perf text-body-sm text-fg">{p[m.key]}</span>
                    </span>
                  )) : <span className="font-display text-micro font-bold uppercase text-fg-subtle">View Profile</span>}
                </span>
                <span className={cn("rounded-apex border px-2 py-0.5 font-display text-micro font-bold uppercase", committed ? "border-apex bg-apex text-ink" : "border-line-strong text-fg-subtle")}>
                  {committed ? p.committed_school : "Uncommitted"}
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
