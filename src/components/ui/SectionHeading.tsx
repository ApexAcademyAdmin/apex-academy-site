import type { ReactNode } from "react";
import { cn } from "./cn";

/** Small green label above a heading, led by a slanted tick. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 font-display text-label font-bold uppercase tracking-eyebrow text-apex", className)}>
      <span aria-hidden className="slant inline-block h-3.5 w-1 bg-apex" />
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
  id?: string;
  className?: string;
};

export function SectionHeading({ eyebrow, title, accent, intro, align = "left", as: H = "h2", id, className }: Props) {
  const heading = (
    <div className={cn(align === "center" && "flex flex-col items-center")}>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <H id={id} className={cn("font-bold uppercase", H === "h1" ? "text-h1" : "text-h2")}>
        <Accent title={title} accent={accent} />
      </H>
    </div>
  );

  const body = intro && <div className="max-w-[60ch] text-body text-fg-muted">{intro}</div>;

  if (align === "split") {
    return (
      <div className={cn("mb-10 grid gap-5 md:mb-14 lg:grid-cols-12 lg:items-end lg:gap-10", className)}>
        <div className="lg:col-span-6">{heading}</div>
        {body && <div className="lg:col-span-5 lg:col-start-8">{body}</div>}
      </div>
    );
  }

  return (
    <div className={cn("mb-10 flex flex-col gap-5 md:mb-14", align === "center" && "items-center text-center", className)}>
      {heading}
      {body}
    </div>
  );
}
