import Image from "next/image";
import type { ReactNode } from "react";
import { PHOTOS, type PhotoSlotId } from "@/lib/photos";
import { cn } from "./cn";

type FrameProps = {
  /** a slot from src/lib/photos.ts — empty slots render the placeholder */
  slot?: PhotoSlotId;
  /** or an explicit image (e.g. an alumni headshot) */
  src?: string;
  alt?: string;
  /** aspect ratio class, e.g. "aspect-[4/5]" */
  aspect?: string;
  /** lean the frame (image stays upright) — the Apex signature */
  slant?: boolean;
  /** green-lit featured frame */
  active?: boolean;
  priority?: boolean;
  sizes?: string;
  /** image object-position */
  position?: string;
  className?: string;
  children?: ReactNode;
};

/** Placeholder: Apex texture, faint A-mark and a camera glyph. */
function Placeholder({ slant }: { slant?: boolean }) {
  return (
    <div className={cn("absolute inset-y-0", slant ? "-inset-x-[15%] unslant" : "inset-x-0")}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_30%,var(--color-raised),var(--color-ink)_80%)]" />
      <div className="absolute inset-0 [background-image:repeating-linear-gradient(-78deg,transparent_0_22px,rgb(255_255_255/0.03)_22px_23px)]" />
      <Image src="/logos/apex-a-mark.fcc03f.png" alt="" aria-hidden width={340} height={340} className="absolute left-1/2 top-[42%] w-[46%] max-w-48 -translate-x-1/2 -translate-y-1/2 opacity-[0.07]" />
      <div className="absolute inset-x-0 bottom-[14%] flex flex-col items-center gap-2 text-fg-subtle/70">
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-5">
          <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" strokeLinejoin="round" />
          <circle cx="12" cy="12.5" r="3.25" />
        </svg>
        <span className="font-display text-micro font-bold uppercase tracking-eyebrow">Summer 2026</span>
      </div>
    </div>
  );
}

/**
 * A photo frame in the home-hero style. Shows the image when one is set,
 * otherwise a designed placeholder so the layout is final before photos land.
 */
export function PhotoFrame({ slot, src, alt = "", aspect = "aspect-[4/5]", slant = true, active, priority, sizes = "(min-width: 1024px) 34rem, 100vw", position = "object-center", className, children }: FrameProps) {
  const image = src ?? (slot ? PHOTOS[slot] : null);
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-apex border bg-ink",
        aspect,
        slant && "slant",
        active ? "border-apex/60 shadow-[0_0_0_1px_rgb(23_252_19/0.25),0_30px_80px_-20px_rgb(23_252_19/0.35)]" : "border-line-strong/60",
        className,
      )}
    >
      {image ? (
        // Leaning frames: the upright photo is widened so it covers the whole slanted shape (no corner gaps).
        <div className={cn("absolute inset-y-0", slant ? "-inset-x-[15%] unslant" : "inset-x-0")}>
          <Image src={image} alt={alt} fill priority={priority} sizes={sizes} className={cn("object-cover", position)} />
        </div>
      ) : (
        <Placeholder slant={slant} />
      )}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
      {children}
    </div>
  );
}

type StackItem = { slot?: PhotoSlotId; src?: string; alt?: string; position?: string };

/**
 * Three leaning frames — two behind, one featured in front — exactly the
 * composition of the home hero. Optional caption under the featured frame.
 */
export function PhotoStack({
  items,
  caption,
  className,
  priority,
}: {
  items: [StackItem, StackItem, StackItem];
  caption?: { title: string; sub?: string };
  className?: string;
  priority?: boolean;
}) {
  const [left, right, main] = items;
  return (
    <div role="group" aria-label="Apex Academy photos" className={cn("relative mx-auto h-[22rem] w-full max-w-[30rem] sm:h-[28rem] lg:h-[32rem] lg:max-w-none", className)}>
      <figure className="absolute left-0 top-[6%] w-[42%] opacity-70 lg:left-[4%]">
        <PhotoFrame {...left} />
      </figure>
      <figure className="absolute right-0 top-0 w-[42%] opacity-70 lg:right-[2%]">
        <PhotoFrame {...right} />
      </figure>
      <figure className="absolute bottom-0 left-1/2 z-10 w-[54%] -translate-x-1/2">
        <PhotoFrame {...main} active priority={priority} />
        {caption && (
          <figcaption className="mt-4 flex items-center gap-3 pl-3">
            <span aria-hidden className="slant inline-block h-8 w-1 bg-apex" />
            <span>
              <span className="block font-display text-label font-extrabold uppercase text-fg">{caption.title}</span>
              {caption.sub && <span className="block font-display text-micro font-bold uppercase text-fg-subtle">{caption.sub}</span>}
            </span>
          </figcaption>
        )}
      </figure>
    </div>
  );
}
