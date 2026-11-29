import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";

/** Page heading used at the top of every dashboard page. */
export function DashHeader({ eyebrow, title, accent, intro, action }: { eyebrow?: string; title: string; accent?: string; intro?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-5 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-3 flex items-center gap-2.5 font-display text-micro font-bold uppercase tracking-eyebrow text-apex">
            <span aria-hidden className="slant inline-block h-3 w-1 bg-apex" />
            {eyebrow}
          </p>
        )}
        <h1 className="text-h2 font-extrabold uppercase">
          {title} {accent && <span className="accent-text">{accent}</span>}
        </h1>
        {intro && <div className="mt-2 max-w-[60ch] text-body-sm text-fg-muted">{intro}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function DashCard({ title, action, children, className, pad = true }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={cn("overflow-hidden rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] shadow-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
          <h2 className="flex items-center gap-2.5 font-display text-label font-bold uppercase tracking-eyebrow text-fg">
            <span aria-hidden className="slant inline-block h-3 w-1 bg-apex" />
            {title}
          </h2>
          {action}
        </div>
      )}
      <div className={cn(pad && "p-5")}>{children}</div>
    </section>
  );
}

const TONES = {
  green: "border-apex/40 bg-apex/[0.08] text-apex",
  amber: "border-amber-400/40 bg-amber-400/[0.08] text-amber-300",
  red: "border-red-400/40 bg-red-400/[0.08] text-red-300",
  neutral: "border-line-strong bg-white/[0.03] text-fg-muted",
} as const;

export function StatusPill({ tone = "neutral", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-apex border px-2 py-0.5 font-display text-micro font-bold uppercase", TONES[tone])}>{children}</span>;
}

export const ORDER_STATUS: Record<string, { label: string; tone: keyof typeof TONES }> = {
  pending: { label: "Awaiting payment", tone: "amber" },
  paid: { label: "Paid", tone: "green" },
  processing: { label: "Processing", tone: "green" },
  fulfilled: { label: "Ready", tone: "green" },
  shipped: { label: "Shipped", tone: "green" },
  delivered: { label: "Delivered", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "red" },
  refunded: { label: "Refunded", tone: "neutral" },
};

export const REG_STATUS: Record<string, { label: string; tone: keyof typeof TONES }> = {
  received: { label: "Received", tone: "neutral" },
  reviewing: { label: "Under review", tone: "amber" },
  accepted: { label: "Accepted", tone: "green" },
  declined: { label: "Not selected", tone: "red" },
};

/** Big empty-state block with an optional action. */
export function DashEmpty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span aria-hidden className="slant mb-4 block h-1 w-10 bg-apex" />
      <p className="font-display text-h4 font-extrabold uppercase text-fg">{title}</p>
      {children && <div className="mt-2 max-w-[44ch] text-body-sm text-fg-muted">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Row link with arrow — quick actions. */
export function DashLink({ href, label, sub, external }: { href: string; label: string; sub?: string; external?: boolean }) {
  const cls = "group flex min-h-14 items-center justify-between gap-4 border-b border-line px-5 py-3 no-underline last:border-b-0 transition-colors duration-(--dur-fast) hover:bg-white/[0.03]";
  const inner = (
    <>
      <span>
        <span className="block font-display text-body-sm font-bold uppercase text-fg transition-colors group-hover:text-apex">{label}</span>
        {sub && <span className="block text-body-sm text-fg-subtle">{sub}</span>}
      </span>
      <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-4 shrink-0 text-apex transition-transform group-hover:translate-x-1"><path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="square" /></svg>
    </>
  );
  return external ? <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a> : <Link href={href} className={cls}>{inner}</Link>;
}

export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
