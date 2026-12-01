"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { fmtDate, summarize, tuitionReference, usd, type TuitionAccount, type TuitionInstallment, type TuitionPayment } from "@/lib/tuition";
import { DashCard, DashEmpty, DashHeader, StatusPill } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { FamilyLogins } from "@/components/dashboard/FamilyLogins";
import { cn } from "@/components/ui/cn";
import { useFamilyEmails } from "@/lib/use-family-emails";

type Row = { account: TuitionAccount; installments: TuitionInstallment[]; payments: TuitionPayment[]; sum: ReturnType<typeof summarize> };

function StaffTuition() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "owing" | "pending" | "overdue" | "paid">("owing");
  const [q, setQ] = useState("");
  const emailsOf = useFamilyEmails();

  const load = useCallback(async () => {
    const sb = createClient();
    const [{ data: a }, { data: i }, { data: p }] = await Promise.all([
      sb.from("tuition_accounts").select("*").order("player_name"),
      sb.from("tuition_installments").select("*"),
      sb.from("tuition_payments").select("*"),
    ]);
    const { data: n } = await sb.from("staff_notes").select("entity_id,notes").eq("entity", "tuition");
    const noteMap = Object.fromEntries((n ?? []).map((x) => [x.entity_id, x.notes]));
    setRows(((a ?? []) as TuitionAccount[]).map((account) => {
      const installments = ((i ?? []) as TuitionInstallment[]).filter((x) => x.account_id === account.id);
      const payments = ((p ?? []) as TuitionPayment[]).filter((x) => x.account_id === account.id);
      return { account: { ...account, notes: noteMap[account.id] ?? null }, installments, payments, sum: summarize(account, installments, payments) };
    }));
  }, []);
  useEffect(() => {
    (async () => {
      await load();
    })();
  }, [load]);

  async function setStatus(id: string, status: "paid" | "cancelled") {
    await createClient().from("tuition_payments").update({ status, paid_at: status === "paid" ? new Date().toISOString() : null }).eq("id", id);
    load();
  }
  async function setTotal(accountId: string, dollars: string) {
    const cents = Math.round(parseFloat(dollars.replace(/[$,]/g, "")) * 100);
    if (!(cents >= 0)) return;
    await createClient().from("tuition_accounts").update({ total_cents: cents }).eq("id", accountId);
    load();
  }
  async function addInstallment(accountId: string, label: string, dollars: string, due: string, sort: number) {
    const cents = Math.round(parseFloat(dollars.replace(/[$,]/g, "")) * 100);
    if (!cents || cents <= 0) return;
    await createClient().from("tuition_installments").insert({ account_id: accountId, label: label || `Payment ${sort + 1}`, amount_cents: cents, due_date: due || null, sort });
    load();
  }
  async function removeInstallment(id: string) {
    await createClient().from("tuition_installments").delete().eq("id", id);
    load();
  }
  async function record(accountId: string, dollars: string, method: string) {
    const cents = Math.round(parseFloat(dollars) * 100);
    if (!cents || cents <= 0) return;
    await createClient().from("tuition_payments").insert({ account_id: accountId, reference: tuitionReference(), amount_cents: cents, status: "paid", method, paid_at: new Date().toISOString() });
    load();
  }

  const all = rows ?? [];
  const totals = all.reduce((t, r) => ({ billed: t.billed + r.account.total_cents, paid: t.paid + r.sum.paid, pending: t.pending + r.sum.pending }), { billed: 0, paid: 0, pending: 0 });
  const views = {
    owing: (r: Row) => r.sum.balance > 0,
    pending: (r: Row) => r.sum.pending > 0,
    overdue: (r: Row) => r.sum.schedule.some((s) => s.state === "overdue"),
    paid: (r: Row) => r.sum.balance === 0,
    all: () => true,
  };
  const shown = all.filter(views[filter]).filter((r) => `${r.account.player_name} ${emailsOf(r.account.user_id, r.account.email).join(" ")}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <DashHeader eyebrow="Staff" title="Tuition" accent="Accounts" intro="Every family's balance. Confirm Venmo payments here or with the buttons in the 💵 tuition Discord channel, and record cash or check payments." />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Billed", totals.billed], ["Collected", totals.paid], ["Awaiting confirmation", totals.pending], ["Outstanding", totals.billed - totals.paid]].map(([k, v]) => (
          <div key={k as string} className="rounded-apex border border-line bg-surface p-4">
            <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{k}</p>
            <p className={cn("mt-1 font-perf text-h3 font-bold", k === "Collected" ? "text-apex" : k === "Awaiting confirmation" ? "text-amber-300" : "text-fg")}>{usd(v as number)}</p>
          </div>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(["owing", "pending", "overdue", "paid", "all"] as const).map((v) => (
          <button key={v} type="button" onClick={() => setFilter(v)} aria-pressed={filter === v} className={cn("group relative isolate inline-flex min-h-10 cursor-pointer items-center gap-2 px-4 font-display text-micro font-bold uppercase", filter === v ? "text-ink" : "text-fg-muted hover:text-fg")}>
            <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex border", filter === v ? "border-apex bg-apex" : "border-line-strong bg-raised")} />
            {{ owing: "Owing", pending: "To Confirm", overdue: "Overdue", paid: "Paid In Full", all: "All" }[v]} <span className="font-perf">{all.filter(views[v]).length}</span>
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search player or email" aria-label="Search" className="ml-auto min-h-10 w-full rounded-apex border border-line-strong bg-ink px-3 text-body-sm text-fg focus:border-apex focus:outline-none sm:w-64" />
      </div>

      {rows === null ? <div className="h-48 animate-pulse rounded-apex bg-surface" /> : all.length === 0 ? (
        <DashCard><DashEmpty title="No Tuition Accounts Yet">Send the tuition list and accounts will be imported here.</DashEmpty></DashCard>
      ) : (
        <DashCard pad={false}>
          <ul className="list-none divide-y divide-line">
            {shown.map((r) => {
              const open = openId === r.account.id;
              const overdue = r.sum.schedule.some((s) => s.state === "overdue");
              return (
                <li key={r.account.id}>
                  <button type="button" onClick={() => setOpenId(open ? null : r.account.id)} aria-expanded={open} className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-4 border-none bg-transparent px-5 py-4 text-left hover:bg-white/[0.02] md:grid-cols-[1fr_8rem_8rem_auto]">
                    <span className="min-w-0">
                      <span className="block truncate font-display text-body-sm font-bold uppercase text-fg">{r.account.player_name}</span>
                      {(r.account.team || !r.account.user_id) && <span className="block truncate text-body-sm text-fg-subtle">{[r.account.team, r.account.user_id ? null : "no site account"].filter(Boolean).join(" · ")}</span>}
                      {emailsOf(r.account.user_id, r.account.email).map((e) => <span key={e} className="block truncate text-body-sm text-fg-subtle">{e}</span>)}
                    </span>
                    <span className="hidden text-right text-body-sm text-fg-muted md:block">{usd(r.sum.paid)} / {usd(r.account.total_cents)}</span>
                    <span className={cn("hidden text-right font-display text-body-sm font-bold md:block", r.sum.balance ? "text-fg" : "text-apex")}>{r.sum.balance ? usd(r.sum.balance) : "Paid"}</span>
                    <span className="flex gap-1.5">
                      {r.sum.pending > 0 && <StatusPill tone="amber">To confirm</StatusPill>}
                      {overdue && <StatusPill tone="red">Overdue</StatusPill>}
                    </span>
                  </button>
                  {open && <Detail r={r} onStatus={setStatus} onRecord={record} onTotal={setTotal} onAddInst={addInstallment} onRemoveInst={removeInstallment} />}
                </li>
              );
            })}
          </ul>
        </DashCard>
      )}
    </>
  );
}

function Detail({ r, onStatus, onRecord, onTotal, onAddInst, onRemoveInst }: {
  r: Row;
  onStatus: (id: string, s: "paid" | "cancelled") => void;
  onRecord: (id: string, d: string, m: string) => void;
  onTotal: (id: string, d: string) => void;
  onAddInst: (id: string, label: string, d: string, due: string, sort: number) => void;
  onRemoveInst: (id: string) => void;
}) {
  const [amt, setAmt] = useState("");
  const [method, setMethod] = useState("cash");
  const [total, setTotal] = useState(String(r.account.total_cents / 100));
  const [iLabel, setILabel] = useState("");
  const [iAmt, setIAmt] = useState("");
  const [iDue, setIDue] = useState("");
  const scheduled = r.installments.reduce((n, i) => n + i.amount_cents, 0);
  const box = "min-h-9 rounded-apex border border-line-strong bg-ink px-2 text-body-sm text-fg";
  return (
    <div className="grid gap-5 border-t border-line bg-ink/40 px-5 py-5 lg:grid-cols-2">
      <div>
        <p className="mb-2 font-display text-micro font-bold uppercase text-fg-subtle">Schedule</p>
        {r.sum.schedule.length ? r.sum.schedule.map((i) => (
          <div key={i.id} className="flex justify-between border-b border-line py-2 text-body-sm">
            <span className="text-fg">{i.label} <span className="text-fg-subtle">· {fmtDate(i.due_date)}</span></span>
            <span className="flex items-center gap-2">
              <span className={cn(i.state === "paid" ? "text-apex" : i.state === "overdue" ? "text-red-300" : "text-fg-muted")}>{usd(i.amount_cents)} · {i.state}</span>
              {i.covered_cents === 0 && <button type="button" onClick={() => onRemoveInst(i.id)} aria-label={`Remove ${i.label}`} className="cursor-pointer border-none bg-transparent px-1 text-fg-subtle hover:text-red-300">×</button>}
            </span>
          </div>
        )) : <p className="text-body-sm text-fg-muted">No schedule.</p>}
        <form onSubmit={(e) => { e.preventDefault(); onTotal(r.account.id, total); }} className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-display text-micro font-bold uppercase text-fg-subtle">Season tuition $</span>
          <input value={total} onChange={(e) => setTotal(e.target.value)} inputMode="decimal" aria-label="Season tuition" className={cn(box, "w-28")} />
          <button type="submit" className="min-h-9 cursor-pointer rounded-apex border border-line-strong px-3 font-display text-micro font-bold uppercase text-fg-muted hover:border-apex hover:text-apex">Save</button>
          {scheduled !== r.account.total_cents && r.installments.length > 0 && <span className="text-body-sm text-amber-300">Schedule adds to {usd(scheduled)}</span>}
        </form>
        <form onSubmit={(e) => { e.preventDefault(); onAddInst(r.account.id, iLabel, iAmt, iDue, r.installments.length); setILabel(""); setIAmt(""); setIDue(""); }} className="mt-2 flex flex-wrap items-center gap-2">
          <span className="font-display text-micro font-bold uppercase text-fg-subtle">Add installment</span>
          <input value={iLabel} onChange={(e) => setILabel(e.target.value)} placeholder={`Payment ${r.installments.length + 1}`} aria-label="Installment name" className={cn(box, "w-32")} />
          <input value={iAmt} onChange={(e) => setIAmt(e.target.value)} inputMode="decimal" placeholder="$ amount" aria-label="Installment amount" className={cn(box, "w-24")} />
          <input type="date" value={iDue} onChange={(e) => setIDue(e.target.value)} aria-label="Due date" className={box} />
          <button type="submit" className="min-h-9 cursor-pointer rounded-apex border border-apex/60 px-3 font-display text-micro font-bold uppercase text-apex hover:bg-apex hover:text-ink">Add</button>
        </form>
        {r.account.notes && <p className="mt-3 text-body-sm text-fg-muted"><span className="font-display text-micro font-bold uppercase text-fg-subtle">Notes</span> {r.account.notes}</p>}
        <div className="mt-4"><FamilyLogins userId={r.account.user_id} name={r.account.player_name} /></div>
      </div>
      <div>
        <p className="mb-2 font-display text-micro font-bold uppercase text-fg-subtle">Payments</p>
        {r.payments.length ? [...r.payments].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-3 border-b border-line py-2 text-body-sm">
            <span className="text-fg">{usd(p.amount_cents)} <span className="text-fg-subtle">· {p.method === "venmo" ? p.reference : p.method} · {fmtDate(p.paid_at ?? p.created_at)}</span></span>
            {p.status === "pending" ? (
              <span className="flex gap-2">
                <button type="button" onClick={() => onStatus(p.id, "paid")} className="min-h-8 cursor-pointer rounded-apex border border-apex/60 px-2.5 font-display text-micro font-bold uppercase text-apex hover:bg-apex hover:text-ink">Mark Paid</button>
                <button type="button" onClick={() => onStatus(p.id, "cancelled")} className="min-h-8 cursor-pointer rounded-apex border border-line-strong px-2.5 font-display text-micro font-bold uppercase text-fg-muted hover:text-red-300">Cancel</button>
              </span>
            ) : <StatusPill tone={p.status === "paid" ? "green" : "neutral"}>{p.status}</StatusPill>}
          </div>
        )) : <p className="text-body-sm text-fg-muted">No payments yet.</p>}
        <form onSubmit={(e) => { e.preventDefault(); onRecord(r.account.id, amt, method); setAmt(""); }} className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-display text-micro font-bold uppercase text-fg-subtle">Record payment</span>
          <input value={amt} onChange={(e) => setAmt(e.target.value)} inputMode="decimal" placeholder="$ amount" aria-label="Amount" className="min-h-9 w-28 rounded-apex border border-line-strong bg-ink px-2 text-body-sm text-fg" />
          <select value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Method" className="min-h-9 rounded-apex border border-line-strong bg-ink px-2 text-body-sm text-fg">
            <option value="cash">Cash</option><option value="check">Check</option><option value="venmo">Venmo</option><option value="other">Other</option>
          </select>
          <button type="submit" className="min-h-9 cursor-pointer rounded-apex border border-apex/60 px-3 font-display text-micro font-bold uppercase text-apex hover:bg-apex hover:text-ink">Add</button>
        </form>
      </div>
    </div>
  );
}

export default function Page() {
  return <StaffOnly><StaffTuition /></StaffOnly>;
}
