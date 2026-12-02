import { familyIdOf } from "@/lib/family-server";
import { postReceipt } from "@/lib/discord";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice, orderNumber, TAX_RATE } from "@/lib/store-data";
import { VENMO } from "@/lib/constants";
import { orderButtons } from "@/lib/order-actions";
import { BUNDLE_ID, BUNDLE_NAME, BUNDLE_PRICE_CENTS, BUNDLE_SIZES, bundleStates, sizesLine, type BundleOrder, type BundleSizes } from "@/lib/bundle";

/** A family orders the required Starter Bundle for one of their rostered players, with that player's sizes. Paid on Venmo. */
export async function POST(request: Request) {
  const { data: { user } } = await (await createServerSupabase()).auth.getUser();
  if (!user) return Response.json({ error: "Please sign in again." }, { status: 401 });

  let body: { accountId?: string; sizes?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const sizes = {} as BundleSizes;
  for (const g of BUNDLE_SIZES) {
    const v = body.sizes?.[g.key];
    if (typeof v !== "string" || !(g.options as readonly string[]).includes(v)) return Response.json({ error: `Choose a size for ${g.label}.` }, { status: 400 });
    sizes[g.key] = v;
  }

  const db = createAdminClient();
  const familyId = await familyIdOf(db, user.id);
  const { data: account } = await db.from("tuition_accounts").select("id,user_id,player_name").eq("id", body.accountId ?? "").maybeSingle();
  if (!account || account.user_id !== familyId) return Response.json({ error: "That player isn't on your account." }, { status: 404 });

  // One bundle per player: don't take a second order while one is placed or paid.
  const [{ data: accounts }, { data: orders }] = await Promise.all([
    db.from("tuition_accounts").select("id,user_id").eq("user_id", familyId),
    db.from("store_orders").select("id,order_number,status,total_cents,user_id,created_at,items").eq("user_id", familyId),
  ]);
  const current = bundleStates(accounts ?? [], (orders ?? []) as BundleOrder[]).get(account.id);
  if (current && current.state !== "needed") return Response.json({ error: `${account.player_name}'s Starter Bundle is already ordered (${current.order?.order_number}).` }, { status: 409 });

  const meta = user.user_metadata ?? {};
  const name = String(meta.full_name || meta.display_name || meta.name || "").trim() || `${account.player_name} Family`;
  const email = user.email ?? "";
  const taxCents = Math.round(BUNDLE_PRICE_CENTS * TAX_RATE);
  const totalCents = BUNDLE_PRICE_CENTS + taxCents;
  const number = orderNumber();
  const label = `${BUNDLE_NAME} · ${account.player_name}`;

  const { error: dbError } = await db.from("store_orders").insert({
    order_number: number,
    status: "pending",
    user_id: familyId,
    payment_method: "venmo",
    email,
    customer_name: name,
    phone: null,
    items: [{ id: BUNDLE_ID, name: label, size: sizesLine(sizes), color: null, qty: 1, unitCents: BUNDLE_PRICE_CENTS, forAccount: account.id, forPlayer: account.player_name, sizes }],
    subtotal_cents: BUNDLE_PRICE_CENTS,
    shipping_cents: 0,
    tax_cents: taxCents,
    total_cents: totalCents,
    shipping_method: "pickup",
    shipping_address: null,
  });
  if (dbError) {
    console.error("bundle order insert", dbError);
    return Response.json({ error: "We couldn't place the order. Please try again, or email admin@apexacademy.gg." }, { status: 500 });
  }

  const { messageId } = await postReceipt(process.env.DISCORD_ORDERS_WEBHOOK, {
    title: `Starter Bundle ${number} · ${formatPrice(totalCents)}`,
    description: `**Awaiting Venmo payment** to @${VENMO.handle} with note **${number}**`,
    fields: [
      { name: "Player", value: account.player_name },
      { name: "Sizes", value: BUNDLE_SIZES.map((g) => `${g.label}: **${sizes[g.key]}**`).join("\n") },
      { name: "Totals", value: `Bundle ${formatPrice(BUNDLE_PRICE_CENTS)}\nTax ${formatPrice(taxCents)}\n**Total ${formatPrice(totalCents)}**`, inline: true },
      { name: "Family", value: [name, email].filter(Boolean).join("\n"), inline: true },
      { name: "Delivery", value: "Handed out by Apex staff" },
    ],
    footer: "apexacademy.gg/account/tuition",
    components: orderButtons(number, "pending"),
  });
  if (messageId) await db.from("store_orders").update({ discord_message_id: messageId }).eq("order_number", number);

  return Response.json({ orderNumber: number, totalCents, venmo: VENMO.payLink(totalCents, `${number} ${label}`) });
}
