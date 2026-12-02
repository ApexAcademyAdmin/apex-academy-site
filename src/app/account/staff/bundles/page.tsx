"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { usd, type TuitionAccount } from "@/lib/tuition";
import { BUNDLE_PRICE_CENTS, BUNDLE_SIZES, bundleStates, sizesLine, type BundleOrder, type BundleSizes } from "@/lib/bundle";
import { TAX_RATE } from "@/lib/store-data";
import { DashCard, DashEmpty, DashHeader, StatusPill } from "@/components/dashboard/ui";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { Label, Select } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { useFamilyEmails } from "@/lib/use-family-emails";

type Stage = "needed" | "pending" | "paid" | "handed";
type Row = { account: TuitionAccount; order: (BundleOrder & { payment_method?: string }) | null; stage: Stage; sizes: string | null };
const TOTAL = BUNDLE_PRICE_CENTS + Math.round(BUNDLE_PRICE_CENTS * TAX_RATE);
const STAGE: Record<Stage, { label: string; tone: "green" | "amber" | "neutral" | "red" }> = {
  needed: { label: "Not ordered", tone: "red" },
  pending: { label: "Awaiting payment", tone: "amber" },
  paid: { label: "Paid · to hand out", tone: "green" },
  handed: { label: "Handed out", tone: "neutral" },
};
const VIEWS = {
  action: { label: "Needs Action", match: (r: Row) => r.stage !== "handed" },
  needed: { label: "Not Ordered", match: (r: Row) => r.stage === "needed" },
  pending: { label: "Awaiting Payment", match: (r: Row) => r.stage === "pending" },
  paid: { label: "To Hand Out", match: (r: Row) => r.stage === "paid" },
  handed: { label: "Handed Out", match: (r: Row) => r.stage === "handed" },
  all: { label: "All", match: () => true },
};
const btn = "min-h-9 cursor-pointer rounded-apex border px-3 font-display text-micro font-bold uppercase transition-colors disabled:opacity-50";

function StaffBundles() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [view, setView] = useState<keyof typeof VIEWS>("action");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [recording, setRecording] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const emailsOf = useFamilyEmails();

  const load = useCallback(async () => {
    const sb = createClient();
    const [{ data: a }, { data: o }] = await Promise.all([
      sb.from("tuition_accounts").select("*").order("player_name"),
      sb.from("store_orders").select("id,order_number,status,total_cents,user_id,created_at,items,payment_method"),
    ]);
    const accounts = ((a ?? []) as TuitionAccount[]).filter((x) => x.user_id);
    const states = bundleStates(accounts, (o ?? []) as BundleOrder[]);
    setRows(accounts.map((account) => {
      const s = states.get(account.id)!;
      const it = (s.order?.items ?? []).find((i) => i.forAccount === account.id) as { sizes?: Partial<BundleSizes> } | undefined;
      const stage: Stage = s.state === "needed" ? "needed" : s.state === "ordered" ? "pending" : s.order?.status === "fulfilled" || s.order?.status === "delivered" ? "handed" : "paid";
      return { account, order: s.order, stage, sizes: it?.sizes ? sizesLine(it.sizes) : null };
    }));
  }, []);
  useEffect(() => {
    (async () => {
      await load();
    })();
  }, [load]);

  async function act(key: string, body: Record<string, unknown>) {
    setBusy(key);
    setErr(null);
    const res = await fetch("/api/staff/bundles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) { setErr(j.error || "Something went wrong."); return false; }
    await load();
    return true;
  }

  const all = rows ?? [];
  const n = (s: Stage) => all.filter((r) => r.stage === s).length;
  const collected = all.filter((r) => r.stage === "paid" || r.stage === "handed").reduce((t, r) => t + (r.order?.total_cents ?? 0), 0);
  const waiting = all.filter((r) => r.stage === "pending").reduce((t, r) => t + (r.order?.total_cents ?? 0), 0);
  const shown = all.filter(VIEWS[view].match).filter((r) => `${r.account.player_name} ${r.order?.order_number ?? ""} ${emailsOf(r.account.user_id, r.account.email).join(" ")}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <DashHeader eyebrow="Staff" title="Starter" accent="Bundles" intro={<>One required per player ({usd(TOTAL)} with tax). Confirm Venmo payments here or with the buttons on each receipt in the 💵 tuition Discord channel, then mark the bundle handed out.</>} />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Paid", `${n("paid") + n("handed")}/${all.length}`, "text-apex"],
          ["Collected", usd(collected), "text-apex"],
          ["Awaiting payment", `${usd(waiting)}`, waiting ? "text-amber-300" : "text-fg"],
          ["To hand out", String(n("paid")), n("paid") ? "text-amber-300" : "text-fg"],
        ].map(([k, v, c]) => (
          <div key={k} className="rounded-apex border border-line bg-surface p-4">
            <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{k}</p>
            <p className={cn("mt-1 font-perf text-h3 font-bold", c)}>{v}</p>
          </div>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((v) => (
          <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={cn("group relative isolate inline-flex min-h-10 cursor-pointer items-center gap-2 px-4 font-display text-micro font-bold uppercase", view === v ? "text-ink" : "text-fg-muted hover:text-fg")}>
            <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex border", view === v ? "border-apex bg-apex" : "border-line-strong bg-raised")} />
            {VIEWS[v].label} <span className="font-perf">{all.filter(VIEWS[v].match).length}</span>
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search player, email or order" aria-label="Search" className="ml-auto min-h-10 w-full rounded-apex border border-line-strong bg-ink px-3 text-body-sm text-fg focus:border-apex focus:outline-none sm:w-64" />
      </div>
      {err && <p role="alert" className="mb-4 text-body-sm text-red-300">{err}</p>}

      {rows === null ? <div className="h-48 animate-pulse rounded-apex bg-surface" /> : all.length === 0 ? (
        <DashCard><DashEmpty title="No Rostered Players">Bundles appear here for every player with a tuition account.</DashEmpty></DashCard>
      ) : shown.length === 0 ? (
        <DashCard><DashEmpty title="Nothing Here">No players in this view.</DashEmpty></DashCard>
      ) : (
        <DashCard pad={false}>
          <ul className="list-none divide-y divide-line">
            {shown.map((r) => {
              const o = r.order;
              const st = STAGE[r.stage];
              return (
                <li key={r.account.id} className="px-5 py-4">
                  <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-body-sm font-bold uppercase text-fg">{r.account.player_name}</span>
                        <StatusPill tone={st.tone}>{st.label}</StatusPill>
                      </div>
                      {emailsOf(r.account.user_id, r.account.email).map((e) => <span key={e} className="block truncate text-body-sm text-fg-subtle">{e}</span>)}
                      {o && <p className="mt-1 text-body-sm text-fg-muted">Order {o.order_number} · {usd(o.total_cents)}{o.payment_method && o.payment_method !== "venmo" ? ` · ${o.payment_method}` : ""} · {new Date(o.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>}
                      {r.sizes && <p className="mt-1 text-body-sm text-fg-muted">{r.sizes}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      {r.stage === "pending" && o && <>
                        <button type="button" disabled={!!busy} onClick={() => act(o.id, { action: "status", orderId: o.id, status: "paid" })} className={cn(btn, "border-apex/60 text-apex hover:bg-apex hover:text-ink")}>{busy === o.id ? "Saving…" : "Mark Paid"}</button>
                        <button type="button" disabled={!!busy} onClick={() => confirm(`Cancel ${r.account.player_name}'s bundle order ${o.order_number}?`) && act(o.id, { action: "status", orderId: o.id, status: "cancelled" })} className={cn(btn, "border-line-strong text-fg-muted hover:border-red-400 hover:text-red-300")}>Cancel</button>
                      </>}
                      {r.stage === "paid" && o && <button type="button" disabled={!!busy} onClick={() => act(o.id, { action: "status", orderId: o.id, status: "fulfilled" })} className={cn(btn, "border-apex/60 text-apex hover:bg-apex hover:text-ink")}>{busy === o.id ? "Saving…" : "Mark Handed Out"}</button>}
                      {r.stage === "needed" && recording !== r.account.id && <button type="button" onClick={() => setRecording(r.account.id)} className={cn(btn, "border-line-strong text-fg-muted hover:border-apex hover:text-apex")}>Record Order</button>}
                    </div>
                  </div>
                  {r.stage === "needed" && recording === r.account.id && (
                    <RecordForm busy={busy === r.account.id} onCancel={() => setRecording(null)} onSave={async (sizes, method, paid) => {
                      if (await act(r.account.id, { action: "record", accountId: r.account.id, sizes, method, paid })) setRecording(null);
                    }} id={r.account.id} />
                  )}
                </li>
              );
            })}
          </ul>
        </DashCard>
      )}
    </>
  );
}

/** Staff enter a bundle for a family: sizes taken in person, already paid by cash or check, or left awaiting Venmo. */
function RecordForm({ id, busy, onSave, onCancel }: { id: string; busy: boolean; onSave: (s: Partial<BundleSizes>, method: string, paid: boolean) => void; onCancel: () => void }) {
  const [sizes, setSizes] = useState<Partial<BundleSizes>>({});
  const [method, setMethod] = useState("cash");
  const ready = BUNDLE_SIZES.every((g) => sizes[g.key]);
  return (
    <div className="mt-4 rounded-apex border border-line bg-ink/40 p-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {BUNDLE_SIZES.map((g) => (
          <div key={g.key}>
            <Label htmlFor={`r-${id}-${g.key}`}>{g.label}</Label>
            <Select id={`r-${id}-${g.key}`} value={sizes[g.key] ?? ""} onChange={(e) => setSizes((s) => ({ ...s, [g.key]: e.target.value }))}>
              <option value="">Size</option>
              {g.options.map((x) => <option key={x} value={x}>{x}</option>)}
            </Select>
          </div>
        ))}
        <div>
          <Label htmlFor={`r-${id}-method`}>Payment</Label>
          <Select id={`r-${id}-method`} value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="cash">Paid · cash</option>
            <option value="check">Paid · check</option>
            <option value="venmo-paid">Paid · Venmo</option>
            <option value="venmo">Not paid yet (Venmo)</option>
          </Select>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" disabled={!ready || busy} onClick={() => onSave(sizes, method.startsWith("venmo") ? "venmo" : method, method !== "venmo")} className={cn(btn, "border-apex bg-apex text-ink hover:bg-apex-bright")}>{busy ? "Saving…" : ready ? `Save Bundle · ${usd(TOTAL)}` : "Choose Every Size"}</button>
        <button type="button" onClick={onCancel} className="cursor-pointer border-none bg-transparent font-display text-micro font-bold uppercase text-fg-subtle hover:text-apex">Cancel</button>
      </div>
    </div>
  );
}

export default function Page() {
  return <StaffOnly><StaffBundles /></StaffOnly>;
}
