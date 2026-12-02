import { createPublicKey, verify } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { BUNDLE_LABEL, BUNDLE_TRANSITIONS, bundleButtons, isBundleOrder, ORDER_LABEL, ORDER_TRANSITIONS, orderButtons } from "@/lib/order-actions";

/**
 * Discord interactions endpoint (set as the app's "Interactions Endpoint URL").
 * Handles the order buttons on 🧾 store-orders receipts: Mark Paid / Ready / Shipped / Cancel.
 * Every request is verified with the app's Ed25519 public key; unsigned requests are rejected.
 */

const PING = 1, COMPONENT = 3;
const PONG = 1, UPDATE_MESSAGE = 7, EPHEMERAL_REPLY = 4;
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
  if (i.type !== COMPONENT) return reply("Unsupported action.");

  const [kind, to, orderNumber] = String(i.data?.custom_id ?? "").split(":");
  if (!["order", "tuition"].includes(kind) || !to || !orderNumber) return reply("Unknown button.");

  const perms = BigInt(i.member?.permissions ?? "0");
  if (!(perms & STAFF_BITS)) return reply("Only Apex staff can update payments.");

  const db = createAdminClient();
  const who = i.member?.nick || i.member?.user?.global_name || i.member?.user?.username || "Staff";
  const when = new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  // ── Tuition payment buttons ──
  if (kind === "tuition") {
    const ref = orderNumber;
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
