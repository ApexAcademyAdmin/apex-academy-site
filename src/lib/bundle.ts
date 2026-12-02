/** Starter Bundle: required once per rostered player (one per tuition account), ordered from the family account. */

export const BUNDLE_ID = "bundle-starter";
const LEGACY_IDS = [BUNDLE_ID, "bundle-starters-2"];
export const BUNDLE_PRICE_CENTS = 42600;
export const BUNDLE_NAME = "Starter Bundle";
export const BUNDLE_CONTENTS = "Apex hat, home jersey, away jersey, game pants, socks, belt, batting helmet, performance tee, training shorts and team jacket";

const APPAREL = ["YM", "YL", "S", "M", "L", "XL", "2XL"];
const HEAD = ["S/M", "L/XL"];
/** The sizes a family picks for one player's bundle. */
export const BUNDLE_SIZES = [
  { key: "hat", label: "Hat", options: HEAD },
  { key: "helmet", label: "Batting Helmet", options: HEAD },
  { key: "jersey", label: "Jerseys", options: APPAREL },
  { key: "pants", label: "Game Pants", options: APPAREL },
  { key: "tee", label: "Performance Tee", options: APPAREL },
  { key: "shorts", label: "Training Shorts", options: APPAREL },
  { key: "jacket", label: "Team Jacket", options: APPAREL },
  { key: "socks", label: "Socks", options: ["M", "L"] },
] as const;
export type BundleSizes = Record<(typeof BUNDLE_SIZES)[number]["key"], string>;

export const sizesLine = (s: Partial<BundleSizes>) => BUNDLE_SIZES.map((g) => `${g.label} ${s[g.key] ?? "?"}`).join(" · ");

type OrderItem = { id: string; qty?: number; forAccount?: string | null };
export type BundleOrder = { id: string; order_number: string; status: string; total_cents: number; user_id: string | null; created_at: string; items: OrderItem[] };
export type BundleState = { state: "needed" | "ordered" | "paid"; order: BundleOrder | null };

const PAID = ["paid", "processing", "fulfilled", "shipped", "delivered"];
const DEAD = ["cancelled", "refunded"];

/**
 * Each tuition account (player) needs one bundle. Orders made for a specific player count for that player;
 * bundles bought straight from the store fill the family's remaining players in order. Paid beats awaiting payment.
 */
export function bundleStates(accounts: { id: string; user_id: string | null }[], orders: BundleOrder[]): Map<string, BundleState> {
  const out = new Map<string, BundleState>();
  const live = orders.filter((o) => !DEAD.includes(o.status)).sort((a, b) => Number(PAID.includes(b.status)) - Number(PAID.includes(a.status)) || a.created_at.localeCompare(b.created_at));
  const loose: { order: BundleOrder; family: string | null }[] = [];
  for (const o of live) {
    for (const it of o.items ?? []) {
      if (!LEGACY_IDS.includes(it.id)) continue;
      const n = (it.id === "bundle-starters-2" ? 2 : 1) * Math.max(1, it.qty ?? 1);
      if (it.forAccount && accounts.some((a) => a.id === it.forAccount) && !out.has(it.forAccount)) {
        out.set(it.forAccount, { state: PAID.includes(o.status) ? "paid" : "ordered", order: o });
        for (let i = 1; i < n; i++) loose.push({ order: o, family: o.user_id });
      } else for (let i = 0; i < n; i++) loose.push({ order: o, family: o.user_id });
    }
  }
  for (const a of accounts) {
    if (out.has(a.id)) continue;
    const i = loose.findIndex((l) => l.family && l.family === a.user_id);
    if (i >= 0) {
      const { order } = loose.splice(i, 1)[0];
      out.set(a.id, { state: PAID.includes(order.status) ? "paid" : "ordered", order });
    } else out.set(a.id, { state: "needed", order: null });
  }
  return out;
}
