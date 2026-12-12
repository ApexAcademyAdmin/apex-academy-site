import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FILM_AREAS, saveFilmFromUrl, type FilmArea } from "@/lib/film";

/**
 * Discord side of player film (used by /api/discord/interactions):
 *  /film                         → a form: dropdown of every roster player, video upload, area, note
 *  form submitted                → the video is saved to that player's Film Room on the site
 *  "Add Note" on the confirmation → modal → note saved under that video
 */

const SITE = "https://apexacademy.gg";
const APEX_GREEN = 0x17fc13;
const EPHEMERAL = 1 << 6;
const DEFERRED_REPLY = 5, EPHEMERAL_REPLY = 4, MODAL = 9;
// Modal components: Label wraps each field; String Select and File Upload live inside a Label.
const LABEL = 18, STRING_SELECT = 3, TEXT_INPUT = 4, FILE_UPLOAD = 19;

type Player = { id: string; first_name: string | null; last_name: string | null; jersey_number: string | null };
type Field = { type?: number; custom_id?: string; value?: string; values?: string[]; component?: Field; components?: Field[] };
type Interaction = {
  application_id: string;
  token: string;
  data?: {
    name?: string;
    custom_id?: string;
    resolved?: { attachments?: Record<string, { url: string; filename?: string; content_type?: string; size?: number }> };
    components?: Field[];
  };
  member?: { nick?: string | null; user?: { global_name?: string | null; username?: string } };
};

const nameOf = (p: Player) => [p.first_name, p.last_name].filter(Boolean).join(" ") || "Unnamed player";
const first = (p: Player) => p.first_name || nameOf(p);
const reply = (content: string) => Response.json({ type: EPHEMERAL_REPLY, data: { content, flags: EPHEMERAL, allowed_mentions: { parse: [] } } });
export const who = (i: Interaction) => i.member?.nick || i.member?.user?.global_name || i.member?.user?.username || "Apex Staff";

async function roster(): Promise<Player[]> {
  const { data } = await createAdminClient().from("player_profiles").select("id,first_name,last_name,jersey_number").order("last_name").order("first_name");
  return (data as Player[]) ?? [];
}

/** Every submitted field in a modal, by custom_id (works for Labels, action rows and bare components). */
function fields(list: Field[] | undefined, out: Record<string, Field> = {}) {
  for (const f of list ?? []) {
    if (f.custom_id) out[f.custom_id] = f;
    if (f.component) fields([f.component], out);
    if (f.components) fields(f.components, out);
  }
  return out;
}

/** /film → the send-film form. A Discord dropdown holds 25 names, so a bigger roster splits into two (A–M style). */
export async function filmCommand() {
  const list = await roster();
  if (!list.length) return reply("There are no players on the roster yet.");
  const chunks = list.length <= 25 ? [list] : [list.slice(0, Math.ceil(list.length / 2)), list.slice(Math.ceil(list.length / 2))].map((c) => c.slice(0, 25));
  const initial = (p: Player | undefined) => (p?.last_name || p?.first_name || "?")[0].toUpperCase();
  const playerSelects = chunks.map((c, n) => ({
    type: LABEL,
    label: chunks.length === 1 ? "Player" : `Player (last names ${initial(c[0])}–${initial(c[c.length - 1])})`,
    description: chunks.length === 1 ? "Every player on the Apex roster" : "Pick the player from one of the two lists",
    component: {
      type: STRING_SELECT,
      custom_id: `player${n}`,
      placeholder: "Select a player",
      required: chunks.length === 1,
      min_values: chunks.length === 1 ? 1 : 0,
      max_values: 1,
      options: c.map((p) => ({ label: nameOf(p).slice(0, 100), value: p.id, ...(p.jersey_number ? { description: `#${p.jersey_number}` } : {}) })),
    },
  }));
  return Response.json({ type: MODAL, data: {
    custom_id: "filmsend",
    title: "Send Practice Film",
    components: [
      ...playerSelects,
      { type: LABEL, label: "Video", description: "The practice clip (.mp4 or .mov)", component: { type: FILE_UPLOAD, custom_id: "video", min_values: 1, max_values: 1, required: true } },
      { type: LABEL, label: "Area", component: { type: STRING_SELECT, custom_id: "area", placeholder: "Hitting, pitching or fielding (optional)", required: false, min_values: 0, max_values: 1,
        options: FILM_AREAS.map((a) => ({ label: a[0].toUpperCase() + a.slice(1), value: a })) } },
      { type: LABEL, label: "Coach note (optional)", description: "You can add more notes later", component: { type: TEXT_INPUT, custom_id: "note", style: 2, required: false, max_length: 4000, placeholder: "What you see in this clip" } },
    ],
  } });
}

/** Patches the deferred "thinking…" reply once the upload finishes. */
async function finish(i: Interaction, data: Record<string, unknown>) {
  const res = await fetch(`https://discord.com/api/v10/webhooks/${i.application_id}/${i.token}/messages/@original`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ allowed_mentions: { parse: [] }, ...data }),
  });
  if (!res.ok) console.error("film finish", res.status, await res.text());
}

/** The send-film form came back: check it, answer "thinking…", then store the video and post the confirmation. */
export async function filmSubmitted(i: Interaction) {
  const f = fields(i.data?.components);
  const picks = Object.entries(f).filter(([k]) => k.startsWith("player")).flatMap(([, v]) => v.values ?? []);
  if (picks.length !== 1) return reply(picks.length ? "Pick just one player per video." : "Pick the player this video is for.");
  const picked = (await roster()).find((p) => p.id === picks[0]);
  if (!picked) return reply("That player isn't on the roster anymore.");

  const attId = f.video?.values?.[0] ?? "";
  const att = i.data?.resolved?.attachments?.[attId];
  if (!att) return reply("Attach the practice video in the Video field.");
  const type = att.content_type ?? "";
  if (!type.startsWith("video/")) return reply(`**${att.filename ?? "That file"}** isn't a video. Attach an .mp4 or .mov from practice.`);

  const areaRaw = f.area?.values?.[0] ?? "";
  const area = FILM_AREAS.includes(areaRaw as FilmArea) ? (areaRaw as FilmArea) : null;
  const note = (f.note?.value ?? "").trim() || null;
  const by = who(i);

  // Downloading and storing a video takes longer than Discord's 3-second window: answer "thinking…" now, finish after.
  after(async () => {
    try {
      const id = await saveFilmFromUrl({ playerId: picked.id, url: att.url, contentType: type, fileName: att.filename, size: att.size, area, note, postedBy: by });
      const label = [nameOf(picked), area && area[0].toUpperCase() + area.slice(1)].filter(Boolean).join(" · ");
      await finish(i, {
        embeds: [{
          title: `🎥 ${label}`,
          description: `Added to ${first(picked)}'s Film Room. The family can watch it on their Development page.`,
          color: APEX_GREEN,
          fields: [
            ...(note ? [{ name: "Coach note", value: note.slice(0, 1024) }] : []),
            { name: "File", value: `${att.filename ?? "video"}${att.size ? ` · ${(att.size / 1048576).toFixed(1)} MB` : ""}`, inline: true },
          ],
          footer: { text: `Sent by ${by}` },
          timestamp: new Date().toISOString(),
        }],
        components: [{ type: 1, components: [
          { type: 2, style: 1, label: note ? "Add Another Note" : "Add Note", custom_id: `filmnote:${id}`, emoji: { name: "📝" } },
          { type: 2, style: 5, label: "Open on Site", url: `${SITE}/account/staff/development?player=${picked.id}` },
        ] }],
      });
    } catch (e) {
      console.error("film save", e);
      await finish(i, { content: `⚠️ Couldn't save **${att.filename ?? "the video"}** for ${nameOf(picked)}. Try again, or upload it on the site under Player Development.` });
    }
  });
  return Response.json({ type: DEFERRED_REPLY });
}

/** "Add Note" button → a modal asking what you saw in the video. */
export function filmNoteButton(videoId: string) {
  return Response.json({ type: MODAL, data: {
    custom_id: `filmnote:${videoId}`,
    title: "Note on this video",
    components: [{ type: 1, components: [{ type: 4, custom_id: "note", label: "What do you see in this clip?", style: 2, min_length: 1, max_length: 4000, required: true, placeholder: "Hands stay inside the ball; next step is getting the front side to stay closed longer." }] }],
  } });
}

export async function filmNoteSubmitted(i: Interaction, videoId: string) {
  const body = (fields(i.data?.components).note?.value ?? "").trim();
  if (!body) return reply("The note was empty.");
  const db = createAdminClient();
  const { data: v } = await db.from("player_videos").select("id,player_profiles(first_name,last_name)").eq("id", videoId).maybeSingle();
  if (!v) return reply("That video isn't on the site anymore.");
  const { error } = await db.from("player_video_notes").insert({ video_id: videoId, body: body.slice(0, 4000), author_name: who(i) });
  if (error) return reply("Couldn't save the note. Try again, or add it on the site.");
  const p = v.player_profiles as unknown as Player | null;
  return reply(`📝 Note saved to ${p ? nameOf(p) : "the player"}'s video. The family sees it on their Development page.`);
}
