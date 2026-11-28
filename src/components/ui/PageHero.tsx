import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "./Container";
import { Eyebrow, Accent } from "./SectionHeading";
import { cn } from "./cn";

type Crumb = { label: string; href: string };

type Props = {
  title: string;
  accent?: string;
  eyebrow?: string;
  intro?: ReactNode;
  /** Trail after Home, e.g. [{label:"League",href:"/league"}]. Current page is appended from accent/title. */
  breadcrumb?: Crumb[];
  current?: string;
  actions?: ReactNode;
  /** Optional right-hand content on desktop (stats, image) */
  aside?: ReactNode;
  className?: string;
};

/** The one page-header pattern used on every interior page. */
export function PageHero({ title, accent, eyebrow, intro, breadcrumb = [], current, actions, aside, className }: Props) {
  const here = current ?? (accent ? `${title} ${accent}` : title);
  return (
    <header className={cn("relative overflow-hidden border-b border-line pt-[calc(var(--spacing-nav)+2.5rem)] pb-12 md:pt-[calc(var(--spacing-nav)+3.5rem)] md:pb-16", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_15%_0%,rgb(23_252_19/0.07),transparent_70%)]" />
      <Container className="relative">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-micro font-bold uppercase text-fg-subtle">
            {[{ label: "Home", href: "/" }, ...breadcrumb].map((c) => (
              <li key={c.href} className="flex items-center gap-2">
                <Link href={c.href} className="no-underline transition-colors duration-(--dur-fast) hover:text-fg">{c.label}</Link>
                <span aria-hidden className="text-line-strong">/</span>
              </li>
            ))}
            <li aria-current="page" className="text-apex">{here}</li>
          </ol>
        </nav>

        <div className={cn("grid gap-10", aside && "lg:grid-cols-12 lg:items-end")}>
          <div className={cn("rise", aside && "lg:col-span-7")}>
            {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
            <h1 className="text-h1 font-bold uppercase">
              <Accent title={title} accent={accent} />
            </h1>
            {intro && <div className="mt-5 max-w-[62ch] text-body-lg text-fg-muted">{intro}</div>}
            {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </Container>
    </header>
  );
}
