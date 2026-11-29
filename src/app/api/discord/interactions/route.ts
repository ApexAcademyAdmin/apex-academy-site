import { createPublicKey, verify } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { ORDER_LABEL, ORDER_TRANSITIONS, orderButtons } from "@/lib/order-actions";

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
  if (kind !== "order" || !to || !orderNumber) return reply("Unknown button.");

  const perms = BigInt(i.member?.permissions ?? "0");
  if (!(perms & STAFF_BITS)) return reply("Only Apex staff can update orders.");

  const db = createAdminClient();
  const { data: order } = await db.from("store_orders").select("status").eq("order_number", orderNumber).maybeSingle();
  if (!order) return reply(`Order ${orderNumber} wasn't found.`);
  if (!(ORDER_TRANSITIONS[order.status] ?? []).includes(to)) {
    return reply(`Order ${orderNumber} is already ${ORDER_LABEL[order.status] ?? order.status}.`);
  }

  const { error } = await db.from("store_orders").update({ status: to }).eq("order_number", orderNumber);
  if (error) return reply("Couldn't update the order. Try again or use the dashboard.");

  // Update the receipt in place: status line + who did it, and the next buttons.
  const who = i.member?.nick || i.member?.user?.global_name || i.member?.user?.username || "Staff";
  const when = new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const embed = { ...(i.message?.embeds?.[0] ?? {}) };
  embed.description = `**${ORDER_LABEL[to] ?? to}** · ${who}, ${when}`;
  embed.color = to === "cancelled" ? 0x6b7280 : 0x17fc13;

  return Response.json({
    type: UPDATE_MESSAGE,
    data: { embeds: [embed], components: orderButtons(orderNumber, to), allowed_mentions: { parse: [] } },
  });
}
