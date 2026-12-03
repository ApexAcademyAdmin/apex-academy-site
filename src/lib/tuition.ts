/** Tuition: shared types and balance math (used by the family page, staff page and server routes). */

/** Accepted players owe a down payment to hold their spot. It counts toward their season tuition. */
export const DOWN_PAYMENT_CENTS = 50000;
export const DOWN_PAYMENT_LABEL = "Down Payment";
export const DOWN_PAYMENT_DAYS = 7;
export const CURRENT_SEASON = "2027";
export type TuitionAccount = { id: string; user_id: string | null; email: string; player_name: string; team: string | null; season: string; total_cents: number; notes: string | null; created_at: string };
export type TuitionInstallment = { id: string; account_id: string; label: string; amount_cents: number; due_date: string | null; sort: number };
export type TuitionPayment = { id: string; account_id: string; reference: string; amount_cents: number; status: "pending" | "paid" | "cancelled"; method: string; note: string | null; created_at: string; paid_at: string | null };

export type InstallmentState = TuitionInstallment & { covered_cents: number; remaining_cents: number; state: "paid" | "partial" | "due" | "overdue" | "upcoming" };

/** Payments are applied to installments in order (oldest due first). */
export function summarize(account: TuitionAccount, installments: TuitionInstallment[], payments: TuitionPayment[], today = new Date().toISOString().slice(0, 10)) {
  const paid = payments.filter((p) => p.status === "paid").reduce((n, p) => n + p.amount_cents, 0);
  const pending = payments.filter((p) => p.status === "pending").reduce((n, p) => n + p.amount_cents, 0);
  const balance = Math.max(0, account.total_cents - paid);
  let pool = paid;
  const sorted = [...installments].sort((a, b) => a.sort - b.sort || (a.due_date ?? "").localeCompare(b.due_date ?? ""));
  const schedule: InstallmentState[] = sorted.map((i) => {
    const covered = Math.min(pool, i.amount_cents);
    pool -= covered;
    const remaining = i.amount_cents - covered;
    let state: InstallmentState["state"] = "upcoming";
    if (remaining === 0) state = "paid";
    else if (covered > 0) state = "partial";
    else if (i.due_date && i.due_date < today) state = "overdue";
    else if (i.due_date && daysBetween(today, i.due_date) <= 14) state = "due";
    if (state === "partial" && i.due_date && i.due_date < today) state = "overdue";
    return { ...i, covered_cents: covered, remaining_cents: remaining, state };
  });
  const next = schedule.find((s) => s.remaining_cents > 0) ?? null;
  // What the "pay" button charges: the next installment's remainder, or the whole balance if there's no schedule.
  const nextAmount = next ? next.remaining_cents : balance;
  return { paid, pending, balance, schedule, next, nextAmount, pct: account.total_cents ? Math.round((paid / account.total_cents) * 100) : 100 };
}

function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

export const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const fmtDate = (d: string | null) => (d ? new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "—");

/** Discord buttons on a tuition payment receipt. "Paid Different Amount" opens a box to type what actually arrived. */
export function tuitionButtons(reference: string, status: string) {
  if (status !== "pending") return [];
  return [{ type: 1, components: [
    { type: 2, style: 3, label: "Mark Paid", custom_id: `tuition:paid:${reference}` },
    { type: 2, style: 1, label: "Paid Different Amount", custom_id: `tuition:amount:${reference}` },
    { type: 2, style: 4, label: "Cancel", custom_id: `tuition:cancelled:${reference}` },
  ] }];
}

export function tuitionReference() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `TUI-${s}`;
}
