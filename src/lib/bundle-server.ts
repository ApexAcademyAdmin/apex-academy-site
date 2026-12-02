import type { createAdminClient } from "@/lib/supabase/admin";
import { postReceipt } from "@/lib/discord";
import { formatPrice, orderNumber, TAX_RATE } from "@/lib/store-data";
import { VENMO } from "@/lib/constants";
import { bundleButtons } from "@/lib/order-actions";
import { BUNDLE_ID, BUNDLE_NAME, BUNDLE_PRICE_CENTS, BUNDLE_SIZES, bundleStates, sizesLine, type BundleOrder, type BundleSizes } from "@/lib/bundle";

type DB = ReturnType<typeof createAdminClient>;
type Account = { id: string; user_id: string; player_name: string };

/** Starter Bundle receipts go to the tuition channel, next to tuition payments (falls back to store orders). */
export const bundleWebhook = () => process.env.DISCORD_TUITION_WEBHOOK || process.env.DISCORD_ORDERS_WEBHOOK;

/** Valid sizes for every item, or the first missing one. */
export function parseSizes(raw: Record<string, unknown> | undefined): { sizes: BundleSizes } | { error: string } {
  const sizes = {} as BundleSizes;
  for (const g of BUNDLE_SIZES) {
    const v = raw?.[g.key];
    if (typeof v !== "string" || !(g.options as readonly string[]).includes(v)) return { error: `Choose a size for ${g.label}.` };
    sizes[g.key] = v;
  }
  return { sizes };
}

/** The player's current bundle state (one bundle per player). */
export async function currentBundle(db: DB, account: Account) {
  const [{ data: accounts }, { data: orders }] = await Promise.all([
    db.from("tuition_accounts").select("id,user_id").eq("user_id", account.user_id),
    db.from("store_orders").select("id,order_number,status,total_cents,user_id,created_at,items").eq("user_id", account.user_id),
  ]);
  return bundleStates(accounts ?? [], (orders ?? []) as BundleOrder[]).get(account.id);
}

/**
 * Saves a Starter Bundle order for one player and posts its receipt (with Mark Paid / Cancel, or Mark Handed Out once paid).
 * `recordedBy` is set when staff enter the order themselves, e.g. sizes taken in person and paid by cash or check.
 */
export async function createBundleOrder(db: DB, opt: { account: Account; sizes: BundleSizes; name: string; email: string; method?: "venmo" | "cash" | "check"; paid?: boolean; recordedBy?: string }) {
  const { account, sizes } = opt;
  const taxCents = Math.round(BUNDLE_PRICE_CENTS * TAX_RATE);
  const totalCents = BUNDLE_PRICE_CENTS + taxCents;
  const number = orderNumber();
  const label = `${BUNDLE_NAME} · ${account.player_name}`;
  const status = opt.paid ? "paid" : "pending";
  const method = opt.method ?? "venmo";

  const { error } = await db.from("store_orders").insert({
    order_number: number,
    status,
    user_id: account.user_id,
    payment_method: method,
    email: opt.email,
    customer_name: opt.name,
    phone: null,
    items: [{ id: BUNDLE_ID, name: label, size: sizesLine(sizes), color: null, qty: 1, unitCents: BUNDLE_PRICE_CENTS, forAccount: account.id, forPlayer: account.player_name, sizes }],
    subtotal_cents: BUNDLE_PRICE_CENTS,
    shipping_cents: 0,
    tax_cents: taxCents,
    total_cents: totalCents,
    shipping_method: "pickup",
    shipping_address: null,
  });
  if (error) {
    console.error("bundle order insert", error);
    return { error: "We couldn't place the order. Please try again, or email admin@apexacademy.gg." } as const;
  }

  const methodLabel = { venmo: "Venmo", cash: "cash", check: "check" }[method];
  const { messageId } = await postReceipt(bundleWebhook(), {
    title: `Starter Bundle ${number} · ${account.player_name} · ${formatPrice(totalCents)}`,
    description: opt.paid
      ? `**Paid ✓ · to hand out** · ${methodLabel}, recorded by ${opt.recordedBy ?? "staff"}`
      : `**Awaiting Venmo payment** to @${VENMO.handle} with note **${number}**${opt.recordedBy ? ` · entered by ${opt.recordedBy}` : ""}`,
    fields: [
      { name: "Player", value: account.player_name, inline: true },
      { name: "Total", value: `${formatPrice(totalCents)} (${formatPrice(BUNDLE_PRICE_CENTS)} + ${formatPrice(taxCents)} tax)`, inline: true },
      { name: "Sizes", value: BUNDLE_SIZES.map((g) => `${g.label}: **${sizes[g.key]}**`).join("\n") },
      { name: "Family", value: [opt.name, opt.email].filter(Boolean).join("\n") },
    ],
    footer: "Starter Bundle · apexacademy.gg/account/staff/bundles",
    components: bundleButtons(number, status),
  });
  if (messageId) await db.from("store_orders").update({ discord_message_id: messageId }).eq("order_number", number);
  return { orderNumber: number, totalCents, venmo: VENMO.payLink(totalCents, `${number} ${label}`) } as const;
}
