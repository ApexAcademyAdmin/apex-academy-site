import type { ReactNode } from "react";
import { Container } from "./Container";
import { cn } from "./cn";

type Props = {
  /** base = page black, surface = slightly lifted band, glow = band with a soft centre light */
  tone?: "base" | "surface" | "glow";
  /** draws a hairline on top — use between two sections of the same tone */
  divider?: boolean;
  spacing?: "default" | "none";
  container?: "page" | "prose" | false;
  id?: string;
  className?: string;
  "aria-labelledby"?: string;
  children: ReactNode;
};

const tones = {
  base: "bg-ink",
  surface: "bg-surface bg-[linear-gradient(180deg,rgb(255_255_255/0.015),transparent_40%)]",
  glow: "bg-surface bg-[radial-gradient(ellipse_70%_60%_at_50%_0%,rgb(23_252_19/0.09),transparent_70%)]",
};

/** Consistent vertical rhythm: every section uses the same spacing token. */
export function Section({ tone = "base", divider, spacing = "default", container = "page", id, className, children, ...rest }: Props) {
  return (
    <section
      id={id}
      className={cn("relative", tones[tone], divider && "border-t border-line-strong/60", spacing === "default" && "py-section", className)}
      {...rest}
    >
      {container ? <Container size={container}>{children}</Container> : children}
    </section>
  );
}
