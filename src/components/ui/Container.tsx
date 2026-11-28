import type { ReactNode } from "react";
import { cn } from "./cn";

type Props = {
  size?: "page" | "prose";
  className?: string;
  children: ReactNode;
};

/** The one page grid: 1200px content width with responsive gutters. */
export function Container({ size = "page", className, children }: Props) {
  return (
    <div className={cn("container-page", size === "prose" && "max-w-[calc(var(--container-prose)+var(--spacing-gutter-lg)*2)]", className)}>
      {children}
    </div>
  );
}
