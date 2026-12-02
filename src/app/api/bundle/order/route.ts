import { familyIdOf } from "@/lib/family-server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createBundleOrder, currentBundle, parseSizes } from "@/lib/bundle-server";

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
  const parsed = parseSizes(body.sizes);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });

  const db = createAdminClient();
  const familyId = await familyIdOf(db, user.id);
  const { data: account } = await db.from("tuition_accounts").select("id,user_id,player_name").eq("id", body.accountId ?? "").maybeSingle();
  if (!account || account.user_id !== familyId) return Response.json({ error: "That player isn't on your account." }, { status: 404 });

  // One bundle per player: don't take a second order while one is placed or paid.
  const current = await currentBundle(db, account);
  if (current && current.state !== "needed") return Response.json({ error: `${account.player_name}'s Starter Bundle is already ordered (${current.order?.order_number}).` }, { status: 409 });

  const meta = user.user_metadata ?? {};
  const name = String(meta.full_name || meta.display_name || meta.name || "").trim() || `${account.player_name} Family`;
  const out = await createBundleOrder(db, { account, sizes: parsed.sizes, name, email: user.email ?? "" });
  if ("error" in out) return Response.json({ error: out.error }, { status: 500 });
  return Response.json(out);
}
