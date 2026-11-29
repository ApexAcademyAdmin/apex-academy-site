import { postReceipt } from "@/lib/discord";
import { formatPrice, getProduct, getShipping, TAX_RATE } from "@/lib/store-data";
import { VENMO } from "@/lib/constants";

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
  for (const it of items) {
    const p = getProduct(it.id);
    if (!p) return Response.json({ error: "A product in your cart is no longer available." }, { status: 400 });
    const qty = Math.max(1, Math.min(99, Math.floor(Number(it.qty) || 1)));
    if (p.sizes && (!it.size || !p.sizes.includes(it.size))) return Response.json({ error: `Please choose a valid size for ${p.name}.` }, { status: 400 });
    subtotalCents += p.priceCents * qty;
    lines.push(`${qty} × ${p.name}${[it.size, it.color && p.colors.length > 1 ? it.color : ""].filter(Boolean).map((x) => ` · ${s(x, 30)}`).join("")} — ${formatPrice(p.priceCents * qty)}`);
  }
  const shippingCents = ship.priceCents;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + shippingCents + taxCents;
  const number = orderNumber();

  const ok = await postReceipt(process.env.DISCORD_ORDERS_WEBHOOK, {
    title: `New Order ${number} · ${formatPrice(totalCents)}`,
    description: `**Awaiting Venmo payment** to @${VENMO.handle} with note **${number}**`,
    fields: [
      { name: "Items", value: lines.join("\n") },
      { name: "Totals", value: `Subtotal ${formatPrice(subtotalCents)}\nShipping ${shippingCents ? formatPrice(shippingCents) : "Free"}\nTax ${formatPrice(taxCents)}\n**Total ${formatPrice(totalCents)}**`, inline: true },
      { name: "Customer", value: [name, email, phone].filter(Boolean).join("\n"), inline: true },
      { name: method === "pickup" ? "Delivery" : `Ship to · ${ship.label}`, value: method === "pickup" ? ship.label : [address.line1, address.line2, `${address.city}, ${address.state} ${address.zip}`].filter(Boolean).join("\n") },
    ],
    footer: "apexacademy.gg/shop",
  });

  if (!ok) return Response.json({ error: "We couldn't place your order. Please try again, or email admin@apexacademy.gg." }, { status: 502 });
  return Response.json({ orderNumber: number, totalCents });
}
