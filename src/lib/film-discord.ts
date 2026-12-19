import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { deletePics, FILM_AREAS, saveFilmFromUrl, savePicFromUrl, type FilmArea } from "@/lib/film";
import { signFilmLink, signPic } from "@/lib/film-link";

/**
 * Discord side of player film (used by /api/discord/interactions):
 *  /film           → a form: dropdown of every roster player, video, picture of the player, pro example, note
 *  form submitted  → the video is saved to that player's Film Room on the site (big clips: a private upload link)
 *  📝 Add Note     → button on each video's card in the channel; the note lands beside that video on the player's
 *                    account, and the card updates to show it
 *  /pictures       → a form: player, a picture of the player, a pro example, note; saved as a note on that player's
 *                    latest video (side by side on their account), and the video's card is posted with the pictures
 */

const SITE = "https://apexacademy.gg";
const APEX_GREEN = 0x17fc13;
const EPHEMERAL = 1 << 6;
const DEFERRED_REPLY = 5, EPHEMERAL_REPLY = 4, UPDATE_MESSAGE = 7, MODAL = 9;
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
  message?: { id: string };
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
  console.log("film form opened", list.length, "players");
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
  const pic = (custom_id: string, label: string, description: string) =>
    ({ type: LABEL, label, description, component: { type: FILE_UPLOAD, custom_id, min_values: 0, max_values: 1, required: false } });
  return Response.json({ type: MODAL, data: {
    custom_id: "filmsend",
    title: "Send Practice Film",
    components: [
      ...playerSelects,
      { type: LABEL, label: "Video (only clips under 10 MB)", description: "Leave empty for bigger clips: you'll get an upload link with no size limit", component: { type: FILE_UPLOAD, custom_id: "video", min_values: 0, max_values: 1, required: false } },
      // Discord modals hold 5 fields: with one player list there's room for both pictures; with two, /pictures does them.
      ...(chunks.length === 1 ? [
        pic("now", "Picture of the player (optional)", "Where they are now: e.g. a screenshot of the paused clip"),
        pic("goal", "Pro example (optional)", "Where they need to be"),
      ] : []),
      { type: LABEL, label: "Coach note (optional)", description: "Shows with the video and pictures on the player's account", component: { type: TEXT_INPUT, custom_id: "note", style: 2, required: false, max_length: 4000, placeholder: "What you see in this clip" } },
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
  console.log("film submit", JSON.stringify({ fields: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, { type: v.type, values: v.values, value: v.value ? "(text)" : undefined }])), attachments: Object.values(i.data?.resolved?.attachments ?? {}).map((a) => ({ type: a.content_type, size: a.size, name: a.filename })) }));
  const picks = Object.entries(f).filter(([k]) => k.startsWith("player")).flatMap(([, v]) => v.values ?? []);
  if (picks.length !== 1) return reply(picks.length ? "Pick just one player per video." : "Pick the player this video is for.");
  const picked = (await roster()).find((p) => p.id === picks[0]);
  if (!picked) return reply("That player isn't on the roster anymore.");

  const areaRaw = f.area?.values?.[0] ?? "";
  const area = FILM_AREAS.includes(areaRaw as FilmArea) ? (areaRaw as FilmArea) : null;
  const by = who(i);
  const note = (f.note?.value ?? "").trim() || null;
  const picAtt = (slot: string) => i.data?.resolved?.attachments?.[f[slot]?.values?.[0] ?? ""];
  const nowAtt = picAtt("now"), goalAtt = picAtt("goal");
  for (const a of [nowAtt, goalAtt]) if (a && !(a.content_type ?? "").startsWith("image/")) return reply(`**${a.filename ?? "That file"}** isn't a picture. Attach a photo or screenshot (.jpg or .png).`);
  const hasPics = !!(nowAtt || goalAtt);
  const savePics = () => Promise.all([nowAtt, goalAtt].map((a) => (a ? savePicFromUrl(picked.id, a.url, a.content_type!) : null)));

  const attId = f.video?.values?.[0] ?? "";
  const att = i.data?.resolved?.attachments?.[attId];
  if (!att) {
    // No file (Discord's 10 MB cap): hand back a private upload link on the site for this player, valid 3 hours.
    // A typed note and any pictures wait in film_pending_notes until the clip arrives (the link has no room for them).
    const linkReply = async (k?: string) => {
      const t = signFilmLink({ p: picked.id, n: nameOf(picked), a: area, by, ...(k ? { k } : {}) });
      return {
        allowed_mentions: { parse: [] },
        content: `🎥 **${nameOf(picked)}**${area ? ` · ${area[0].toUpperCase() + area.slice(1)}` : ""}
Tap **Upload Video**, pick the clip and it goes straight to ${first(picked)}'s Film Room${note || hasPics ? ` with your ${[note && "note", hasPics && "pictures"].filter(Boolean).join(" and ")}` : ""}. Any size works. The link is just for you and lasts 3 hours.`,
        components: [{ type: 1, components: [{ type: 2, style: 5, label: "Upload Video", url: `${SITE}/film/send?t=${t}`, emoji: { name: "⬆️" } }] }],
      };
    };
    const hold = async (paths: (string | null)[] = [null, null]) => {
      if (!note && !paths[0] && !paths[1]) return undefined;
      const { data } = await createAdminClient().from("film_pending_notes")
        .insert({ body: (note ?? "").slice(0, 4000), now_image: paths[0], goal_image: paths[1] }).select("id").single();
      return data?.id as string | undefined;
    };
    if (!hasPics) return Response.json({ type: EPHEMERAL_REPLY, data: { flags: EPHEMERAL, ...(await linkReply(await hold())) } });
    // Copying the pictures takes longer than Discord's 3 seconds: answer "thinking…" (just for you), finish after.
    after(async () => {
      let paths: (string | null)[] = [];
      try {
        paths = await savePics();
        await finish(i, await linkReply(await hold(paths)));
      } catch (e) {
        console.error("film pictures", e);
        await deletePics(paths);
        await finish(i, { content: `⚠️ Couldn't save the pictures for ${nameOf(picked)}. Try /film again.` });
      }
    });
    return Response.json({ type: DEFERRED_REPLY, data: { flags: EPHEMERAL } });
  }
  const type = att.content_type ?? "";
  if (!type.startsWith("video/")) return reply(`**${att.filename ?? "That file"}** isn't a video. Attach an .mp4 or .mov from practice.`);

  // Downloading and storing a video takes longer than Discord's 3-second window: answer "thinking…" now, finish after.
  after(async () => {
    let paths: (string | null)[] = [];
    try {
      paths = await savePics();
      const id = await saveFilmFromUrl({ playerId: picked.id, url: att.url, contentType: type, fileName: att.filename, size: att.size, area, note, nowImage: paths[0], goalImage: paths[1], postedBy: by });
      await finish(i, await filmCard(id));
    } catch (e) {
      console.error("film save", e);
      await deletePics(paths);
      await finish(i, { content: `⚠️ Couldn't save **${att.filename ?? "the video"}** for ${nameOf(picked)}. Try again, or upload it on the site under Player Development.` });
    }
  });
  return Response.json({ type: DEFERRED_REPLY });
}

/**
 * The card posted in #practice-film for a saved video: player, area, file and every note so far, with
 * 📝 Add Note and a link to the player on the site. Rebuilt from the database each time, so it stays current.
 */
export async function filmCard(videoId: string) {
  const db = createAdminClient();
  const { data: v } = await db.from("player_videos")
    .select("id,player_id,area,file_name,size_bytes,posted_by,recorded_on,player_profiles(id,first_name,last_name,jersey_number),player_video_notes(body,author_name,created_at,now_image,goal_image)")
    .eq("id", videoId).single();
  const p = (v?.player_profiles ?? { id: "", first_name: "Player", last_name: null, jersey_number: null }) as unknown as Player;
  const notes = [...((v?.player_video_notes ?? []) as { body: string; author_name: string | null; created_at: string; now_image: string | null; goal_image: string | null }[])].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const area = v?.area ? v.area[0].toUpperCase() + v.area.slice(1) : null;
  const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });
  // Embeds hold 25 fields: show the latest notes, and say how many earlier ones are on the site.
  const shown = notes.slice(-20);
  const site = `${SITE}/account/staff/development?player=${p.id}#film-${videoId}`;
  const picsOf = (n: (typeof notes)[number]) => [n.now_image && "Player", n.goal_image && "Pro example"].filter(Boolean).join(" vs ");
  const noteText = (n: (typeof notes)[number]) => {
    const pics = picsOf(n) ? `🖼 ${picsOf(n)} picture${n.now_image && n.goal_image ? "s" : ""}` : "";
    const text = [n.body, pics].filter(Boolean).join("\n");
    return text.length > 1024 ? text.slice(0, 1023) + "…" : text;
  };
  // The latest note with pictures shows them on the card: embeds sharing a url display as one gallery.
  const last = [...notes].reverse().find((n) => n.now_image || n.goal_image);
  const picUrl = (path: string) => `${SITE}/api/film/pic?t=${signPic(path)}`;
  const gallery = last ? [last.now_image, last.goal_image].filter((x): x is string => !!x).map(picUrl) : [];
  return {
    content: "",
    embeds: [{
      title: `🎥 ${[nameOf(p), area].filter(Boolean).join(" · ")}`,
      description: `In ${first(p)}'s Film Room, with ${notes.length ? `${notes.length === 1 ? "this note" : `these ${notes.length} notes`}` : "your notes"} beside it. The family watches it on their Development page.` +
        (notes.length > shown.length ? `\n${notes.length - shown.length} earlier note${notes.length - shown.length === 1 ? "" : "s"} on the site.` : ""),
      color: APEX_GREEN,
      fields: [
        ...shown.map((n) => ({ name: `📝 ${day(n.created_at)}${n.author_name ? ` · ${n.author_name}` : ""}`.slice(0, 256), value: noteText(n) })),
        ...(v?.file_name ? [{ name: "File", value: `${v.file_name}${v.size_bytes ? ` · ${(Number(v.size_bytes) / 1048576).toFixed(1)} MB` : ""}`, inline: true }] : []),
      ],
      footer: { text: `Sent by ${v?.posted_by ?? "Apex Staff"}${last ? ` · Pictures: ${picsOf(last)}, from ${day(last.created_at)}` : ""}` },
      timestamp: new Date().toISOString(),
      url: site,
      ...(gallery[0] ? { image: { url: gallery[0] } } : {}),
    }, ...gallery.slice(1).map((u) => ({ url: site, image: { url: u } }))],
    components: [{ type: 1, components: [
      { type: 2, style: 1, label: "Add Note", custom_id: `filmnote:${videoId}`, emoji: { name: "📝" } },
      { type: 2, style: 5, label: "Open on Site", url: site },
    ] }],
    allowed_mentions: { parse: [] },
  };
}

/** 📝 Add Note → a modal asking what you see in this video. (Now / Goal pictures are added on the site.) */
export function filmNoteButton(videoId: string) {
  return Response.json({ type: MODAL, data: {
    custom_id: `filmnote:${videoId}`,
    title: "Note on this video",
    components: [{ type: LABEL, label: "What do you see in this clip?", description: "Shows next to this video on the player's account", component: { type: TEXT_INPUT, custom_id: "note", style: 2, min_length: 1, max_length: 4000, required: true, placeholder: "Hands stay inside the ball; next, keep the front side closed longer." } }],
  } });
}

/** The note modal came back: save it under the video and refresh the card it was added from. */
export async function filmNoteSubmitted(i: Interaction, videoId: string) {
  const body = (fields(i.data?.components).note?.value ?? "").trim();
  if (!body) return reply("The note was empty.");
  const db = createAdminClient();
  const { data: v } = await db.from("player_videos").select("id").eq("id", videoId).maybeSingle();
  if (!v) return reply("That video isn't on the site anymore.");
  const { error } = await db.from("player_video_notes").insert({ video_id: videoId, body: body.slice(0, 4000), author_name: who(i) });
  if (error) return reply("Couldn't save the note. Try again, or add it on the site.");
  const card = await filmCard(videoId);
  return i.message ? Response.json({ type: UPDATE_MESSAGE, data: card }) : reply("📝 Note saved next to the video on the player's account.");
}

/** /pictures → player, a picture of them, a pro example and an optional note (for the work done after practice). */
export async function picturesCommand() {
  const list = await roster();
  if (!list.length) return reply("There are no players on the roster yet.");
  const chunks = list.length <= 25 ? [list] : [list.slice(0, Math.ceil(list.length / 2)), list.slice(Math.ceil(list.length / 2))].map((c) => c.slice(0, 25));
  const pic = (custom_id: string, label: string, description: string) =>
    ({ type: LABEL, label, description, component: { type: FILE_UPLOAD, custom_id, min_values: 0, max_values: 1, required: false } });
  return Response.json({ type: MODAL, data: {
    custom_id: "filmpics",
    title: "Send Pictures",
    components: [
      ...chunks.map((c, n) => ({
        type: LABEL,
        label: chunks.length === 1 ? "Player" : `Player (list ${n + 1})`,
        description: "Goes with this player's most recent video",
        component: { type: STRING_SELECT, custom_id: `player${n}`, placeholder: "Select a player", required: chunks.length === 1, min_values: chunks.length === 1 ? 1 : 0, max_values: 1,
          options: c.map((p) => ({ label: nameOf(p).slice(0, 100), value: p.id, ...(p.jersey_number ? { description: `#${p.jersey_number}` } : {}) })) },
      })),
      pic("now", "Picture of the player", "Where they are now: e.g. a screenshot of the paused clip"),
      pic("goal", "Pro example", "Where they need to be"),
      { type: LABEL, label: "Note (optional)", description: "Shows with the pictures on the player's account", component: { type: TEXT_INPUT, custom_id: "note", style: 2, required: false, max_length: 4000, placeholder: "Look at the back elbow at launch: his vs the pro's." } },
    ],
  } });
}

/** The pictures form came back: save both pictures as a note on the player's latest video and post that video's card. */
export async function picturesSubmitted(i: Interaction) {
  const f = fields(i.data?.components);
  const picks = Object.entries(f).filter(([k]) => k.startsWith("player")).flatMap(([, v]) => v.values ?? []);
  if (picks.length !== 1) return reply(picks.length ? "Pick just one player." : "Pick the player these pictures are for.");
  const att = (slot: string) => i.data?.resolved?.attachments?.[f[slot]?.values?.[0] ?? ""];
  const nowAtt = att("now"), goalAtt = att("goal");
  if (!nowAtt && !goalAtt) return reply("Attach a picture of the player, a pro example, or both.");
  for (const a of [nowAtt, goalAtt]) if (a && !(a.content_type ?? "").startsWith("image/")) return reply(`**${a.filename ?? "That file"}** isn't a picture. Attach a photo or screenshot (.jpg or .png).`);
  const body = (f.note?.value ?? "").trim().slice(0, 4000);

  const db = createAdminClient();
  const picked = (await roster()).find((p) => p.id === picks[0]);
  if (!picked) return reply("That player isn't on the roster anymore.");
  const { data: v } = await db.from("player_videos").select("id").eq("player_id", picked.id)
    .order("recorded_on", { ascending: false }).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!v) return reply(`${nameOf(picked)} has no video yet. Send the clip with /film first, then the pictures go with it.`);
  const author_name = who(i);

  // Copying pictures can take longer than Discord's 3 seconds: answer "thinking…" now, finish after.
  after(async () => {
    let paths: (string | null)[] = [];
    try {
      paths = await Promise.all([nowAtt, goalAtt].map((a) => (a ? savePicFromUrl(picked.id, a.url, a.content_type!) : null)));
      const { error } = await db.from("player_video_notes").insert({ video_id: v.id, body, author_name, now_image: paths[0], goal_image: paths[1] });
      if (error) throw new Error(error.message);
      await finish(i, await filmCard(v.id));
    } catch (e) {
      console.error("film pictures", e);
      await deletePics(paths);
      await finish(i, { content: `⚠️ Couldn't save the pictures for ${nameOf(picked)}. Try again, or add them on the site under Player Development.` });
    }
  });
  return Response.json({ type: DEFERRED_REPLY });
}

/** Posts a video's card into #practice-film through the channel webhook (used when a big clip arrives by upload link). */
export async function postFilmCard(videoId: string) {
  const hook = process.env.DISCORD_FILM_WEBHOOK;
  if (!hook) return console.error("postFilmCard: DISCORD_FILM_WEBHOOK not set");
  const res = await fetch(`${hook}?wait=true&with_components=true`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(await filmCard(videoId)) });
  if (!res.ok) console.error("postFilmCard", res.status, await res.text());
}
