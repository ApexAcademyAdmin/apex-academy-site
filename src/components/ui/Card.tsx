import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "./cn";

type Props = {
  href?: string;
  external?: boolean;
  /** highlight = the featured/destination card in a set */
  tone?: "default" | "highlight";
  padding?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
};

const pads = { sm: "p-5", md: "p-6 md:p-7", lg: "p-7 md:p-10" };

/*
 * One card for the whole site. Clickable cards lift their border to green
 * and sweep a green edge across the top on hover/focus.
 */
export function Card({ href, external, tone = "default", padding = "md", className, children }: Props) {
  const cls = cn(
    "group relative block overflow-hidden rounded-apex border",
    "shadow-card transition-[border-color,background-color,box-shadow,transform] duration-(--dur-base) ease-apex",
    tone === "highlight"
      ? "border-apex/50 bg-[linear-gradient(180deg,rgb(23_252_19/0.09),rgb(23_252_19/0.02))]"
      : "border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)]",
    href && "no-underline hover:-translate-y-0.5 hover:border-apex/60 hover:shadow-card-hover focus-visible:border-apex",
    pads[padding],
    className,
  );

  const sweep = href && (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) ease-apex group-hover:scale-x-100 group-focus-visible:scale-x-100"
    />
  );

  if (href) {
    const isInternal = href.startsWith("/") && !external;
    return isInternal ? (
      <Link href={href} className={cls}>
        {sweep}
        {children}
      </Link>
    ) : (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {sweep}
        {children}
      </a>
    );
  }

  return <div className={cls}>{children}</div>;
}

/** Arrow that nudges forward when its parent card is hovered. */
export function CardArrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      className={cn("size-5 text-fg-subtle transition-[transform,color] duration-(--dur-base) ease-apex group-hover:translate-x-1 group-hover:text-apex", className)}
    >
      <path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="square" />
    </svg>
  );
}
