"use client";

import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { Button } from "@/components/ui";

/**
 * Staff land here from the Discord /film "Upload Video" button: the link already names the player,
 * so it's just pick the clip and upload. No size limit (Discord's 10 MB cap is why this exists).
 */
export default function FilmSendPage() {
  const [token, setToken] = useState<string | null>(null);
  const [info, setInfo] = useState<{ playerId: string; playerName: string; area: string | null } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [done, setDone] = useState<{ playerId: string; id: string; name: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t");
    // A missing token gets the same "expired, run /film again" answer from the API.
    fetch(`/api/film/link?t=${encodeURIComponent(t ?? "")}`).then(async (r) => {
      const d = await r.json().catch(() => null);
      if (!r.ok || !d) setErr(d?.error ?? "This upload link isn't working. Run /film in Discord again.");
      else { setToken(t); setInfo(d); }
    });
  }, []);

  async function send() {
    if (!file || !token || !info) return;
    setErr(null); setPct(0);
    try {
      const ext = file.name.match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase() || "mp4";
      const pathname = `film/${info.playerId}/${crypto.randomUUID()}.${ext}`;
      const contentType = file.type === "video/quicktime" || file.type === "video/x-m4v" || !file.type ? "video/mp4" : file.type;
      await upload(pathname, file, {
        access: "private",
        handleUploadUrl: "/api/film/link",
        clientPayload: token,
        contentType,
        multipart: file.size > 50 * 1024 * 1024,
        onUploadProgress: (e) => setPct(Math.round(e.percentage)),
      });
      const res = await fetch("/api/film/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", token, pathname, contentType, size: file.size, fileName: file.name }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok || !d?.id) throw new Error(d?.error ?? "Couldn't save the video.");
      setDone({ playerId: d.playerId, id: d.id, name: file.name });
      setFile(null);
      if (input.current) input.current.value = "";
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setPct(null);
    }
  }

  const name = info?.playerName ?? "";
  const firstName = name.split(/\s+/)[0] || "the player";
  const area = info?.area ? info.area[0].toUpperCase() + info.area.slice(1) : null;

  return (
    <main className="flex min-h-svh items-center justify-center px-4 pb-section pt-[calc(var(--spacing-nav)+2.5rem)]">
      <div className="rise mx-auto w-full max-w-md text-center">
        <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Practice Film</p>
        <h1 className="mt-2 text-h2 font-extrabold uppercase">{info ? <>Send to <span className="accent-text">{name}</span></> : "Send Film"}</h1>
        {area && <p className="mt-2 text-body text-fg-muted">{area}</p>}

        {done ? (
          <div className="mt-8 rounded-apex border border-apex/40 bg-apex/[0.06] p-5">
            <p className="font-display text-body font-bold uppercase text-apex">Saved ✓</p>
            <p className="mt-2 text-body-sm text-fg-muted">{done.name} is in {firstName}&apos;s Film Room. The family can watch it on their Development page.</p>
            <div className="mt-5 flex flex-col items-center gap-3">
              <Button href={`/account/staff/development?player=${done.playerId}#film-${done.id}`}>Add Notes on Site</Button>
              <button type="button" onClick={() => setDone(null)} className="cursor-pointer border-none bg-transparent font-display text-micro font-bold uppercase text-fg-muted hover:text-fg">Send another clip of {firstName}</button>
            </div>
          </div>
        ) : info ? (
          <div className="mt-8 grid gap-4 text-left">
            <input ref={input} type="file" accept="video/*" aria-label={`Practice video of ${name}`} disabled={pct !== null}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full cursor-pointer rounded-apex border border-line-strong bg-ink px-3 py-3 text-body-sm text-fg-muted file:mr-3 file:cursor-pointer file:rounded-apex file:border-none file:bg-apex file:px-3 file:py-2 file:font-display file:text-micro file:font-bold file:uppercase file:text-ink" />
            {file && <p className="text-micro text-fg-subtle">{file.name} · {(file.size / 1048576).toFixed(1)} MB</p>}
            <Button onClick={send} disabled={!file || pct !== null} loading={pct !== null}>{pct !== null ? `Uploading… ${pct}%` : "Upload Video"}</Button>
            {pct !== null && (
              <>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full bg-apex transition-[width]" style={{ width: `${pct}%` }} /></div>
                <p className="text-center text-micro text-fg-subtle">Keep this page open until it finishes.</p>
              </>
            )}
          </div>
        ) : null}

        {err && <p role="alert" className="mt-5 text-body-sm text-red-300">{err}</p>}
      </div>
    </main>
  );
}
