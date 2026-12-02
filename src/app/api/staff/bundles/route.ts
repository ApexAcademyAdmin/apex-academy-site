import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { editReceipt } from "@/lib/discord";
import { BUNDLE_LABEL, BUNDLE_TRANSITIONS, bundleButtons, isBundleOrder } from "@/lib/order-actions";
import { bundleWebhook, createBundleOrder, currentBundle, parseSizes } from "@/lib/bundle-server";

/**
 * Staff: Starter Bundle actions from the dashboard.
 * - { action: "status", orderId, status }: mark paid / cancelled / handed out (the Discord receipt updates to match)
 * - { action: "record", accountId, sizes, method, paid }: enter a bundle for a player (sizes taken in person, cash or check)
 */
export async function POST(request: Request) {
  const sb = await createServerSupabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ error: "Sign in required." }, { status: 401 });
  const { data: staff } = await sb.from("admin_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!staff) return Response.json({ error: "Staff only." }, { status: 403 });
  const who = String(user.user_metadata?.display_name || user.user_metadata?.full_name || "Staff");

  let body: { action?: string; orderId?: string; status?: string; accountId?: string; sizes?: Record<string, unknown>; method?: string; paid?: boolean };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const db = createAdminClient();

  if (body.action === "status") {
    const { data: order } = await db.from("store_orders").select("id,order_number,status,items,discord_message_id").eq("id", body.orderId ?? "").maybeSingle();
    if (!order || !isBundleOrder(order.items)) return Response.json({ error: "Bundle order not found." }, { status: 404 });
    const to = body.status ?? "";
    if (!(BUNDLE_TRANSITIONS[order.status] ?? []).includes(to)) return Response.json({ error: `Already ${BUNDLE_LABEL[order.status] ?? order.status}.` }, { status: 409 });
    const { error } = await db.from("store_orders").update({ status: to }).eq("id", order.id).eq("status", order.status);
    if (error) return Response.json({ error: "Couldn't update the order." }, { status: 500 });
    const when = new Date().toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    await editReceipt(bundleWebhook(), order.discord_message_id as string | null, {
      description: `**${BUNDLE_LABEL[to] ?? to}** · ${who} on the dashboard, ${when}`,
      color: to === "cancelled" ? 0x6b7280 : undefined,
      components: bundleButtons(order.order_number, to),
    });
    return Response.json({ ok: true });
  }

  if (body.action === "record") {
    const parsed = parseSizes(body.sizes);
    if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });
    const method = body.method === "cash" || body.method === "check" ? body.method : "venmo";
    const { data: account } = await db.from("tuition_accounts").select("id,user_id,player_name,email").eq("id", body.accountId ?? "").maybeSingle();
    if (!account?.user_id) return Response.json({ error: "That player has no family account yet." }, { status: 404 });
    const current = await currentBundle(db, account as { id: string; user_id: string; player_name: string });
    if (current && current.state !== "needed") return Response.json({ error: `${account.player_name} already has a bundle (${current.order?.order_number}).` }, { status: 409 });
    const out = await createBundleOrder(db, {
      account: account as { id: string; user_id: string; player_name: string },
      sizes: parsed.sizes, name: `${account.player_name} Family`, email: account.email as string,
      method, paid: !!body.paid, recordedBy: who,
    });
    if ("error" in out) return Response.json({ error: out.error }, { status: 500 });
    return Response.json(out);
  }

  return Response.json({ error: "Unknown action." }, { status: 400 });
}
