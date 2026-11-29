import Link from "next/link";
import { cn } from "./cn";

export type PathStep = {
  label: string;
  /** small label on the right, e.g. "Showcase" */
  tier: string;
  href: string;
  desc?: string;
  /** the destination step (College) — highlighted */
  dest?: boolean;
  /** optional link text shown next to the arrow */
  cta?: string;
};

/** The numbered 01 / 02 / 03 player journey — same component on Home and Teams. */
export function PathSteps({ steps, className }: { steps: PathStep[]; className?: string }) {
  return (
    <ol className={cn("grid list-none overflow-hidden rounded-apex border border-line bg-surface shadow-card md:grid-cols-[repeat(var(--steps),minmax(0,1fr))]", className)} style={{ ["--steps" as string]: steps.length }}>
      {steps.map((s, i) => (
        <li key={s.label} className={cn("relative border-line", i > 0 && "border-t md:border-l md:border-t-0", s.dest && "bg-[linear-gradient(160deg,rgb(23_252_19/0.10),transparent_70%)]")}>
          <Link href={s.href} className="group flex h-full flex-col p-6 no-underline md:p-8">
            <div className="flex items-baseline justify-between gap-4">
              <span className={cn("font-perf text-h2 font-bold leading-none", s.dest ? "text-apex" : "text-fg-subtle")}>{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-micro font-bold uppercase text-fg-subtle">{s.tier}</span>
            </div>
            <span aria-hidden className="mt-6 block h-1 overflow-hidden bg-line">
              <span className="slant block h-full origin-left bg-apex" style={{ width: `${Math.round(((i + 1) / steps.length) * 100)}%` }} />
            </span>
            <h3 className={cn("mt-6 text-h2 font-extrabold uppercase", s.dest ? "text-apex" : "text-fg transition-colors duration-(--dur-fast) group-hover:text-apex")}>{s.label}</h3>
            {s.desc && <p className="mt-3 text-body-sm text-fg-muted">{s.desc}</p>}
            <span className="mt-auto flex items-center gap-2 pt-6 font-display text-label font-bold uppercase text-apex">
              {s.cta}
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5 transition-transform duration-(--dur-base) ease-apex group-hover:translate-x-1">
                <path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="square" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
