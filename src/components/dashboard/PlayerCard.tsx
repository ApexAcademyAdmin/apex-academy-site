import { activeFields, optionLabel, PROFILE_FIELDS, TEAM_LABEL, type ProfileValues } from "@/lib/player-profile";
import { cn } from "@/components/ui/cn";

const f = (key: string) => PROFILE_FIELDS.find((x) => x.key === key)!;

/** Recruiting-style player card (PBR / Perfect Game layout, Apex design). */
export function PlayerCard({ v, className }: { v: ProfileValues; className?: string }) {
  const name = [v.first_name, v.last_name].filter(Boolean).join(" ") || "Your Name";
  const pos = [v.primary_position, v.secondary_position].filter(Boolean).join(" / ");
  const bt = v.bats || v.throws ? `${v.bats || "–"}/${v.throws || "–"}` : "";
  const metrics = activeFields(v).filter((x) => x.group === "Metrics");
  const committed = (v.recruiting_status === "committed" || v.recruiting_status === "signed") && v.committed_school;
  const hometown = [v.city, v.state].filter(Boolean).join(", ");

  const vitals = [
    ["Class", v.graduation_year],
    ["Pos", pos],
    ["Ht", v.height],
    ["Wt", v.weight ? `${v.weight}` : ""],
    ["B/T", bt],
    ["GPA", v.gpa],
  ] as const;

  return (
    <section className={cn("relative overflow-hidden rounded-apex border border-line-strong/70 bg-[linear-gradient(135deg,var(--color-raised),var(--color-surface)_60%)] shadow-panel", className)}>
      <span aria-hidden className="slant absolute -top-px left-6 h-[3px] w-20 bg-apex shadow-glow-sm" />
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-16 font-perf text-[11rem] font-bold leading-none text-white/[0.03]">{v.graduation_year?.slice(-2) || "AA"}</span>

      <div className="relative grid gap-6 p-5 md:grid-cols-[1fr_auto] md:p-7">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {v.apex_team && <span className="rounded-apex border border-line-strong bg-white/[0.04] px-2 py-0.5 font-display text-micro font-bold uppercase text-fg">{TEAM_LABEL[v.apex_team] ?? v.apex_team}</span>}
            {v.graduation_year && <span className="rounded-apex border border-apex/50 bg-apex/[0.08] px-2 py-0.5 font-display text-micro font-bold uppercase text-apex">Class of {v.graduation_year}</span>}
            <span className={cn("rounded-apex border px-2 py-0.5 font-display text-micro font-bold uppercase", committed ? "border-apex bg-apex text-ink" : "border-line-strong text-fg-muted")}>
              {committed ? `${optionLabel(f("recruiting_status"), v.recruiting_status)} · ${v.committed_school}` : "Uncommitted"}
            </span>
          </div>
          <h2 className="mt-3 truncate text-h2 font-extrabold uppercase">
            {v.jersey_number && <span className="mr-3 font-perf text-apex">#{v.jersey_number}</span>}
            {name}
          </h2>
          <p className="mt-1 text-body-sm text-fg-muted">{[v.school, hometown].filter(Boolean).join("  ·  ") || "High school · Hometown"}</p>
        </div>
        {v.highlight_url && (
          <a href={v.highlight_url} target="_blank" rel="noopener noreferrer" className="group relative isolate inline-flex min-h-11 items-center gap-2 self-start px-5 font-display text-label font-bold uppercase text-ink no-underline">
            <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex bg-apex transition-shadow group-hover:shadow-glow" />
            <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4"><path d="M6 4l10 6-10 6V4z" /></svg>
            Watch Video
          </a>
        )}
      </div>

      {/* Vitals strip */}
      <dl className="relative grid grid-cols-3 border-t border-line sm:grid-cols-6">
        {vitals.map(([k, val]) => (
          <div key={k} className="border-b border-r border-line px-4 py-3 last:border-r-0 sm:border-b-0">
            <dt className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{k}</dt>
            <dd className="mt-1 truncate font-display text-body font-extrabold uppercase text-fg">{val || "—"}</dd>
          </div>
        ))}
      </dl>

      {/* Metrics */}
      {metrics.length > 0 && (
        <dl className="relative grid border-t border-line bg-ink/40" style={{ gridTemplateColumns: `repeat(${Math.min(metrics.length, 4)}, minmax(0, 1fr))` }}>
          {metrics.map((m) => (
            <div key={m.key} className="border-r border-line px-4 py-4 last:border-r-0">
              <dt className="font-display text-micro font-bold uppercase tracking-eyebrow text-apex">{m.label.replace(/ \(.*\)/, "")}</dt>
              <dd className="mt-1.5 font-perf text-h3 font-bold leading-none text-fg">
                {v[m.key] || "—"}
                {v[m.key] && <span className="ml-1 font-display text-micro font-bold uppercase text-fg-subtle">{/\(sec\)/.test(m.label) ? "sec" : "mph"}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {(v.social_instagram || v.social_twitter || v.sat_score || v.act_score) && (
        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-5 py-3 text-body-sm text-fg-muted md:px-7">
          {v.sat_score && <span><span className="font-display text-micro font-bold uppercase text-fg-subtle">SAT</span> {v.sat_score}</span>}
          {v.act_score && <span><span className="font-display text-micro font-bold uppercase text-fg-subtle">ACT</span> {v.act_score}</span>}
          {v.social_instagram && <span><span className="font-display text-micro font-bold uppercase text-fg-subtle">IG</span> {v.social_instagram}</span>}
          {v.social_twitter && <span><span className="font-display text-micro font-bold uppercase text-fg-subtle">X</span> {v.social_twitter}</span>}
        </div>
      )}
    </section>
  );
}
