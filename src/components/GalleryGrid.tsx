"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { GALLERY_SECTIONS, type GalleryPhoto } from "@/lib/gallery";
import { cn } from "@/components/ui/cn";

/**
 * Organized gallery: a sticky section bar, then one section per category. Every tile is the same
 * 3:2 shape and size on one spacing scale.
 * Clicking any photo opens a full-screen viewer (arrow keys, swipe, Esc) across all sections.
 */
export function GalleryGrid({ photos, toolbar, empty }: { photos: GalleryPhoto[]; toolbar?: ReactNode; empty?: ReactNode }) {
  const sections = GALLERY_SECTIONS.map((s) => ({ ...s, items: photos.filter((p) => p.cat === s.id) })).filter((s) => s.items.length);
  const ordered = sections.flatMap((s) => s.items);

  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState<string | undefined>(sections[0]?.id);
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const show = (p: GalleryPhoto) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(ordered.indexOf(p));
  };
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus();
  }, []);
  const total = ordered.length;
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + total) % total)), [total]);

  // Highlight the section in view: the last section whose top has passed the line under the bar.
  useEffect(() => {
    const ids = sections.map((x) => x.id);
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let cur = ids[0];
      for (const id of ids) {
        const el = document.getElementById(`gallery-${id}`);
        if (el && el.getBoundingClientRect().top <= line) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos]);

  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  const current = open === null ? null : ordered[open];
  const currentSection = current ? sections.find((s) => s.id === current.cat) : null;

  return (
    <>
      {/* ── Section bar ── */}
      <nav aria-label="Gallery sections" className="sticky top-(--spacing-nav) z-30 border-b border-line bg-ink/90 backdrop-blur-md">
        <div className="container-page flex items-center gap-3 md:gap-4">
          {toolbar}
          {toolbar && sections.length > 0 && <span aria-hidden className="slant h-8 w-px shrink-0 bg-line-strong" />}
          <ul className="-mr-4 flex min-w-0 flex-1 list-none gap-1 overflow-x-auto py-3 pr-4 [scrollbar-width:none] md:mr-0 md:pr-0 [&::-webkit-scrollbar]:hidden">
            {sections.map((s) => {
              const on = active === s.id;
              return (
                <li key={s.id} className="shrink-0">
                  <a
                    href={`#gallery-${s.id}`}
                    aria-current={on ? "true" : undefined}
                    className={cn(
                      "group relative isolate inline-flex min-h-11 items-center gap-2.5 px-5 font-display text-label font-bold uppercase tracking-button no-underline transition-colors duration-(--dur-fast) ease-apex",
                      on ? "text-ink" : "text-fg-subtle hover:text-fg",
                    )}
                  >
                    <span aria-hidden className={cn("slant absolute inset-y-0 inset-x-1 -z-10 rounded-apex border transition-[background-color,border-color] duration-(--dur-base) ease-apex", on ? "border-apex bg-apex shadow-glow-sm" : "border-line-strong bg-raised group-hover:border-apex/60")} />
                    {s.label}
                    <span className={cn("font-perf text-micro", on ? "text-ink/70" : "text-fg-subtle")}>{String(s.items.length).padStart(2, "0")}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* ── Sections ── */}
      <div className="container-page py-section">
        {sections.length === 0 && empty}
        <div className="space-y-16 md:space-y-20">
          {sections.map((s, si) => (
            <section key={s.id} id={`gallery-${s.id}`} aria-labelledby={`gallery-${s.id}-title`} className="scroll-mt-[calc(var(--spacing-nav)+5rem)]">
              <header className="mb-6 flex items-end justify-between gap-6 border-b border-line pb-5 md:mb-8">
                <div className="flex items-end gap-5">
                  <span aria-hidden className="font-perf text-numeral font-bold leading-[0.8] text-apex/60 text-outline text-outline-fill">{String(si + 1).padStart(2, "0")}</span>
                  <h2 id={`gallery-${s.id}-title`} className="text-h2 font-extrabold uppercase">{s.label}</h2>
                </div>
                <span className="shrink-0 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{s.items.length} Photos</span>
              </header>

              <ul className="grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {s.items.map((p) => (
                  <li key={p.src} className="reveal">
                    <button
                      type="button"
                      onClick={() => show(p)}
                      aria-label={`Open photo: ${p.alt}`}
                      className="group relative block aspect-[3/2] w-full cursor-zoom-in overflow-hidden rounded-apex border border-line bg-ink shadow-card transition-[border-color,box-shadow] duration-(--dur-base) ease-apex hover:border-apex/60 hover:shadow-card-hover focus-visible:border-apex focus-visible:outline-none"
                    >
                      <Image
                        src={p.thumb}
                        alt={p.alt}
                        fill
                        sizes="(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-(--dur-slow) ease-apex group-hover:scale-[1.04]"
                      />
                      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition-opacity duration-(--dur-base) group-hover:opacity-100" />
                      <span aria-hidden className="slant pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) ease-apex group-hover:scale-x-100" />
                      <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 flex size-8 translate-y-1 items-center justify-center rounded-apex border border-line-strong bg-ink/80 text-fg opacity-0 transition-[opacity,transform] duration-(--dur-base) group-hover:translate-y-0 group-hover:opacity-100">
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-4"><path d="M12 3h5v5M8 17H3v-5M17 3l-6 6M3 17l6-6" strokeLinecap="square" /></svg>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {/* ── Viewer ── */}
      {current && open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[70] flex flex-col bg-ink/95 backdrop-blur-sm"
          onClick={close}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-4">
              <span className="font-perf text-body-sm font-bold text-fg-subtle">
                <span className="text-apex">{String(open + 1).padStart(2, "0")}</span> / {String(ordered.length).padStart(2, "0")}
              </span>
              {currentSection && <span className="hidden font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle sm:inline">{currentSection.label}{current.event ? ` · ${current.event}` : ""}</span>}
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close"
              className="flex size-11 cursor-pointer items-center justify-center rounded-apex border border-line-strong text-h3 text-fg-muted transition-colors duration-(--dur-fast) hover:border-apex hover:text-fg"
            >
              &times;
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-6 md:px-20">
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              width={current.w}
              height={current.h}
              sizes="100vw"
              priority
              className="rise h-auto max-h-full w-auto max-w-full rounded-apex object-contain shadow-panel"
              onClick={(e) => e.stopPropagation()}
            />
            {(["prev", "next"] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                aria-label={dir === "prev" ? "Previous photo" : "Next photo"}
                onClick={(e) => {
                  e.stopPropagation();
                  step(dir === "prev" ? -1 : 1);
                }}
                className={cn("group absolute top-1/2 hidden size-12 -translate-y-1/2 cursor-pointer items-center justify-center text-fg md:flex", dir === "prev" ? "left-4" : "right-4")}
              >
                <span aria-hidden className="slant absolute inset-0 rounded-apex border border-line-strong bg-raised transition-colors duration-(--dur-fast) group-hover:border-apex" />
                <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className={cn("relative size-5", dir === "prev" && "rotate-180")}>
                  <path d="M7 4l6 6-6 6" strokeLinecap="square" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
