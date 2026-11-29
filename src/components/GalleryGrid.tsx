"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryPhoto } from "@/lib/gallery";
import { cn } from "@/components/ui/cn";

/** Masonry grid + full-screen viewer (arrow keys, swipe, Esc). */
export function GalleryGrid({ photos }: { photos: GalleryPhoto[] }) {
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
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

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

  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
        {photos.map((p, i) => (
          <li key={p.src} className="reveal break-inside-avoid">
            <button
              type="button"
              onClick={() => show(i)}
              aria-label={`Open photo: ${p.alt}`}
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-apex border border-line bg-ink shadow-card transition-[border-color,box-shadow] duration-(--dur-base) ease-apex hover:border-apex/60 hover:shadow-card-hover focus-visible:border-apex focus-visible:outline-none"
            >
              <Image
                src={p.thumb}
                alt={p.alt}
                width={p.w}
                height={p.h}
                sizes="(min-width: 1024px) 26rem, (min-width: 640px) 50vw, 100vw"
                className="block h-auto w-full transition-transform duration-(--dur-slow) ease-apex group-hover:scale-[1.03]"
              />
              <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent opacity-0 transition-opacity duration-(--dur-base) group-hover:opacity-100" />
              <span aria-hidden className="slant pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) ease-apex group-hover:scale-x-100" />
            </button>
          </li>
        ))}
      </ul>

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
          <div className="flex items-center justify-between px-4 py-3 md:px-6" onClick={(e) => e.stopPropagation()}>
            <span className="font-perf text-body-sm font-bold text-fg-subtle">
              <span className="text-apex">{String(open + 1).padStart(2, "0")}</span> / {String(photos.length).padStart(2, "0")}
            </span>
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
                className={cn(
                  "group absolute top-1/2 hidden size-12 -translate-y-1/2 cursor-pointer items-center justify-center text-fg md:flex",
                  dir === "prev" ? "left-4" : "right-4",
                )}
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
