import Image from "next/image";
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
  breadcrumb?: Crumb[] | false;
  current?: string;
  actions?: ReactNode;
  /** Optional right-hand content on desktop (stats, image) */
  aside?: ReactNode;
  /** Full-width band under the header content (e.g. a logo strip) */
  below?: ReactNode;
  /** split = title left, intro right on the 12-col grid (for pages laid out as title | text rows) */
  layout?: "stacked" | "split";
  className?: string;
};

/**
 * The one page-header pattern for every interior page — same visual
 * language as the home hero: diagonal texture, green light, the A-mark,
 * and a slanted accent under the title.
 */
export function PageHero({ title, accent, eyebrow, intro, breadcrumb = [], current, actions, aside, below, layout = "stacked", className }: Props) {
  const here = current ?? (accent ? `${title} ${accent}` : title);
  return (
    <header
      className={cn(
        "relative overflow-hidden border-b border-line-strong/60 pt-[calc(var(--spacing-nav)+2.5rem)] md:pt-[calc(var(--spacing-nav)+3.5rem)]",
        !below && "pb-12 md:pb-16",
        className,
      )}
    >
      {/* light + texture (matches the home hero) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_90%_at_85%_10%,rgb(23_252_19/0.11),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_0%_0%,rgb(23_252_19/0.05),transparent_70%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 [background-image:repeating-linear-gradient(-78deg,transparent_0_46px,rgb(255_255_255/0.025)_46px_47px)] [mask-image:linear-gradient(to_bottom,black,transparent_95%)]"
      />
      <Image
        src="/logos/apex-a-mark.png"
        alt=""
        aria-hidden
        width={680}
        height={680}
        className="pointer-events-none absolute -right-16 top-1/2 hidden w-[30rem] -translate-y-[42%] opacity-[0.06] md:block lg:right-[4%]"
      />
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

        {layout === "split" ? (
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
