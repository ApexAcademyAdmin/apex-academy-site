import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "./cn";

type Props = {
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
};

/** Empty / no-data state with the A-mark, styled like the rest of the site. */
export function EmptyState({ title, children, action, compact, className }: Props) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-apex border border-dashed border-line bg-surface/60 text-center",
        compact ? "gap-2 px-6 py-8" : "gap-4 px-6 py-14 md:py-16",
        className,
      )}
    >
      {!compact && (
        <Image src="/logos/a-mark-sm.e84d8c.png" alt="" width={48} height={48} className="mb-1 size-10 object-contain opacity-30 grayscale" />
      )}
      {title && <h3 className="font-display text-h4 font-bold uppercase text-fg">{title}</h3>}
      {children && <div className="max-w-[48ch] text-body-sm text-fg-subtle">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
