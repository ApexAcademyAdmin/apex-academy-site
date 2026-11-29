"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { GalleryPhoto } from "@/lib/gallery";
import { cn } from "@/components/ui/cn";
import { useSavedPhotos } from "@/lib/use-saved-photos";

/**
 * One clean grid: every tile the same 3:2 shape and size, ordered best to worst.
 * Optional sticky toolbar (the year tabs). Clicking a photo opens a full-screen viewer
 * (arrow keys, swipe, Esc).
 */
export function GalleryGrid({ photos, toolbar, empty, saveable = true, saves }: { photos: GalleryPhoto[]; toolbar?: ReactNode; empty?: ReactNode; saveable?: boolean; saves?: ReturnType<typeof useSavedPhotos> }) {
  const own = useSavedPhotos();
  const { saved, toggle, signedIn } = saves ?? own;
  const saveLabel = (on: boolean) => (on ? "Remove from My Photos" : signedIn ? "Save to My Photos" : "Sign in to save to My Photos");
  // Photos arrive already ranked best → worst (see src/lib/gallery.ts).
  const ordered = photos;

  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const show = (i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(i);
  };
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus();
  }, []);
  const total = ordered.length;
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + total) % total)), [total]);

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

  return (
    <>
      {toolbar && (
        <div className="sticky top-(--spacing-nav) z-30 border-b border-line bg-ink/90 backdrop-blur-md">
          <div className="container-page flex items-center justify-between gap-4">
            {toolbar}
            {total > 0 && <span className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{total} Photos</span>}
          </div>
        </div>
      )}

      <div className={cn(toolbar && "container-page py-section")}>
        {total === 0 ? (
          empty
        ) : (
          <ul className="grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ordered.map((p, i) => (
              <li key={p.src} className="group/tile reveal relative">
                <button
                  type="button"
                  onClick={() => show(i)}
                  aria-label={`Open photo: ${p.alt}`}
                  className="group relative block aspect-[3/2] w-full cursor-zoom-in overflow-hidden rounded-apex border border-line bg-ink shadow-card transition-[border-color,box-shadow] duration-(--dur-base) ease-apex hover:border-apex/60 hover:shadow-card-hover focus-visible:border-apex focus-visible:outline-none"
                >
                  <Image src={p.thumb} alt={p.alt} fill sizes="(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-(--dur-slow) ease-apex group-hover:scale-[1.04]" />
                  <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 transition-opacity duration-(--dur-base) group-hover:opacity-100" />
                  <span aria-hidden className="slant pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) ease-apex group-hover:scale-x-100" />
                  <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 flex size-8 translate-y-1 items-center justify-center rounded-apex border border-line-strong bg-ink/80 text-fg opacity-0 transition-[opacity,transform] duration-(--dur-base) group-hover:translate-y-0 group-hover:opacity-100">
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-4"><path d="M12 3h5v5M8 17H3v-5M17 3l-6 6M3 17l6-6" strokeLinecap="square" /></svg>
                  </span>
                </button>
                {saveable && (() => {
                  const on = saved.has(p.src);
                  return (
                    <button
                      type="button"
                      onClick={() => toggle(p.src)}
                      aria-pressed={on}
                      aria-label={saveLabel(on)}
                      title={saveLabel(on)}
                      className={cn(
                        "absolute right-3 top-3 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full border backdrop-blur transition-[background-color,color,border-color,opacity] duration-(--dur-fast)",
                        on ? "border-apex bg-apex text-ink opacity-100" : "border-white/30 bg-ink/60 text-fg opacity-90 hover:border-apex hover:text-apex md:opacity-0 md:group-hover/tile:opacity-100 md:focus-visible:opacity-100",
                      )}
                    >
                      <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.3 1.1 5 3 1.7-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" strokeLinejoin="round" /></svg>
                    </button>
                  );
                })()}
              </li>
            ))}
          </ul>
        )}
      </div>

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
                <span className="text-apex">{String(open + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
              </span>
              {current.event && <span className="hidden font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle sm:inline">{current.event}</span>}
            </div>
            <div className="flex items-center gap-2">
            {saveable && (() => {
              const on = saved.has(current.src);
              return (
                <button
                  type="button"
                  onClick={() => toggle(current.src)}
                  aria-pressed={on}
                  className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded-apex border px-3 font-display text-micro font-bold uppercase transition-colors duration-(--dur-fast)", on ? "border-apex bg-apex text-ink" : "border-line-strong text-fg-muted hover:border-apex hover:text-fg")}
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2}><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.3 1.1 5 3 1.7-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" strokeLinejoin="round" /></svg>
                  <span className="hidden sm:inline">{on ? "Saved" : signedIn ? "Save" : "Sign in to save"}</span>
                </button>
              );
            })()}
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
