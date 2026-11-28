import type { ReactNode } from "react";
import { cn } from "./cn";

type Props = {
  tone?: "apex" | "neutral" | "live";
  className?: string;
  children: ReactNode;
};

const tones = {
  apex: "text-apex before:border-apex/45 before:bg-apex/[0.08]",
  neutral: "text-fg-muted before:border-line-strong before:bg-white/[0.03]",
  live: "text-ink before:border-apex before:bg-apex",
};

/** Small slanted label — same lean as buttons, text stays upright. */
export function Badge({ tone = "apex", className, children }: Props) {
  return (
    <span
      className={cn(
        "relative isolate inline-flex items-center gap-1.5 px-2.5 py-1 font-display text-micro font-bold uppercase",
        "before:absolute before:inset-y-0 before:inset-x-0.5 before:-z-10 before:rounded-apex before:border before:content-[''] before:[transform:skewX(var(--slant))]",
        tones[tone],
        className,
      )}
    >
      {tone === "live" && <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-ink" />}
      {children}
    </span>
  );
}

/** Pulsing green dot used for anything "live". */
export function LiveDot({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative inline-flex size-2 shrink-0", className)}>
      <span className="absolute inset-0 animate-ping rounded-full bg-apex/60 motion-reduce:hidden" />
      <span className="relative size-2 rounded-full bg-apex" />
    </span>
  );
}
