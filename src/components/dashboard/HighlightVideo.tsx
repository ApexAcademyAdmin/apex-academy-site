"use client";

import { useState } from "react";
import { cn } from "@/components/ui/cn";

type Source = { kind: "iframe"; src: string } | { kind: "file"; src: string } | { kind: "link"; src: string };

/** Turn a pasted highlight link into something we can play inline. */
export function videoSource(url: string): Source | null {
  const raw = url.trim();
  if (!raw) return null;
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  // YouTube: watch?v=, youtu.be/, /shorts/, /embed/, /live/
  let yt: string | null = null;
  if (host === "youtu.be") yt = u.pathname.slice(1).split("/")[0];
  else if (host.endsWith("youtube.com")) yt = u.searchParams.get("v") || u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/)?.[1] || null;
  if (yt && /^[\w-]{6,}$/.test(yt)) {
    const start = u.searchParams.get("t") || u.searchParams.get("start");
    const s = start ? `&start=${parseInt(start, 10) || 0}` : "";
    return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1${s}` };
  }
  // Vimeo: vimeo.com/123456789 (optionally /hash for unlisted)
  if (host.endsWith("vimeo.com")) {
    const m = u.pathname.match(/\/(?:video\/)?(\d+)(?:\/([\da-f]+))?/);
    if (m) return { kind: "iframe", src: `https://player.vimeo.com/video/${m[1]}?autoplay=1${m[2] ? `&h=${m[2]}` : ""}` };
  }
  // Direct video file
  if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) return { kind: "file", src: u.toString() };
  return { kind: "link", src: u.toString() };
}

/** Watch Video button that plays the highlight inline, right under the card header. */
export function HighlightVideo({ url, children }: { url: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const source = videoSource(url);
  if (!source) return null;

  const btn = (
    <span className="group relative isolate inline-flex min-h-11 items-center gap-2 px-5 font-display text-label font-bold uppercase text-ink">
      <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex bg-apex transition-shadow group-hover:shadow-glow" />
      {open ? (
        <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-4"><path d="M5 5l10 10M15 5L5 15" /></svg>
      ) : (
        <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="size-4"><path d="M6 4l10 6-10 6V4z" /></svg>
      )}
      {open ? "Close Video" : "Watch Video"}
    </span>
  );

  // A YouTube/Vimeo address that isn't a specific video: show nothing rather than a dead button.
  if (source.kind === "link" && /(^|\.)(youtube\.com|youtu\.be|vimeo\.com)$/.test(new URL(source.src).hostname.replace(/^www\.|^m\./, ""))) return null;
  // Links we can't embed (Hudl, Google Drive, etc.) open in a new tab.
  if (source.kind === "link") {
    return (
      <a href={source.src} target="_blank" rel="noopener noreferrer" className="self-start no-underline">
        {btn}
      </a>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="cursor-pointer self-start border-none bg-transparent p-0">
        {btn}
      </button>
      {children}
      {open && (
        <div className={cn("col-span-full overflow-hidden rounded-apex border border-line-strong bg-ink shadow-panel")}>
          <div className="relative aspect-video w-full">
            {source.kind === "iframe" ? (
              <iframe
                src={source.src}
                title="Highlight video"
                className="absolute inset-0 size-full"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <video src={source.src} controls autoPlay playsInline className="absolute inset-0 size-full bg-ink object-contain" />
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** Live preview under the Highlight Video field while editing (no autoplay). Always visible. */
export function VideoPreview({ url }: { url: string }) {
  const raw = url.trim();
  const source = raw ? videoSource(raw) : null;
  const host = (() => {
    try { return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.replace(/^www\.|^m\./, ""); } catch { return ""; }
  })();
  // A YouTube/Vimeo address that isn't a specific video (e.g. the homepage or a channel)
  const notAVideo = source?.kind === "link" && /(^|\.)(youtube\.com|youtu\.be|vimeo\.com)$/.test(host);

  let message: React.ReactNode = null;
  if (!raw) message = <>Paste a YouTube or Vimeo link above and your video will appear here.</>;
  else if (!source) message = <span className="text-red-300">That doesn&apos;t look like a valid link. Copy the full address of your video.</span>;
  else if (notAVideo) message = <span className="text-amber-300">That&apos;s not a specific video. Open your highlight video, then copy its link (it looks like youtube.com/watch?v=… or youtu.be/…).</span>;
  else if (source.kind === "link") message = <>This link can&apos;t play on your profile, so it will open in a new tab. YouTube or Vimeo links play right on the page.</>;

  const playable = source && source.kind !== "link";
  const src = playable ? source.src.replace("autoplay=1", "autoplay=0") : "";
  return (
    <div className="mt-3 max-w-xl">
      <p className="mb-2 font-display text-micro font-bold uppercase tracking-eyebrow text-apex">Preview · the video coaches will see on your profile</p>
      <div className="relative aspect-video overflow-hidden rounded-apex border border-line-strong bg-ink">
        {playable ? (
          source.kind === "iframe" ? (
            <iframe key={src} src={src} title="Highlight video preview" className="absolute inset-0 size-full" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          ) : (
            <video key={src} src={src} controls playsInline preload="metadata" className="absolute inset-0 size-full object-contain" />
          )
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_50%_40%,var(--color-raised),var(--color-ink)_75%)] px-6 text-center">
            <span className="flex size-14 items-center justify-center rounded-full border border-line-strong text-fg-subtle">
              <svg aria-hidden viewBox="0 0 20 20" fill="currentColor" className="ml-0.5 size-6"><path d="M6 4l10 6-10 6V4z" /></svg>
            </span>
            <p className="max-w-[42ch] text-body-sm text-fg-muted">{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
