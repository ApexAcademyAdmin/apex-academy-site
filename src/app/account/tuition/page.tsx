"use client";

import { getFamilyId } from "@/lib/family";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { VENMO } from "@/lib/constants";
import { fmtDate, summarize, usd, type TuitionAccount, type TuitionInstallment, type TuitionPayment } from "@/lib/tuition";
import { Button } from "@/components/ui";
import { DashCard, DashEmpty, DashHeader, StatusPill } from "@/components/dashboard/ui";
import { cn } from "@/components/ui/cn";
import { StarterBundle } from "@/components/dashboard/StarterBundle";

type Bundle = { account: TuitionAccount; installments: TuitionInstallment[]; payments: TuitionPayment[] };

const STATE: Record<string, { label: string; tone: "green" | "amber" | "red" | "neutral" }> = {
  paid: { label: "Paid", tone: "green" },
  partial: { label: "Partly paid", tone: "amber" },
  due: { label: "Due soon", tone: "amber" },
  overdue: { label: "Overdue", tone: "red" },
  upcoming: { label: "Upcoming", tone: "neutral" },
};

function TuitionCard({ b, onPaid }: { b: Bundle; onPaid: () => void }) {
  const s = summarize(b.account, b.installments, b.payments);
  const [busy, setBusy] = useState<"next" | "full" | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function pay(option: "next" | "full") {
    setBusy(option);
    setErr(null);
    const res = await fetch("/api/tuition/pay", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: b.account.id, option }) });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return setErr(json.error || "Couldn't start the payment.");
    onPaid();
    window.location.href = json.venmo;
  }

  const history = [...b.payments].filter((p) => p.status !== "cancelled").sort((a, c) => c.created_at.localeCompare(a.created_at));

  return (
    <div className="space-y-4">
      {/* Balance */}
      <section className="relative overflow-hidden rounded-apex border border-line-strong/70 bg-[linear-gradient(135deg,var(--color-raised),var(--color-surface)_60%)] shadow-panel">
        <span aria-hidden className="slant absolute -top-px left-6 h-[3px] w-20 bg-apex shadow-glow-sm" />
        <div className="grid gap-6 p-5 md:grid-cols-[1fr_auto] md:items-end md:p-7">
          <div>
            <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{b.account.season} Season Tuition</p>
            <h2 className="mt-1 text-h3 font-extrabold uppercase">{b.account.player_name}{b.account.team && <span className="ml-2 font-display text-body-sm font-bold text-fg-subtle">· {b.account.team}</span>}</h2>
            <p className="mt-4 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Balance Due</p>
            <p className={cn("font-perf text-display font-bold leading-none", s.balance ? "text-fg" : "text-apex")}>{s.balance ? usd(s.balance) : "Paid In Full"}</p>
          </div>
          {s.balance > 0 && (
            <div className="flex flex-col gap-2 md:items-end">
              <Button onClick={() => pay("next")} disabled={!!busy} loading={busy === "next"} size="lg">
                Pay {usd(s.nextAmount)} on Venmo
              </Button>
              {s.next && s.nextAmount < s.balance && (
                <button type="button" onClick={() => pay("full")} disabled={!!busy} className="cursor-pointer border-none bg-transparent font-display text-micro font-bold uppercase text-fg-subtle hover:text-apex">
                  {busy === "full" ? "Opening Venmo…" : `Or pay full balance (${usd(s.balance)})`}
                </button>
              )}
            </div>
          )}
        </div>
        {/* Progress */}
        <div className="border-t border-line px-5 py-4 md:px-7">
          <div className="flex justify-between font-display text-micro font-bold uppercase text-fg-subtle">
            <span>{usd(s.paid)} paid of {usd(b.account.total_cents)}</span>
            <span className="text-apex">{s.pct}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-apex bg-line">
            <div className="slant h-full origin-left bg-apex" style={{ width: `${s.pct}%` }} />
          </div>
          {s.pending > 0 && <p className="mt-3 text-body-sm text-amber-300">{usd(s.pending)} sent and waiting for staff to confirm.</p>}
          {err && <p role="alert" className="mt-3 text-body-sm text-red-300">{err}</p>}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Schedule */}
        <DashCard title="Payment Schedule" pad={false}>
          {s.schedule.length ? (
            <ul className="list-none divide-y divide-line">
              {s.schedule.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <span>
                    <span className="block font-display text-body-sm font-bold uppercase text-fg">{i.label}</span>
                    <span className="block text-body-sm text-fg-subtle">Due {fmtDate(i.due_date)}{i.state === "partial" ? ` · ${usd(i.remaining_cents)} left` : ""}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-display text-body-sm font-bold text-fg">{usd(i.amount_cents)}</span>
                    <StatusPill tone={STATE[i.state].tone}>{STATE[i.state].label}</StatusPill>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-body-sm text-fg-muted">No installment schedule. Pay the balance any time.</p>
          )}
        </DashCard>

        {/* History */}
        <DashCard title="Payment History" pad={false}>
          {history.length ? (
            <ul className="list-none divide-y divide-line">
              {history.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <span>
                    <span className="block font-display text-body-sm font-bold uppercase text-fg">{usd(p.amount_cents)}</span>
                    <span className="block text-body-sm text-fg-subtle">{fmtDate(p.paid_at ?? p.created_at)} · {p.method === "venmo" ? p.reference : p.method}</span>
                  </span>
                  {p.status === "paid" ? <StatusPill tone="green">Paid</StatusPill> : (
                    <span className="flex items-center gap-2">
                      <StatusPill tone="amber">Awaiting confirmation</StatusPill>
                      <a href={VENMO.payLink(p.amount_cents, `${p.reference} Apex tuition – ${b.account.player_name}`)} className="font-display text-micro font-bold uppercase text-apex no-underline hover:underline">Venmo</a>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-body-sm text-fg-muted">No payments yet.</p>
          )}
        </DashCard>
      </div>
    </div>
  );
}

/** Families with more than one player: what's owed overall, and a jump to each player. */
function FamilySummary({ bundles }: { bundles: Bundle[] }) {
  const rows = bundles.map((b) => ({ b, sum: summarize(b.account, b.installments, b.payments) }));
  const balance = rows.reduce((n, r) => n + r.sum.balance, 0);
  const total = rows.reduce((n, r) => n + r.b.account.total_cents, 0);
  const paid = rows.reduce((n, r) => n + r.sum.paid, 0);
  return (
    <section className="mb-10 overflow-hidden rounded-apex border border-line bg-surface">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 py-5 md:px-7">
        <div>
          <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Family Balance · {bundles.length} Players</p>
          <p className={cn("mt-1 font-perf text-h1 font-bold leading-none", balance ? "text-fg" : "text-apex")}>{balance ? usd(balance) : "Paid In Full"}</p>
        </div>
        <p className="text-body-sm text-fg-muted">{usd(paid)} paid of {usd(total)}</p>
      </div>
      <ul className="list-none divide-y divide-line">
        {rows.map(({ b, sum }) => (
          <li key={b.account.id}>
            <a href={`#t-${b.account.id}`} className="group flex items-center gap-4 px-5 py-3.5 no-underline transition-colors hover:bg-white/[0.03] md:px-7">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-body-sm font-bold uppercase text-fg group-hover:text-apex">{b.account.player_name}</span>
                <span className="block truncate text-body-sm text-fg-subtle">
                  {sum.balance === 0 ? "Paid in full" : sum.next ? `Next: ${sum.next.label} · ${usd(sum.nextAmount)}${sum.next.due_date ? ` due ${fmtDate(sum.next.due_date)}` : ""}` : `${usd(sum.balance)} remaining`}
                </span>
              </span>
              <span className={cn("font-display text-body-sm font-bold", sum.balance ? "text-fg" : "text-apex")}>{sum.balance ? usd(sum.balance) : "Paid"}</span>
              {sum.schedule.some((x) => x.state === "overdue") && <StatusPill tone="red">Overdue</StatusPill>}
              {sum.pending > 0 && <StatusPill tone="amber">Confirming</StatusPill>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function TuitionPage() {
  const [bundles, setBundles] = useState<Bundle[] | null>(null);

  const load = useCallback(async () => {
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const { data: accounts } = await sb.from("tuition_accounts").select("*").eq("user_id", await getFamilyId(sb, user.id)).order("player_name");
    const ids = (accounts ?? []).map((a) => a.id);
    const [{ data: inst }, { data: pays }] = ids.length
      ? await Promise.all([
          sb.from("tuition_installments").select("*").in("account_id", ids),
          sb.from("tuition_payments").select("*").in("account_id", ids),
        ])
      : [{ data: [] }, { data: [] }];
    setBundles((accounts ?? []).map((a) => ({
      account: a as TuitionAccount,
      installments: ((inst ?? []) as TuitionInstallment[]).filter((i) => i.account_id === a.id),
      payments: ((pays ?? []) as TuitionPayment[]).filter((p) => p.account_id === a.id),
    })));
  }, []);

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, [load]);

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="My"
        accent="Tuition"
        intro={<>Your balance, schedule and payment history, plus each player&apos;s required Starter Bundle. Payments go to Venmo <span className="font-semibold text-fg">@{VENMO.handle}</span>. Staff confirm each one, usually within a day.</>}
      />
      {bundles === null ? (
        <div className="h-64 animate-pulse rounded-apex bg-surface" />
      ) : bundles.length === 0 ? (
        <DashCard><DashEmpty title="No Tuition On File">If you&apos;re expecting a tuition balance here, contact Apex staff at admin@apexacademy.gg.</DashEmpty></DashCard>
      ) : (
        <>
          {bundles.length > 1 && <FamilySummary bundles={bundles} />}
          <div className="space-y-10">{bundles.map((b) => <div key={b.account.id} id={`t-${b.account.id}`} className="scroll-mt-24"><TuitionCard b={b} onPaid={load} /></div>)}</div>
          <div className="mt-10"><StarterBundle /></div>
        </>
      )}
    </>
  );
}
