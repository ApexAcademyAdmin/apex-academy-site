import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ALUMNI } from "@/lib/alumni-data";
import { Backdrop } from "@/components/ui/Backdrop";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { cn } from "@/components/ui/cn";

/* Real alumni headshots, shown as a leaning strip under the headline. */
const STRIP = ["oliveira-christian", "clark-kevin", "salerno-max", "flaherty-cameron"]
  .map((slug) => ALUMNI.find((a) => a.slug === slug))
  .filter((a): a is NonNullable<typeof a> => !!a?.photo);

/** Sign In / Create Account switch: two slanted tabs joined as one control. */
function AuthSwitch({ mode }: { mode: "signin" | "signup" }) {
  const tabs = [
    { key: "signin", label: "Sign In", href: "/signin" },
    { key: "signup", label: "Create Account", href: "/signup" },
  ] as const;
  return (
    <nav aria-label="Account" className="grid grid-cols-2 gap-1 rounded-apex border border-line bg-ink/60 p-1">
      {tabs.map((t) => {
        const active = t.key === mode;
        return (
          <Link
            key={t.key}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative isolate flex min-h-11 items-center justify-center font-display text-label font-bold uppercase tracking-button no-underline transition-colors duration-(--dur-fast) ease-apex",
              active ? "text-ink" : "text-fg-subtle hover:text-fg",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "slant absolute inset-0 -z-10 rounded-apex transition-[background-color] duration-(--dur-base) ease-apex",
                active ? "bg-apex shadow-glow-sm" : "bg-transparent group-hover:bg-white/[0.04]",
              )}
            />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Shared shell for Sign In and Create Account: the home-hero composition,
 * headline left, form card right, on the same backdrop as the rest of the site.
 */
export function AuthLayout({
  mode,
  title,
  accent,
  intro,
  children,
  footer,
}: {
  mode: "signin" | "signup";
  title: string;
  accent: string;
  intro: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="relative min-h-svh overflow-hidden">
      <Backdrop light="left" markClassName="hidden lg:block -right-32 top-1/2 w-[46rem] -translate-y-1/2 opacity-[0.04]" />

      <div className="container-page relative grid min-h-svh items-center gap-10 pb-section pt-[calc(var(--spacing-nav)+3rem)] lg:grid-cols-12 lg:gap-8 lg:pt-[calc(var(--spacing-nav)+2rem)]">
        {/* Headline */}
        <div className="rise lg:col-span-6">
          <Eyebrow className="mb-6">Est. 2020 · Boston, Massachusetts</Eyebrow>
          <h1 className="text-h1 font-extrabold uppercase lg:text-display">
            {title} <span className="accent-text">{accent}</span>
          </h1>
          <p className="mt-6 max-w-[46ch] text-body-lg text-fg-muted">{intro}</p>

          {/* Alumni strip */}
          <ul aria-label="Apex Academy alumni" className="mt-12 hidden max-w-[34rem] list-none grid-cols-4 gap-3 lg:grid">
            {STRIP.map((a, i) => (
              <li key={a.slug} className={cn(i % 2 === 1 && "translate-y-5")}>
                <div className={cn("slant relative aspect-[4/5] overflow-hidden rounded-apex border bg-ink", i === 0 ? "border-apex/60 shadow-[0_0_0_1px_rgb(23_252_19/0.2),0_20px_50px_-20px_rgb(23_252_19/0.35)]" : "border-line-strong/60 opacity-70")}>
                  <Image src={a.photo!} alt={a.name} fill sizes="9rem" className="unslant scale-[1.14] object-cover object-top" />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/80 to-transparent" />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Form card */}
        <div className="rise w-full lg:col-span-5 lg:col-start-8">
          <div className="relative rounded-apex border border-line-strong/70 bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] p-5 shadow-panel sm:p-7">
            <span aria-hidden className="slant absolute -top-px left-7 h-[3px] w-16 bg-apex shadow-glow-sm" />
            <AuthSwitch mode={mode} />
            <div className="mt-7">{children}</div>
          </div>
          {footer && <div className="mt-5 text-center text-body-sm text-fg-subtle">{footer}</div>}
        </div>
      </div>
    </main>
  );
}
