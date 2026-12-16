"use client";

import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { DashCard, DashEmpty, StatusPill } from "@/components/dashboard/ui";

type Note = { id: string; video_id: string; body: string; author_name: string | null; created_at: string; updated_at: string; now_image: string | null; goal_image: string | null };
type Slot = "now" | "goal";
/** A picture slot while writing a note: keep the current one, remove it, or a newly picked file. */
type PicDraft = { keep: boolean; file: File | null };
const NO_PIC: PicDraft = { keep: false, file: null };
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
const SLOTS: { id: Slot; label: string; hint: string }[] = [
  { id: "now", label: "Now", hint: "Where they are" },
  { id: "goal", label: "Goal", hint: "Where they need to be" },
];
const picSrc = (n: Note, slot: Slot) => `/api/film/notes/${n.id}/${slot}?v=${(slot === "now" ? n.now_image : n.goal_image)?.split("/").pop() ?? ""}`;
const hasPic = (n: Note, slot: Slot) => !!(slot === "now" ? n.now_image : n.goal_image);

/** Staff: put a note picture in the private store (film/<player>/notes/…); returns its path. */
async function uploadPic(playerId: string, file: File) {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : file.type === "image/gif" ? "gif" : "jpg";
  const pathname = `film/${playerId}/notes/${crypto.randomUUID()}.${ext}`;
  await upload(pathname, file, { access: "private", handleUploadUrl: "/api/film", contentType: file.type || "image/jpeg" });
  return pathname;
}

/** Now → Goal pictures on a note; each opens full size. */
function NotePics({ note }: { note: Note }) {
  const slots = SLOTS.filter((s) => hasPic(note, s.id));
  if (!slots.length) return null;
  return (
    <div className={cn("mt-2 grid gap-2", slots.length === 2 ? "grid-cols-2" : "max-w-[60%] grid-cols-1")}>
      {slots.map((s) => (
        <a key={s.id} href={picSrc(note, s.id)} target="_blank" rel="noreferrer" className="group relative block overflow-hidden rounded-apex border border-line bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-gated image route */}
          <img src={picSrc(note, s.id)} alt={`${s.label}: ${s.hint.toLowerCase()}`} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform group-hover:scale-[1.02]" />
          <span className={cn("absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 font-display text-micro font-bold uppercase", s.id === "goal" ? "bg-apex text-ink" : "bg-ink/85 text-fg")}>
            {s.label}{slots.length === 2 && s.id === "now" ? " →" : ""}
          </span>
        </a>
      ))}
    </div>
  );
}

/** Staff: choose, keep or remove the Now / Goal pictures while writing a note. */
function PicFields({ value, onChange, current, disabled }: { value: Record<Slot, PicDraft>; onChange: (v: Record<Slot, PicDraft>) => void; current?: Note; disabled?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {SLOTS.map((s) => {
        const d = value[s.id];
        const set = (x: PicDraft) => onChange({ ...value, [s.id]: x });
        return (
          <div key={s.id} className="rounded-apex border border-dashed border-line-strong p-2">
            <p className="font-display text-micro font-bold uppercase text-fg-muted">{s.label} picture <span className="font-normal normal-case text-fg-subtle">· {s.hint.toLowerCase()}</span></p>
            {d.keep && current ? (
              <div className="mt-1.5 flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-gated image route */}
                <img src={picSrc(current, s.id)} alt="" className="size-10 rounded object-cover" />
                <button type="button" disabled={disabled} onClick={() => set(NO_PIC)} className={cn(linkBtn, "text-fg-subtle hover:text-red-300")}>Remove</button>
              </div>
            ) : (
              <label className="mt-1.5 block cursor-pointer truncate text-micro text-fg-subtle hover:text-fg">
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} className="sr-only"
                  onChange={(e) => set({ keep: false, file: e.target.files?.[0] ?? null })} />
                {d.file ? <span className="text-fg">{d.file.name}</span> : <span className="underline">Add picture</span>}
                {d.file && <button type="button" onClick={(e) => { e.preventDefault(); set(NO_PIC); }} className={cn(linkBtn, "ml-2 text-fg-subtle hover:text-red-300")}>✕</button>}
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}

async function fetchFilm(playerId: string): Promise<Video[]> {
  const { data } = await createClient()
    .from("player_videos")
    .select("id,player_id,area,recorded_on,file_name,posted_by,created_at,player_video_notes(id,video_id,body,author_name,created_at,updated_at,now_image,goal_image)")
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
  const [draftPics, setDraftPics] = useState<Record<Slot, PicDraft>>({ now: NO_PIC, goal: NO_PIC });
  const [editing, setEditing] = useState<{ id: string; body: string; pics: Record<Slot, PicDraft> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const notes = v.player_video_notes;

  /** Uploads newly picked pictures; returns the path per slot (null = no picture) for the API. */
  async function picPaths(pics: Record<Slot, PicDraft>, current?: Note) {
    const out: Record<Slot, string | null> = { now: null, goal: null };
    for (const { id } of SLOTS) {
      const d = pics[id];
      out[id] = d.file ? await uploadPic(v.player_id, d.file) : d.keep && current ? (id === "now" ? current.now_image : current.goal_image) : null;
    }
    return out;
  }
  async function send(url: string, method: string, payload: Record<string, unknown>) {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await res.json().catch(() => null);
    if (!res.ok || !d) throw new Error(d?.error ?? "Couldn't save. Please try again.");
    return d as Note;
  }
  const draftHasPic = !!(draftPics.now.file || draftPics.goal.file);

  async function addNote() {
    const body = draft.trim();
    if (!body && !draftHasPic) return;
    setBusy(true); setErr(null);
    try {
      const p = await picPaths(draftPics);
      const note = await send("/api/film/notes", "POST", { videoId: v.id, body, nowImage: p.now, goalImage: p.goal });
      onNotes((n) => [...n, note]);
      setDraft(""); setDraftPics({ now: NO_PIC, goal: NO_PIC });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function saveEdit() {
    if (!editing) return;
    const current = notes.find((x) => x.id === editing.id);
    setBusy(true); setErr(null);
    try {
      const p = await picPaths(editing.pics, current);
      const note = await send(`/api/film/notes/${editing.id}`, "PATCH", { body: editing.body, nowImage: p.now, goalImage: p.goal });
      onNotes((n) => n.map((x) => (x.id === note.id ? note : x)));
      setEditing(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function removeNote(id: string) {
    if (!window.confirm(`Delete this note? ${playerName}'s family will no longer see it.`)) return;
    const res = await fetch(`/api/film/notes/${id}`, { method: "DELETE" });
    if (!res.ok) return setErr("Couldn't delete. Please try again.");
    onNotes((n) => n.filter((x) => x.id !== id));
  }
  const startEdit = (n: Note) => setEditing({ id: n.id, body: n.body, pics: { now: { keep: !!n.now_image, file: null }, goal: { keep: !!n.goal_image, file: null } } });
  const editOk = (e: NonNullable<typeof editing>) => !!(e.body.trim() || SLOTS.some((s) => e.pics[s.id].keep || e.pics[s.id].file));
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
                    <textarea value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} rows={3} maxLength={4000} aria-label="Edit note" className={control} />
                    <PicFields value={editing.pics} onChange={(pics) => setEditing({ ...editing, pics })} current={n} disabled={busy} />
                    <div className="flex gap-2">
                      <Button size="sm" disabled={busy || !editOk(editing)} loading={busy} onClick={saveEdit}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {n.body && <p className="whitespace-pre-line text-body-sm leading-relaxed text-fg">{n.body}</p>}
                    <NotePics note={n} />
                    {editable && (
                      <div className="mt-1.5 flex gap-4">
                        <button type="button" onClick={() => startEdit(n)} className={cn(linkBtn, "text-fg-muted hover:text-fg")}>Edit</button>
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
            <PicFields value={draftPics} onChange={setDraftPics} disabled={busy} />
            <div className="flex items-center justify-end gap-3">
              {err && <p role="alert" className="text-body-sm text-red-300">{err}</p>}
              <Button size="sm" onClick={addNote} disabled={busy || (!draft.trim() && !draftHasPic)} loading={busy}>Add Note</Button>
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
