import type { ReactNode } from "react";
import { cn } from "./cn";

/** Small green label above a heading, led by a slanted tick. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 font-display text-label font-bold uppercase tracking-eyebrow text-apex", className)}>
      <span aria-hidden className="slant inline-block h-4 w-1.5 bg-apex shadow-glow-sm" />
      {children}
    </p>
  );
}

/** Heading text with the brand accent on the closing words. */
export function Accent({ title, accent }: { title?: string; accent?: string }) {
  if (!accent) return <span className="accent-text">{title}</span>;
  return (
    <>
      {title} <span className="accent-text">{accent}</span>
    </>
  );
}

type Props = {
  eyebrow?: string;
  title: string;
  accent?: string;
  intro?: ReactNode;
  /** left = stacked; split = heading left, intro right (desktop); center = centered */
  align?: "left" | "split" | "center";
  as?: "h1" | "h2";
  /** e.g. a "View all" button — sits under the intro instead of on its own row */
  action?: ReactNode;
  id?: string;
  className?: string;
};

export function SectionHeading({ eyebrow, title, accent, intro, align = "left", as: H = "h2", action, id, className }: Props) {
  const heading = (
    <div className={cn(align === "center" && "flex flex-col items-center")}>
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <H id={id} className={cn("font-extrabold uppercase", H === "h1" ? "text-h1" : "text-h2")}>
        <Accent title={title} accent={accent} />
      </H>
    </div>
  );

  const body = (intro || action) && (
    <div className="max-w-[60ch]">
      {intro && <div className="text-body text-fg-muted">{intro}</div>}
      {action && <div className={cn(intro && "mt-5")}>{action}</div>}
    </div>
  );

  if (align === "split") {
    return (
      <div className={cn("mb-8 flex flex-col gap-5 md:mb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12", className)}>
        <div className="max-w-[44rem]">
          {heading}
          {intro && <div className="mt-4 max-w-[60ch] text-body text-fg-muted">{intro}</div>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    );
  }

  return (
    <div className={cn("mb-8 flex flex-col gap-5 md:mb-10", align === "center" && "items-center text-center", className)}>
      {heading}
      {body}
    </div>
  );
}
