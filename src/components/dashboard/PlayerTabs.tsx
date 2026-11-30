"use client";

import { cn } from "@/components/ui/cn";

export type PlayerTab = { id: string; label: string; sub?: string };

/** Switch between a family's players. Hidden when there's only one and no "add" action. */
export function PlayerTabs({ tabs, active, onSelect, onAdd, addLabel = "Add Player" }: {
  tabs: PlayerTab[];
  active: string | null;
  onSelect: (id: string) => void;
  onAdd?: () => void;
  addLabel?: string;
}) {
  if (tabs.length < 2 && !onAdd) return null;
  return (
    <div className="mb-6">
      <p className="mb-2 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{tabs.length > 1 ? "Your Players" : "Player"}</p>
      <div role="tablist" aria-label="Your players" className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onSelect(t.id)}
              className={cn("group relative isolate flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2 text-left transition-colors", on ? "text-ink" : "text-fg hover:text-apex")}
            >
              <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex border transition-colors", on ? "border-apex bg-apex" : "border-line-strong bg-raised group-hover:border-apex/60")} />
              <span
                aria-hidden
                className={cn("flex size-7 shrink-0 items-center justify-center rounded-apex font-display text-micro font-extrabold uppercase", on ? "bg-ink text-apex" : "bg-white/[0.06] text-fg-muted")}
              >
                {t.label.split(/\s+/).map((w) => w[0]).join("").slice(0, 2) || "?"}
              </span>
              <span className="min-w-0">
                <span className="block max-w-[12rem] truncate font-display text-body-sm font-bold uppercase leading-tight">{t.label}</span>
                {t.sub && <span className={cn("block truncate text-micro", on ? "text-ink/70" : "text-fg-subtle")}>{t.sub}</span>}
              </span>
            </button>
          );
        })}
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="group relative isolate inline-flex min-h-12 cursor-pointer items-center gap-2 px-4 font-display text-micro font-bold uppercase text-fg-muted transition-colors hover:text-apex"
          >
            <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex border border-dashed border-line-strong transition-colors group-hover:border-apex/60" />
            <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} className="size-3.5"><path d="M8 3v10M3 8h10" /></svg>
            {addLabel}
          </button>
        )}
      </div>
    </div>
  );
}
