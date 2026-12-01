import { familyIdOf } from "@/lib/family-server";
import { postReceipt } from "@/lib/discord";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice, getProduct, getShipping, TAX_RATE } from "@/lib/store-data";
import { VENMO } from "@/lib/constants";
import { orderButtons } from "@/lib/order-actions";

// Store order (paid by Venmo) → receipt in the private 🧾│store-orders staff channel.
// Totals are computed here from the catalog; client prices are never trusted.
type IncomingItem = { id: string; size?: string; color?: string; qty: number };
const s = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function orderNumber() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous characters
  let out = "";
  for (let i = 0; i < 6; i++) out += abc[Math.floor(Math.random() * abc.length)];
  return `APX-${out}`;
}

export async function POST(request: Request) {
  let body: { items?: IncomingItem[]; customer?: Record<string, unknown>; shipping?: { method?: string; address?: Record<string, unknown> } };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  const name = s(body.customer?.name, 80), email = s(body.customer?.email, 120), phone = s(body.customer?.phone, 30);
  if (!items.length) return Response.json({ error: "Your cart is empty." }, { status: 400 });
  if (!name || !/\S+@\S+\.\S+/.test(email)) return Response.json({ error: "Name and a valid email are required." }, { status: 400 });

  const method = s(body.shipping?.method, 20) || "standard";
  const ship = getShipping(method);
  const a = body.shipping?.address ?? {};
  const address = { line1: s(a.line1), line2: s(a.line2), city: s(a.city, 80), state: s(a.state, 4), zip: s(a.zip, 10) };
  if (method !== "pickup" && (!address.line1 || !address.city || !address.state || !/^\d{5}$/.test(address.zip))) {
    return Response.json({ error: "A complete shipping address is required." }, { status: 400 });
  }

  let subtotalCents = 0;
  const lines: string[] = [];
  const lineItems: { id: string; name: string; size: string | null; color: string | null; qty: number; unitCents: number }[] = [];
  for (const it of items) {
    const p = getProduct(it.id);
    if (!p) return Response.json({ error: "A product in your cart is no longer available." }, { status: 400 });
    const qty = Math.max(1, Math.min(99, Math.floor(Number(it.qty) || 1)));
    if (p.sizes && (!it.size || !p.sizes.includes(it.size))) return Response.json({ error: `Please choose a valid size for ${p.name}.` }, { status: 400 });
    subtotalCents += p.priceCents * qty;
    lineItems.push({ id: p.id, name: p.name, size: it.size ? s(it.size, 30) : null, color: it.color ? s(it.color, 30) : null, qty, unitCents: p.priceCents });
    lines.push(`${qty} × ${p.name}${[it.size, it.color && p.colors.length > 1 ? it.color : ""].filter(Boolean).map((x) => ` · ${s(x, 30)}`).join("")} — ${formatPrice(p.priceCents * qty)}`);
  }
  const shippingCents = ship.priceCents;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + shippingCents + taxCents;
  const number = orderNumber();

  // Save the order (linked to the account when signed in) so it appears in the dashboard.
  const { data: { user } } = await (await createServerSupabase()).auth.getUser().catch(() => ({ data: { user: null } }));
  const admin = createAdminClient();
  const familyId = user ? await familyIdOf(admin, user.id) : null;
  const { error: dbError } = await admin.from("store_orders").insert({
    order_number: number,
    status: "pending",
    user_id: familyId,
    payment_method: "venmo",
    email,
    customer_name: name,
    phone: phone || null,
    items: lineItems,
    subtotal_cents: subtotalCents,
    shipping_cents: shippingCents,
    tax_cents: taxCents,
    total_cents: totalCents,
    shipping_method: method,
    shipping_address: method === "pickup" ? null : address,
  });
  if (dbError) console.error("store_orders insert", dbError);

  const { ok, messageId } = await postReceipt(process.env.DISCORD_ORDERS_WEBHOOK, {
    title: `New Order ${number} · ${formatPrice(totalCents)}`,
    description: `**Awaiting Venmo payment** to @${VENMO.handle} with note **${number}**`,
    fields: [
      { name: "Items", value: lines.join("\n") },
      { name: "Totals", value: `Subtotal ${formatPrice(subtotalCents)}\nShipping ${shippingCents ? formatPrice(shippingCents) : "Free"}\nTax ${formatPrice(taxCents)}\n**Total ${formatPrice(totalCents)}**`, inline: true },
      { name: "Customer", value: [name, email, phone].filter(Boolean).join("\n"), inline: true },
      { name: method === "pickup" ? "Delivery" : `Ship to · ${ship.label}`, value: method === "pickup" ? ship.label : [address.line1, address.line2, `${address.city}, ${address.state} ${address.zip}`].filter(Boolean).join("\n") },
    ],
    footer: "apexacademy.gg/shop",
    components: orderButtons(number, "pending"),
  });
  if (messageId && !dbError) await createAdminClient().from("store_orders").update({ discord_message_id: messageId }).eq("order_number", number);

  if (!ok && dbError) return Response.json({ error: "We couldn't place your order. Please try again, or email admin@apexacademy.gg." }, { status: 502 });
  return Response.json({ orderNumber: number, totalCents });
}
