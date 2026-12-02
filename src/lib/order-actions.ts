/** Order status buttons shared by the Discord receipt and the interactions handler. */
export const ORDER_LABEL: Record<string, string> = {
  pending: "Awaiting Venmo payment",
  paid: "Paid ✓",
  fulfilled: "Ready / picked up ✓",
  shipped: "Shipped ✓",
  delivered: "Delivered ✓",
  cancelled: "Cancelled",
};

/** Next actions available from each status. style: 1 primary, 2 secondary, 3 success, 4 danger. */
const NEXT: Record<string, { to: string; label: string; style: number }[]> = {
  pending: [{ to: "paid", label: "Mark Paid", style: 3 }, { to: "cancelled", label: "Cancel", style: 4 }],
  paid: [{ to: "fulfilled", label: "Mark Ready / Picked Up", style: 3 }, { to: "shipped", label: "Mark Shipped", style: 1 }],
  shipped: [{ to: "delivered", label: "Mark Delivered", style: 2 }],
};

/** Discord message components (an action row of buttons) for an order in `status`. */
export function orderButtons(orderNumber: string, status: string) {
  const next = NEXT[status] ?? [];
  if (!next.length) return [];
  return [{ type: 1, components: next.map((n) => ({ type: 2, style: n.style, label: n.label, custom_id: `order:${n.to}:${orderNumber}` })) }];
}

export const ORDER_TRANSITIONS: Record<string, string[]> = Object.fromEntries(Object.entries(NEXT).map(([from, list]) => [from, list.map((n) => n.to)]));

/** Starter Bundle receipts: paid, then handed out by staff (never shipped). */
export const BUNDLE_LABEL: Record<string, string> = { pending: "Awaiting Venmo payment", paid: "Paid ✓ · to hand out", fulfilled: "Paid ✓ · handed out ✓", cancelled: "Cancelled" };
const BUNDLE_NEXT: Record<string, { to: string; label: string; style: number }[]> = {
  pending: [{ to: "paid", label: "Mark Paid", style: 3 }, { to: "cancelled", label: "Cancel", style: 4 }],
  paid: [{ to: "fulfilled", label: "Mark Handed Out", style: 3 }],
};
export const BUNDLE_TRANSITIONS: Record<string, string[]> = Object.fromEntries(Object.entries(BUNDLE_NEXT).map(([from, list]) => [from, list.map((n) => n.to)]));
export function bundleButtons(orderNumber: string, status: string) {
  const next = BUNDLE_NEXT[status] ?? [];
  if (!next.length) return [];
  return [{ type: 1, components: next.map((n) => ({ type: 2, style: n.style, label: n.label, custom_id: `order:${n.to}:${orderNumber}` })) }];
}
export const isBundleOrder = (items: unknown) => Array.isArray(items) && items.some((i) => typeof i?.id === "string" && i.id.startsWith("bundle-starter"));
