import Link from "next/link";
import type { ReactNode } from "react";
import { Backdrop } from "./Backdrop";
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
  breadcrumb?: Crumb[] | false;
  current?: string;
  actions?: ReactNode;
  /** Optional right-hand content on desktop (stats, image) */
  aside?: ReactNode;
  /** Full-width band under the header content (e.g. a logo strip) */
  below?: ReactNode;
  /** split = title left, intro right on the 12-col grid (for pages laid out as title | text rows) */
  layout?: "stacked" | "split";
  /** Home-hero composition: text left, this visual (e.g. a PhotoStack) right */
  visual?: ReactNode;
  className?: string;
};

/**
 * The one page-header pattern for every interior page — same visual
 * language as the home hero: diagonal texture, green light, the A-mark,
 * and a slanted accent under the title.
 */
export function PageHero({ title, accent, eyebrow, intro, breadcrumb = [], current, actions, aside, below, layout = "stacked", visual, className }: Props) {
  const here = current ?? (accent ? `${title} ${accent}` : title);
  return (
    <header
      className={cn(
        "relative overflow-hidden border-b border-line-strong/60 pt-[calc(var(--spacing-nav)+2.5rem)] md:pt-[calc(var(--spacing-nav)+3.5rem)]",
        !below && (visual ? "pb-14 md:pb-16" : "pb-12 md:pb-16"),
        className,
      )}
    >
      <Backdrop markClassName={visual ? "hidden lg:block -right-24 top-1/2 w-[44rem] -translate-y-1/2 opacity-[0.05]" : "hidden md:block -right-16 top-1/2 w-[30rem] -translate-y-[42%] opacity-[0.06] lg:right-[4%]"} />
      <span aria-hidden className="absolute bottom-0 left-0 h-0.5 w-24 bg-apex md:w-40" />

      <Container className="relative">
        {breadcrumb !== false && (
          <nav aria-label="Breadcrumb" className="mb-7">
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
        )}

        {visual ? (
          <div className="grid items-center gap-12 lg:min-h-[min(34rem,calc(100svh-var(--spacing-nav)-6rem))] lg:grid-cols-12 lg:gap-8">
            <div className="rise lg:col-span-6">
              {eyebrow && <Eyebrow className="mb-6">{eyebrow}</Eyebrow>}
              <h1 className="text-display font-extrabold uppercase">
                <Accent title={title} accent={accent} />
              </h1>
              {intro && <div className="mt-7 max-w-[54ch] text-body-lg text-fg-muted">{intro}</div>}
              {actions && <div className="mt-9 grid gap-3 sm:flex sm:flex-wrap sm:items-center">{actions}</div>}
            </div>
            <div className="lg:col-span-6">{visual}</div>
          </div>
        ) : layout === "split" ? (
          <div className="rise grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-5">
              {eyebrow && <Eyebrow className="mb-5">{eyebrow}</Eyebrow>}
              <h1 className="text-page font-extrabold uppercase">
                <Accent title={title} accent={accent} />
              </h1>
              <span aria-hidden className="slant mt-6 block h-1 w-14 bg-apex" />
            </div>
            {(intro || actions) && (
              <div className="max-w-[66ch] lg:col-span-7 lg:col-start-6">
                {intro && <div className="text-body-lg text-fg-muted">{intro}</div>}
                {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
              </div>
            )}
          </div>
        ) : (
        <div className={cn("grid gap-10", aside && "lg:grid-cols-12 lg:items-end")}>
          <div className={cn("rise", aside && "lg:col-span-7")}>
            {eyebrow && <Eyebrow className="mb-5">{eyebrow}</Eyebrow>}
            <h1 className="text-page font-extrabold uppercase">
              <Accent title={title} accent={accent} />
            </h1>
            <span aria-hidden className="slant mt-6 block h-1 w-14 bg-apex" />
            {intro && <div className="mt-6 max-w-[62ch] text-body-lg text-fg-muted">{intro}</div>}
            {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
        )}
      </Container>
      {below && <div className="relative mt-12 border-t border-line md:mt-14">{below}</div>}
    </header>
  );
}
