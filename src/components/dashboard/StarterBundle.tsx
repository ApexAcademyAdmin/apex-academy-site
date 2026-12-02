"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getFamilyId } from "@/lib/family";
import { VENMO } from "@/lib/constants";
import { formatPrice, TAX_RATE } from "@/lib/store-data";
import { BUNDLE_CONTENTS, BUNDLE_PRICE_CENTS, BUNDLE_SIZES, bundleStates, sizesLine, type BundleOrder, type BundleSizes, type BundleState } from "@/lib/bundle";
import { Button, Label, Select } from "@/components/ui";
import { StatusPill } from "@/components/dashboard/ui";

type Row = { id: string; player: string; s: BundleState };
const TOTAL = BUNDLE_PRICE_CENTS + Math.round(BUNDLE_PRICE_CENTS * TAX_RATE);

function orderedSizes(o: BundleOrder | null, accountId: string) {
  const it = (o?.items ?? []).find((i) => (i as { forAccount?: string }).forAccount === accountId) as { sizes?: Partial<BundleSizes> } | undefined;
  return it?.sizes ? sizesLine(it.sizes) : null;
}

function PlayerBundle({ r, onDone }: { r: Row; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [sizes, setSizes] = useState<Partial<BundleSizes>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ready = BUNDLE_SIZES.every((g) => sizes[g.key]);
  const o = r.s.order;
  const picked = o ? orderedSizes(o, r.id) : null;

  async function place() {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/bundle/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: r.id, sizes }) });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setErr(j.error || "Couldn't place the order.");
    onDone();
    window.location.href = j.venmo;
  }

  return (
    <li className="px-5 py-4 md:px-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block font-display text-body-sm font-bold uppercase text-fg">{r.player}</span>
          <span className="block text-body-sm text-fg-subtle">
            {r.s.state === "needed" ? `Required · ${formatPrice(TOTAL)} with tax` : r.s.state === "ordered" ? `Order ${o?.order_number} · waiting for your Venmo payment` : `Order ${o?.order_number} · paid`}
          </span>
        </span>
        <span className="flex items-center gap-3">
          {r.s.state === "needed" && !open && <Button size="sm" onClick={() => setOpen(true)}>Choose Sizes</Button>}
          {r.s.state === "needed" && <StatusPill tone="amber">Required</StatusPill>}
          {r.s.state === "ordered" && o && (
            <>
              <a href={VENMO.payLink(o.total_cents, `${o.order_number} Starter Bundle · ${r.player}`)} className="font-display text-micro font-bold uppercase text-apex no-underline hover:underline">Pay {formatPrice(o.total_cents)} on Venmo</a>
              <StatusPill tone="amber">Awaiting payment</StatusPill>
            </>
          )}
          {r.s.state === "paid" && <StatusPill tone="green">Paid</StatusPill>}
        </span>
      </div>
      {picked && <p className="mt-2 text-body-sm text-fg-muted">{picked}</p>}
      {r.s.state === "needed" && open && (
        <div className="mt-4 rounded-apex border border-line bg-ink/40 p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BUNDLE_SIZES.map((g) => (
              <div key={g.key}>
                <Label htmlFor={`b-${r.id}-${g.key}`}>{g.label}</Label>
                <Select id={`b-${r.id}-${g.key}`} value={sizes[g.key] ?? ""} onChange={(e) => setSizes((s) => ({ ...s, [g.key]: e.target.value }))}>
                  <option value="">Size</option>
                  {g.options.map((x) => <option key={x} value={x}>{x}</option>)}
                </Select>
              </div>
            ))}
          </div>
          <p className="mt-3 text-body-sm text-fg-subtle">Youth sizes are YM and YL. Belt is one size. Apex staff hand out the bundle once it&apos;s paid.</p>
          {err && <p role="alert" className="mt-3 text-body-sm text-red-300">{err}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={place} disabled={!ready || busy} loading={busy}>{ready ? `Order & Pay ${formatPrice(TOTAL)} on Venmo` : "Choose Every Size"}</Button>
            <button type="button" onClick={() => setOpen(false)} className="cursor-pointer border-none bg-transparent font-display text-micro font-bold uppercase text-fg-subtle hover:text-apex">Cancel</button>
          </div>
        </div>
      )}
    </li>
  );
}

/** Family: the required Starter Bundle for each rostered player — order with sizes, then pay on Venmo. */
export function StarterBundle() {
  const [rows, setRows] = useState<Row[] | null>(null);

  const load = useCallback(async () => {
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const fid = await getFamilyId(sb, user.id);
    const [{ data: accounts }, { data: orders }] = await Promise.all([
      sb.from("tuition_accounts").select("id,user_id,player_name").eq("user_id", fid).order("player_name"),
      sb.from("store_orders").select("id,order_number,status,total_cents,user_id,created_at,items").eq("user_id", fid),
    ]);
    const states = bundleStates(accounts ?? [], (orders ?? []) as BundleOrder[]);
    setRows((accounts ?? []).map((a) => ({ id: a.id, player: a.player_name, s: states.get(a.id)! })));
  }, []);

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, [load]);

  if (!rows?.length) return null;
  const due = rows.filter((r) => r.s.state !== "paid").length;
  return (
    <section id="starter-bundle" className="scroll-mt-24 overflow-hidden rounded-apex border border-line bg-surface">
      <div className="grid gap-5 border-b border-line px-5 py-5 sm:grid-cols-[96px_1fr] sm:items-center md:px-7">
        <div className="relative hidden aspect-square overflow-hidden rounded-apex bg-ink sm:block">
          <Image src="/shop/bundle-starters.f74cc1.png" alt="" fill sizes="96px" className="object-contain" />
        </div>
        <div>
          <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Required For Every Player</p>
          <h2 className="mt-1 text-h3 font-extrabold uppercase">Starter <span className="accent-text">Bundle</span></h2>
          <p className="mt-2 max-w-[65ch] text-body-sm text-fg-muted">
            {formatPrice(BUNDLE_PRICE_CENTS)} per player plus MA sales tax: {BUNDLE_CONTENTS}. Choose sizes, then pay on Venmo <span className="font-semibold text-fg">@{VENMO.handle}</span>.
            {due === 0 && <span className="text-apex"> All set for this season.</span>}
          </p>
        </div>
      </div>
      <ul className="list-none divide-y divide-line">{rows.map((r) => <PlayerBundle key={r.id} r={r} onDone={load} />)}</ul>
    </section>
  );
}
