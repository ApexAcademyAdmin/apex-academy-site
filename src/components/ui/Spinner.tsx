import { cn } from "./cn";

export function Spinner({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const s = { sm: "size-3.5 border-[1.5px]", md: "size-5 border-2", lg: "size-8 border-2" }[size];
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn("inline-block shrink-0 animate-spin rounded-full border-current border-t-transparent opacity-80", s, className)}
    />
  );
}

/** Full-area loading state, styled like the rest of the site. */
export function LoadingState({ className }: { className?: string }) {
  return (
    <div className={cn("flex min-h-[50svh] items-center justify-center text-apex", className)}>
      <Spinner size="lg" />
    </div>
  );
}
