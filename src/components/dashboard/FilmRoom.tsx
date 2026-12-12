"use client";

import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { DashCard, DashEmpty, StatusPill } from "@/components/dashboard/ui";

type Note = { id: string; video_id: string; body: string; author_name: string | null; created_at: string; updated_at: string };
type Video = {
  id: string;
  player_id: string;
  area: "hitting" | "pitching" | "fielding" | null;
  recorded_on: string;
  file_name: string | null;
  posted_by: string | null;
  created_at: string;
  player_video_notes: Note[];
};

const AREAS = [
  { id: "", label: "No area" },
  { id: "hitting", label: "Hitting" },
  { id: "pitching", label: "Pitching" },
  { id: "fielding", label: "Fielding" },
] as const;
const AREA_LABEL: Record<string, string> = { hitting: "Hitting", pitching: "Pitching", fielding: "Fielding" };

const day = (d: string) => new Date(`${d}T12:00:00`);
const fmtDay = (d: string) => day(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
/** Monday of the week a video was recorded, e.g. "Week of Dec 7". */
const weekOf = (d: string) => {
  const x = day(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return `Week of ${x.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
};
const fmtNote = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });
const control = "w-full rounded-apex border border-line-strong bg-ink px-3 py-2.5 text-body-sm leading-relaxed text-fg placeholder:text-fg-subtle focus:border-apex focus:outline-none";
const linkBtn = "cursor-pointer border-none bg-transparent p-0 font-display text-micro font-bold uppercase";

async function fetchFilm(playerId: string): Promise<Video[]> {
  const { data } = await createClient()
    .from("player_videos")
    .select("id,player_id,area,recorded_on,file_name,posted_by,created_at,player_video_notes(id,video_id,body,author_name,created_at,updated_at)")
    .eq("player_id", playerId)
    .order("recorded_on", { ascending: false })
    .order("created_at", { ascending: false });
  return ((data as Video[]) ?? []).map((v) => ({ ...v, player_video_notes: [...v.player_video_notes].sort((a, b) => a.created_at.localeCompare(b.created_at)) }));
}

/**
 * A player's practice film: each video with its running coach notes, newest week first.
 * Families watch and read; staff (`editable`) upload, add/edit/delete notes and remove videos.
 * Videos also arrive from the Discord /film command.
 */
export function FilmRoom({ playerId, playerName, editable = false }: { playerId: string; playerName: string; editable?: boolean }) {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const first = playerName.split(/\s+/)[0] || "this player";

  const load = () => fetchFilm(playerId).then(setVideos);

  // Callers key this component by player, so state starts fresh for each one.
  useEffect(() => {
    let live = true;
    fetchFilm(playerId).then((v) => {
      if (!live) return;
      setVideos(v);
      // Discord's "Add Notes on Site" links to #film-<id>: scroll to that video once it's on the page.
      const hash = window.location.hash.slice(1);
      if (hash.startsWith("film-")) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
    return () => { live = false; };
  }, [playerId]);

  const setNotes = (videoId: string, fn: (n: Note[]) => Note[]) =>
    setVideos((vs) => (vs ?? []).map((v) => (v.id === videoId ? { ...v, player_video_notes: fn(v.player_video_notes) } : v)));

  return (
    <DashCard title={`Film Room${videos?.length ? ` · ${videos.length}` : ""}`} pad={false}>
      {editable && <Uploader playerId={playerId} first={first} onDone={load} />}
      <div className="p-5">
        {videos === null ? <div className="h-48 animate-pulse rounded-apex bg-surface" /> : !videos.length ? (
          <DashEmpty title="No Film Yet">
            {editable ? `Upload ${first}'s first practice video above, or send it from the 🎥 practice-film channel in Discord with /film.` : `Practice video of ${first} will appear here with notes from your coaches on what they see.`}
          </DashEmpty>
        ) : (
          <ol className="grid list-none gap-8">
            {videos.map((v, idx) => (
              <li key={v.id} className={cn(idx > 0 && "border-t border-line pt-8")}>
                <VideoEntry video={v} editable={editable} eager={idx < 2} playerName={playerName}
                  onNotes={(fn) => setNotes(v.id, fn)}
                  onDeleted={() => setVideos((vs) => (vs ?? []).filter((x) => x.id !== v.id))} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </DashCard>
  );
}

function VideoEntry({ video: v, editable, eager, playerName, onNotes, onDeleted }: { video: Video; editable: boolean; eager: boolean; playerName: string; onNotes: (fn: (n: Note[]) => Note[]) => void; onDeleted: () => void }) {
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<{ id: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const notes = v.player_video_notes;

  async function addNote() {
    const body = draft.trim();
    if (!body) return;
    setBusy(true); setErr(null);
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    const author = String(user?.user_metadata?.display_name || user?.user_metadata?.full_name || "Apex Staff");
    const { data, error } = await sb.from("player_video_notes").insert({ video_id: v.id, body, author_name: author, created_by: user?.id }).select("*").single();
    setBusy(false);
    if (error || !data) return setErr("Couldn't save. Please try again.");
    onNotes((n) => [...n, data as Note]);
    setDraft("");
  }
  async function saveEdit() {
    if (!editing?.body.trim()) return;
    setBusy(true); setErr(null);
    const { data, error } = await createClient().from("player_video_notes").update({ body: editing.body.trim(), updated_at: new Date().toISOString() }).eq("id", editing.id).select("*").single();
    setBusy(false);
    if (error || !data) return setErr("Couldn't save. Please try again.");
    onNotes((n) => n.map((x) => (x.id === editing.id ? (data as Note) : x)));
    setEditing(null);
  }
  async function removeNote(id: string) {
    if (!window.confirm(`Delete this note? ${playerName}'s family will no longer see it.`)) return;
    const { error } = await createClient().from("player_video_notes").delete().eq("id", id);
    if (error) return setErr("Couldn't delete. Please try again.");
    onNotes((n) => n.filter((x) => x.id !== id));
  }
  async function removeVideo() {
    if (!window.confirm(`Delete this video and its notes? ${playerName}'s family will no longer see it.`)) return;
    setBusy(true);
    const res = await fetch(`/api/film/${v.id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) return setErr("Couldn't delete the video. Please try again.");
    onDeleted();
  }

  return (
    <article id={`film-${v.id}`} className="scroll-mt-6 grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h3 className="font-display text-body font-extrabold uppercase text-fg">{weekOf(v.recorded_on)}</h3>
          {v.area && <StatusPill tone="green">{AREA_LABEL[v.area]}</StatusPill>}
          <span className="text-micro text-fg-subtle">{fmtDay(v.recorded_on)}</span>
        </div>
        <video controls playsInline preload={eager ? "metadata" : "none"} src={`/api/film/${v.id}`} className="aspect-video w-full rounded-apex border border-line bg-black">
          Your browser can&apos;t play this video.
        </video>
        {editable && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-micro text-fg-subtle">
            <span>{[v.posted_by && `Sent by ${v.posted_by}`, v.file_name].filter(Boolean).join(" · ")}</span>
            <button type="button" disabled={busy} onClick={removeVideo} className={cn(linkBtn, "text-fg-subtle hover:text-red-300")}>Delete Video</button>
          </div>
        )}
      </div>

      <section aria-label="Coach notes" className="min-w-0">
        <h4 className="mb-3 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Coach Notes</h4>
        {!notes.length && !editable && <p className="text-body-sm text-fg-muted">Notes from your coaches on this video are on the way.</p>}
        {notes.length > 0 && (
          <ol className="relative mb-4 grid list-none gap-4 border-l border-line pl-5">
            {notes.map((n) => (
              <li key={n.id} className="relative">
                <span aria-hidden className="absolute -left-[25px] top-1.5 size-2 rounded-full bg-apex" />
                <p className="mb-1 font-display text-micro font-bold uppercase text-fg-subtle">
                  {fmtNote(n.created_at)}{n.author_name ? ` · ${n.author_name}` : ""}{n.updated_at.slice(0, 16) !== n.created_at.slice(0, 16) ? " · edited" : ""}
                </p>
                {editing?.id === n.id ? (
                  <div className="grid gap-2">
                    <textarea value={editing.body} onChange={(e) => setEditing({ id: n.id, body: e.target.value })} rows={3} maxLength={4000} aria-label="Edit note" className={control} />
                    <div className="flex gap-2">
                      <Button size="sm" disabled={busy || !editing.body.trim()} onClick={saveEdit}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="whitespace-pre-line text-body-sm leading-relaxed text-fg">{n.body}</p>
                    {editable && (
                      <div className="mt-1.5 flex gap-4">
                        <button type="button" onClick={() => setEditing({ id: n.id, body: n.body })} className={cn(linkBtn, "text-fg-muted hover:text-fg")}>Edit</button>
                        <button type="button" onClick={() => removeNote(n.id)} className={cn(linkBtn, "text-fg-subtle hover:text-red-300")}>Delete</button>
                      </div>
                    )}
                  </>
                )}
              </li>
            ))}
          </ol>
        )}
        {editable && (
          <div className="grid gap-2">
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} maxLength={4000} aria-label="New note on this video"
              placeholder={`What you see in this clip of ${playerName.split(/\s+/)[0] || "the player"}.`} className={control} />
            <div className="flex items-center justify-end gap-3">
              {err && <p role="alert" className="text-body-sm text-red-300">{err}</p>}
              <Button size="sm" onClick={addNote} disabled={busy || !draft.trim()} loading={busy}>Add Note</Button>
            </div>
          </div>
        )}
        {!editable && err && <p role="alert" className="text-body-sm text-red-300">{err}</p>}
      </section>
    </article>
  );
}

/** Staff: upload a practice video for this player straight to the private store, then record it. */
function Uploader({ playerId, first, onDone }: { playerId: string; first: string; onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [area, setArea] = useState("");
  const [note, setNote] = useState("");
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function send() {
    if (!file) return;
    setErr(null); setPct(0);
    try {
      const ext = file.name.match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase() || "mp4";
      const pathname = `film/${playerId}/${crypto.randomUUID()}.${ext}`;
      const contentType = file.type === "video/quicktime" || file.type === "video/x-m4v" || !file.type ? "video/mp4" : file.type;
      await upload(pathname, file, {
        access: "private",
        handleUploadUrl: "/api/film",
        contentType,
        multipart: file.size > 50 * 1024 * 1024,
        onUploadProgress: (e) => setPct(Math.round(e.percentage)),
      });
      const res = await fetch("/api/film", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", playerId, pathname, contentType, size: file.size, fileName: file.name, area, note }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "Couldn't save the video.");
      setFile(null); setNote(""); setArea("");
      if (input.current) input.current.value = "";
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed. Please try again.");
    } finally {
      setPct(null);
    }
  }

  return (
    <div className="border-b border-line p-5">
      <div className="rounded-apex border border-line bg-ink/40 p-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <input ref={input} type="file" accept="video/*" aria-label={`Practice video of ${first}`} disabled={pct !== null}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="w-full cursor-pointer rounded-apex border border-line-strong bg-ink px-3 py-2 text-body-sm text-fg-muted file:mr-3 file:cursor-pointer file:rounded-apex file:border-none file:bg-apex file:px-3 file:py-1.5 file:font-display file:text-micro file:font-bold file:uppercase file:text-ink" />
          <select value={area} onChange={(e) => setArea(e.target.value)} aria-label="Area" disabled={pct !== null} className={cn(control, "cursor-pointer py-2")}>
            {AREAS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </div>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={4000} disabled={pct !== null} aria-label="First note (optional)"
          placeholder={`Optional: what to watch for in this clip of ${first}. You can add notes any time after.`} className={cn(control, "mt-3")} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-micro text-fg-subtle">{pct !== null ? `Uploading… ${pct}%` : `${first}'s family sees the video and notes on their Development page.`}</p>
          <div className="flex items-center gap-3">
            {err && <p role="alert" className="text-body-sm text-red-300">{err}</p>}
            <Button size="sm" onClick={send} disabled={!file || pct !== null} loading={pct !== null}>Upload Video</Button>
          </div>
        </div>
        {pct !== null && <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]"><div className="h-full bg-apex transition-[width]" style={{ width: `${pct}%` }} /></div>}
      </div>
    </div>
  );
}
