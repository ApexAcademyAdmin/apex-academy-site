import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** kept for API compatibility; reveal timing is driven by scroll position */
  delay?: number;
  className?: string;
};

/** Rise-in as content scrolls into view. Pure CSS; respects reduced motion. */
export function FadeIn({ children, className = "" }: Props) {
  return <div className={`reveal ${className}`}>{children}</div>;
}
