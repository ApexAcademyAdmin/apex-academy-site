import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "./cn";
import { Spinner } from "./Spinner";

type Variant = "primary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

type Props = {
  variant?: Variant;
  size?: Size;
  href?: string;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: MouseEventHandler<HTMLElement>;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  "aria-label"?: string;
  children: ReactNode;
};

/*
 * The slanted shape is a skewed background layer behind upright text, so
 * borders, glow and the focus ring all follow the forward lean.
 */
const shape: Record<Variant, string> = {
  primary:
    "bg-apex border-apex group-hover:bg-apex-bright group-hover:border-apex-bright group-hover:shadow-glow-sm group-active:bg-apex-deep group-active:border-apex-deep",
  outline:
    "bg-raised border-line-strong shadow-[inset_0_1px_0_rgb(255_255_255/0.07)] group-hover:border-apex group-hover:bg-apex/[0.08] group-active:bg-apex/[0.12]",
  ghost:
    "bg-transparent border-transparent group-hover:bg-white/[0.05] group-active:bg-white/[0.08]",
};

const text: Record<Variant, string> = {
  primary: "text-ink",
  outline: "text-fg",
  ghost: "text-fg-muted hover:text-fg",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-5 text-label",
  md: "min-h-12 px-7 text-body-sm",
  lg: "min-h-14 px-9 text-body",
};

export function Button({
  variant = "primary",
  size = "md",
  href,
  external,
  type = "button",
  onClick,
  disabled,
  loading,
  fullWidth,
  className,
  children,
  ...aria
}: Props) {
  const inactive = disabled || loading;
  const cls = cn(
    "group relative isolate inline-flex items-center justify-center font-display font-extrabold uppercase tracking-button no-underline select-none whitespace-nowrap",
    "transition-transform duration-(--dur-fast) ease-apex active:scale-[0.98]",
    "focus-visible:outline-none",
    text[variant],
    sizes[size],
    fullWidth && "w-full",
    inactive && "pointer-events-none opacity-45",
    className,
  );

  const inner = (
    <>
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 inset-x-1.5 -z-10 slant rounded-apex border transition-[background-color,border-color,box-shadow] duration-(--dur-base) ease-apex",
          "group-focus-visible:outline-2 group-focus-visible:outline-offset-[3px] group-focus-visible:outline-apex group-focus-visible:outline",
          shape[variant],
        )}
      />
      <span className="inline-flex items-center gap-2.5">
        {loading && <Spinner size="sm" />}
        {children}
      </span>
    </>
  );

  if (href) {
    if (external || !href.startsWith("/")) {
      return (
        <a
          href={href}
          className={cls}
          onClick={onClick}
          aria-disabled={inactive || undefined}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...aria}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={cls} onClick={onClick} aria-disabled={inactive || undefined} {...aria}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} className={cls} onClick={onClick} disabled={inactive} aria-busy={loading || undefined} {...aria}>
      {inner}
    </button>
  );
}
