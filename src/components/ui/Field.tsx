import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "./cn";

const control = cn(
  "block w-full min-h-12 rounded-apex border border-line-strong/70 bg-surface shadow-[inset_0_1px_2px_rgb(0_0_0/0.6)] px-4 text-body text-fg placeholder:text-fg-subtle/70",
  "transition-[border-color,box-shadow,background-color] duration-(--dur-fast) ease-apex",
  "hover:border-line-strong",
  "focus:border-apex focus:bg-ink focus:outline-none focus:shadow-[0_0_0_3px_rgb(23_252_19/0.18)]",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-[invalid=true]:border-red-500/70",
);

export function Label({ htmlFor, required, children, className }: { htmlFor?: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={cn("mb-2 block font-display text-label font-bold uppercase text-fg-muted", className)}>
      {children}
      {required && <span aria-hidden className="ml-1 text-apex">*</span>}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "py-3", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(control, "appearance-none py-3 pr-11", className)} {...props}>
        {children}
      </select>
      <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-fg-subtle">
        <path d="M5 8l5 5 5-5" strokeLinecap="square" />
      </svg>
    </div>
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-32 py-3 leading-relaxed", className)} {...props} />;
}

/** Label + control + hint/error, stacked with consistent spacing. */
export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  className,
  children,
}: {
  label?: ReactNode;
  htmlFor?: string;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={htmlFor} required={required}>
          {label}
        </Label>
      )}
      {children}
      {error ? (
        <p role="alert" className="mt-2 text-body-sm text-red-400">{error}</p>
      ) : hint ? (
        <p className="mt-2 text-body-sm text-fg-subtle">{hint}</p>
      ) : null}
    </div>
  );
}
