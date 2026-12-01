import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { familyIdOf } from "@/lib/family-server";
import { postReceipt } from "@/lib/discord";
import { VENMO } from "@/lib/constants";
import { summarize, tuitionButtons, tuitionReference, usd, type TuitionAccount, type TuitionInstallment, type TuitionPayment } from "@/lib/tuition";

/**
 * A family starts a tuition payment from their dashboard.
 * The amount is computed here (next installment or full balance), never trusted from the browser.
 * Creates a pending payment, posts a receipt to 💵 tuition with Mark Paid buttons, returns the Venmo link.
 */
export async function POST(request: Request) {
  const { data: { user } } = await (await createServerSupabase()).auth.getUser();
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });

  let body: { accountId?: string; option?: "next" | "full" };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const db = createAdminClient();
  const { data: account } = await db.from("tuition_accounts").select("*").eq("id", body.accountId ?? "").maybeSingle<TuitionAccount>();
  if (!account || account.user_id !== (await familyIdOf(db, user.id))) return Response.json({ error: "Tuition account not found." }, { status: 404 });

  const [{ data: inst }, { data: pays }] = await Promise.all([
    db.from("tuition_installments").select("*").eq("account_id", account.id),
    db.from("tuition_payments").select("*").eq("account_id", account.id),
  ]);
  const payments = (pays ?? []) as TuitionPayment[];
  const sum = summarize(account, (inst ?? []) as TuitionInstallment[], payments);
  const amount = body.option === "full" ? sum.balance : sum.nextAmount;
  if (amount <= 0) return Response.json({ error: "Your tuition is paid in full. Thank you!" }, { status: 400 });

  // Reuse an open payment for the same amount so double taps don't create duplicates.
  const open = payments.find((p) => p.status === "pending" && p.amount_cents === amount);
  const reference = open?.reference ?? tuitionReference();
  const note = `${reference} Apex tuition – ${account.player_name}`;
  if (!open) {
    const { error } = await db.from("tuition_payments").insert({ account_id: account.id, reference, amount_cents: amount, status: "pending", method: "venmo" });
    if (error) return Response.json({ error: "Couldn't start the payment. Please try again." }, { status: 500 });
    const label = body.option === "full" ? "Full balance" : sum.next ? sum.next.label : "Balance";
    const { messageId } = await postReceipt(process.env.DISCORD_TUITION_WEBHOOK, {
      title: `Tuition ${reference} · ${usd(amount)}`,
      description: `**Awaiting Venmo payment** to @${VENMO.handle} with note **${reference}**`,
      fields: [
        { name: "Player", value: `${account.player_name}${account.team ? ` · ${account.team}` : ""}`, inline: true },
        { name: "For", value: label, inline: true },
        { name: "Balance before", value: usd(sum.balance), inline: true },
        { name: "Account", value: account.email },
      ],
      footer: "apexacademy.gg/account/tuition",
      components: tuitionButtons(reference, "pending"),
    });
    if (messageId) await db.from("tuition_payments").update({ discord_message_id: messageId }).eq("reference", reference);
  }
  return Response.json({ reference, amountCents: amount, venmo: VENMO.payLink(amount, note) });
}
