import { createPublicKey, verify } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { usd } from "@/lib/tuition";
import { filmCommand, filmNoteButton, filmNoteSubmitted, filmSubmitted, picturesCommand, picturesSubmitted } from "@/lib/film-discord";
import { BUNDLE_LABEL, BUNDLE_TRANSITIONS, bundleButtons, isBundleOrder, ORDER_LABEL, ORDER_TRANSITIONS, orderButtons } from "@/lib/order-actions";

/**
 * Discord interactions endpoint (set as the app's "Interactions Endpoint URL").
 * Handles the order buttons on 🧾 store-orders receipts (Mark Paid / Ready / Shipped / Cancel), the tuition
 * receipt buttons (Mark Paid / Paid Different Amount / Cancel) and the /film command (player practice video).
 * Every request is verified with the app's Ed25519 public key; unsigned requests are rejected.
 */

// Storing a /film video runs after the reply (next/server after()), within this limit.
export const maxDuration = 300;

const PING = 1, COMMAND = 2, COMPONENT = 3, MODAL_SUBMIT = 5;
const PONG = 1, UPDATE_MESSAGE = 7, EPHEMERAL_REPLY = 4, MODAL = 9;
const EPHEMERAL = 1 << 6;
// Staff check: Administrator, Manage Server or Manage Messages in the receipt channel.
const STAFF_BITS = (BigInt(1) << BigInt(3)) | (BigInt(1) << BigInt(5)) | (BigInt(1) << BigInt(13));

function verifyDiscord(body: string, sig: string | null, ts: string | null): boolean {
  const hex = process.env.DISCORD_PUBLIC_KEY;
  if (!hex || !sig || !ts) return false;
  try {
    // Wrap the raw 32-byte Ed25519 key in an SPKI DER header so Node can use it.
    const der = Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(hex, "hex")]);
    const key = createPublicKey({ key: der, format: "der", type: "spki" });
    return verify(null, Buffer.from(ts + body), key, Buffer.from(sig, "hex"));
  } catch {
    return false;
  }
}

const reply = (content: string) => Response.json({ type: EPHEMERAL_REPLY, data: { content, flags: EPHEMERAL, allowed_mentions: { parse: [] } } });

export async function POST(request: Request) {
  const body = await request.text();
  if (!verifyDiscord(body, request.headers.get("x-signature-ed25519"), request.headers.get("x-signature-timestamp"))) {
    return new Response("invalid request signature", { status: 401 });
  }
  const i = JSON.parse(body);
  if (i.type === PING) return Response.json({ type: PONG });

  // ── Player film (/film form with the roster dropdown, its submit, and 📝 Add Note on each video card) ──
  const staff = !!(BigInt(i.member?.permissions ?? "0") & STAFF_BITS);
  const cid = String(i.data?.custom_id ?? "");
  if (i.type === COMMAND && i.data?.name === "film") return staff ? filmCommand() : reply("Only Apex staff can send player film.");
  if (i.type === MODAL_SUBMIT && cid === "filmsend") return staff ? filmSubmitted(i) : reply("Only Apex staff can send player film.");
  if (i.type === COMMAND && i.data?.name === "pictures") return staff ? picturesCommand() : reply("Only Apex staff can send player pictures.");
  if (i.type === MODAL_SUBMIT && cid === "filmpics") return staff ? picturesSubmitted(i) : reply("Only Apex staff can send player pictures.");
  if (cid.startsWith("filmnote:")) {
    if (!staff) return reply("Only Apex staff can add notes.");
    const videoId = cid.slice("filmnote:".length);
    return i.type === MODAL_SUBMIT ? filmNoteSubmitted(i, videoId) : filmNoteButton(videoId);
  }

  if (i.type === MODAL_SUBMIT) return amountSubmitted(i);
  if (i.type !== COMPONENT) return reply("Unsupported action.");

  const [kind, to, orderNumber] = cid.split(":");
  if (!["order", "tuition"].includes(kind) || !to || !orderNumber) return reply("Unknown button.");

  const perms = BigInt(i.member?.permissions ?? "0");
  if (!(perms & STAFF_BITS)) return reply("Only Apex staff can update payments.");

  const db = createAdminClient();
  const who = i.member?.nick || i.member?.user?.global_name || i.member?.user?.username || "Staff";
  const when = new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  // ── Tuition payment buttons ──
  if (kind === "tuition") {
    const ref = orderNumber;
    if (to === "amount") {
      // Ask what actually arrived; the answer comes back as a modal submit (amountSubmitted).
      return Response.json({ type: MODAL, data: {
        custom_id: `tuitionamt:${ref}`,
        title: `Amount received · ${ref}`.slice(0, 45),
        components: [{ type: 1, components: [{ type: 4, custom_id: "amount", label: "How much arrived on Venmo? (dollars)", style: 1, min_length: 1, max_length: 10, placeholder: "500", required: true }] }],
      } });
    }
    if (!["paid", "cancelled"].includes(to)) return reply("Unknown button.");
    const { data: pay } = await db.from("tuition_payments").select("status").eq("reference", ref).maybeSingle();
    if (!pay) return reply(`Tuition payment ${ref} wasn't found.`);
    if (pay.status !== "pending") return reply(`${ref} is already ${pay.status}.`);
    const { error } = await db.from("tuition_payments").update({ status: to, paid_at: to === "paid" ? new Date().toISOString() : null }).eq("reference", ref).eq("status", "pending");
    if (error) return reply("Couldn't update the payment. Try again or use the dashboard.");
    const embed = { ...(i.message?.embeds?.[0] ?? {}) };
    embed.description = `**${to === "paid" ? "Paid ✓" : "Cancelled"}** · ${who}, ${when}`;
    embed.color = to === "cancelled" ? 0x6b7280 : 0x17fc13;
    return Response.json({ type: UPDATE_MESSAGE, data: { embeds: [embed], components: [], allowed_mentions: { parse: [] } } });
  }
  const { data: order } = await db.from("store_orders").select("status,items").eq("order_number", orderNumber).maybeSingle();
  if (!order) return reply(`Order ${orderNumber} wasn't found.`);
  // Starter Bundle orders are paid, then handed out; store orders can also ship.
  const bundle = isBundleOrder(order.items);
  const LABEL = bundle ? BUNDLE_LABEL : ORDER_LABEL;
  if (!((bundle ? BUNDLE_TRANSITIONS : ORDER_TRANSITIONS)[order.status] ?? []).includes(to)) {
    return reply(`Order ${orderNumber} is already ${LABEL[order.status] ?? order.status}.`);
  }

  const { error } = await db.from("store_orders").update({ status: to }).eq("order_number", orderNumber).eq("status", order.status);
  if (error) return reply("Couldn't update the order. Try again or use the dashboard.");

  // Update the receipt in place: status line + who did it, and the next buttons.
  const embed = { ...(i.message?.embeds?.[0] ?? {}) };
  embed.description = `**${LABEL[to] ?? to}** · ${who}, ${when}`;
  embed.color = to === "cancelled" ? 0x6b7280 : 0x17fc13;

  return Response.json({
    type: UPDATE_MESSAGE,
    data: { embeds: [embed], components: bundle ? bundleButtons(orderNumber, to) : orderButtons(orderNumber, to), allowed_mentions: { parse: [] } },
  });
}

/** "Paid Different Amount": records the amount staff typed, marks the payment paid and updates the receipt. */
async function amountSubmitted(i: { data?: { custom_id?: string; components?: { components?: { value?: string }[] }[] }; member?: { permissions?: string; nick?: string; user?: { global_name?: string; username?: string } }; message?: { embeds?: { title?: string; description?: string; color?: number; fields?: { name: string; value: string; inline?: boolean }[] }[] } }) {
  const [kind, ref] = String(i.data?.custom_id ?? "").split(":");
  if (kind !== "tuitionamt" || !ref) return reply("Unknown action.");
  if (!(BigInt(i.member?.permissions ?? "0") & STAFF_BITS)) return reply("Only Apex staff can update payments.");
  const raw = String(i.data?.components?.[0]?.components?.[0]?.value ?? "").replace(/[$,\s]/g, "");
  const cents = Math.round(Number(raw) * 100);
  if (!/^\d+(\.\d{1,2})?$/.test(raw) || !(cents > 0)) return reply(`"${raw || "blank"}" isn't an amount. Type just the dollars, like 500 or 250.50.`);

  const db = createAdminClient();
  const { data: pay } = await db.from("tuition_payments").select("id,status,amount_cents,account_id").eq("reference", ref).maybeSingle();
  if (!pay) return reply(`Tuition payment ${ref} wasn't found.`);
  if (pay.status !== "pending") return reply(`${ref} is already ${pay.status}.`);
  const [{ data: acct }, { data: paid }] = await Promise.all([
    db.from("tuition_accounts").select("total_cents").eq("id", pay.account_id).single(),
    db.from("tuition_payments").select("amount_cents").eq("account_id", pay.account_id).eq("status", "paid"),
  ]);
  const balance = (acct?.total_cents ?? 0) - (paid ?? []).reduce((n, p) => n + p.amount_cents, 0);
  if (cents > balance) return reply(`${usd(cents)} is more than the ${usd(balance)} left on this account. Check the amount, or raise the tuition total on the dashboard first.`);

  const note = cents === pay.amount_cents ? null : `Started on the site as ${usd(pay.amount_cents)}; ${usd(cents)} received on Venmo`;
  const { error } = await db.from("tuition_payments").update({ amount_cents: cents, status: "paid", paid_at: new Date().toISOString(), ...(note ? { note } : {}) }).eq("id", pay.id).eq("status", "pending");
  if (error) return reply("Couldn't update the payment. Try again or use the dashboard.");

  const who = i.member?.nick || i.member?.user?.global_name || i.member?.user?.username || "Staff";
  const when = new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const embed = { ...(i.message?.embeds?.[0] ?? {}) };
  embed.title = `Tuition ${ref} · ${usd(cents)}`;
  embed.description = `**Paid ✓ · ${usd(cents)} received**${note ? ` (started as ${usd(pay.amount_cents)})` : ""} · ${who}, ${when}`;
  embed.color = 0x17fc13;
  embed.fields = [...(embed.fields ?? []).filter((f) => f.name !== "Balance now"), { name: "Balance now", value: usd(balance - cents), inline: true }];
  return Response.json({ type: UPDATE_MESSAGE, data: { embeds: [embed], components: [], allowed_mentions: { parse: [] } } });
}
