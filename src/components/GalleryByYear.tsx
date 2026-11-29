"use client";

import Image from "next/image";
import { useState } from "react";
import { GALLERY_DEFAULT_YEAR, GALLERY_YEARS, type GalleryPhoto } from "@/lib/gallery";
import { GalleryGrid } from "@/components/GalleryGrid";
import { cn } from "@/components/ui/cn";

/** Year tabs in the sticky bar; each year shows its own sections. `?year=2027` opens a year directly. */
export function GalleryByYear({ photos, initialYear }: { photos: GalleryPhoto[]; initialYear?: number }) {
  const [year, setYear] = useState(initialYear && GALLERY_YEARS.includes(initialYear) ? initialYear : GALLERY_DEFAULT_YEAR);

  function pick(y: number) {
    setYear(y);
    const url = new URL(window.location.href);
    url.searchParams.set("year", String(y));
    url.hash = "";
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0 });
  }

  const tabs = (
    <div role="tablist" aria-label="Season" className="my-3 flex shrink-0 gap-1 rounded-apex border border-line bg-surface p-1">
      {GALLERY_YEARS.map((y) => {
        const on = y === year;
        const count = photos.filter((p) => p.year === y).length;
        return (
          <button
            key={y}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => pick(y)}
            className={cn(
              "group relative isolate flex min-h-9 cursor-pointer items-center px-4 font-perf text-body-sm font-bold transition-colors duration-(--dur-fast) ease-apex",
              on ? "text-ink" : count ? "text-fg-muted hover:text-fg" : "text-fg-subtle hover:text-fg-muted",
            )}
          >
            <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex transition-colors duration-(--dur-base)", on ? "bg-apex shadow-glow-sm" : "group-hover:bg-white/[0.05]")} />
            {y}
          </button>
        );
      })}
    </div>
  );

  const empty = (
    <div className="relative overflow-hidden rounded-apex border border-line bg-[linear-gradient(160deg,var(--color-raised),var(--color-surface)_70%)] px-6 py-16 text-center shadow-card md:py-24">
      <Image src="/logos/apex-a-mark.fcc03f.png" alt="" aria-hidden width={340} height={340} className="pointer-events-none absolute left-1/2 top-1/2 w-56 -translate-x-1/2 -translate-y-1/2 opacity-[0.05]" />
      <div className="relative">
        <span aria-hidden className="slant mx-auto mb-5 block h-1 w-12 bg-apex" />
        <p className="font-perf text-numeral font-bold leading-none text-apex/60 text-outline text-outline-fill">{year}</p>
        <h2 className="mt-4 text-h3 font-extrabold uppercase">Photos <span className="accent-text">Coming Soon</span></h2>
        <p className="mx-auto mt-3 max-w-[40ch] text-body-sm text-fg-muted">The {year} season gallery will be added here as the season gets underway.</p>
      </div>
    </div>
  );

  return <GalleryGrid key={year} photos={photos.filter((p) => p.year === year)} toolbar={tabs} empty={empty} />;
}
