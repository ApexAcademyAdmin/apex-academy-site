import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Attach a store order placed while signed out to the signed-in account.
 * Requires BOTH the order number (only the buyer has it) AND a matching email, so nobody can
 * claim someone else's order just by signing up with their address.
 */
export async function POST(request: Request) {
  const { data: { user } } = await (await createServerSupabase()).auth.getUser();
  if (!user?.email) return Response.json({ error: "Please sign in first." }, { status: 401 });

  let orderNumber = "";
  try {
    orderNumber = String((await request.json()).orderNumber ?? "").trim().toUpperCase();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!orderNumber.startsWith("APX-")) orderNumber = `APX-${orderNumber}`;
  if (!/^APX-[A-Z0-9]{6}$/.test(orderNumber)) return Response.json({ error: "Order numbers look like APX-4K2M9Q." }, { status: 400 });

  const db = createAdminClient();
  const { data: order } = await db.from("store_orders").select("id,user_id,email").eq("order_number", orderNumber).maybeSingle();
  // Same message whether the number is wrong or the email doesn't match, so numbers can't be probed.
  const notFound = Response.json({ error: "We couldn't find that order for your email. Check the number, or make sure you're signed in with the email you used at checkout." }, { status: 404 });
  if (!order || order.email.trim().toLowerCase() !== user.email.toLowerCase()) return notFound;
  if (order.user_id === user.id) return Response.json({ ok: true, already: true });
  if (order.user_id) return notFound;

  const { error } = await db.from("store_orders").update({ user_id: user.id }).eq("id", order.id).is("user_id", null);
  if (error) return Response.json({ error: "Couldn't add the order. Please try again." }, { status: 500 });
  return Response.json({ ok: true });
}
