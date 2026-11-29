"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DashCard, DashEmpty, DashHeader, ORDER_STATUS, money } from "@/components/dashboard/ui";
import { OrderCard, type OrderRow } from "@/components/dashboard/OrderCard";
import { StaffOnly } from "@/components/dashboard/StaffOnly";
import { cn } from "@/components/ui/cn";

const FILTERS = [
  { id: "open", label: "Open", match: (s: string) => ["pending", "paid", "processing"].includes(s) },
  { id: "pending", label: "Awaiting Payment", match: (s: string) => s === "pending" },
  { id: "done", label: "Completed", match: (s: string) => ["fulfilled", "shipped", "delivered"].includes(s) },
  { id: "all", label: "All", match: () => true },
];
const NEXT: Record<string, { to: string; label: string }[]> = {
  pending: [{ to: "paid", label: "Mark Paid" }, { to: "cancelled", label: "Cancel" }],
  paid: [{ to: "fulfilled", label: "Mark Ready / Picked Up" }, { to: "shipped", label: "Mark Shipped" }],
  processing: [{ to: "fulfilled", label: "Mark Ready" }, { to: "shipped", label: "Mark Shipped" }],
  shipped: [{ to: "delivered", label: "Mark Delivered" }],
};

function StaffOrders() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [filter, setFilter] = useState("open");
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    const { data } = await createClient().from("store_orders").select("*").order("created_at", { ascending: false }).limit(500);
    setOrders((data as OrderRow[]) ?? []);
  }
  useEffect(() => {
    (async () => {
      await load();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function setStatus(id: string, status: string) {
    setBusy(id);
    await createClient().from("store_orders").update({ status }).eq("id", id);
    setBusy(null);
    load();
  }

  const f = FILTERS.find((x) => x.id === filter)!;
  const shown = (orders ?? []).filter((o) => f.match(o.status));
  const dueCents = (orders ?? []).filter((o) => o.status === "pending").reduce((n, o) => n + o.total_cents, 0);

  return (
    <>
      <DashHeader eyebrow="Staff" title="All" accent="Orders" intro="Match Venmo payments to order numbers, then mark each order paid and ready." action={orders ? <span className="font-display text-micro font-bold uppercase tracking-eyebrow text-amber-300">{money(dueCents)} awaiting payment</span> : undefined} />
      <div role="tablist" className="mb-5 flex flex-wrap gap-1">
        {FILTERS.map((x) => {
          const n = (orders ?? []).filter((o) => x.match(o.status)).length;
          return (
            <button key={x.id} type="button" role="tab" aria-selected={filter === x.id} onClick={() => setFilter(x.id)} className={cn("group relative isolate inline-flex min-h-10 cursor-pointer items-center gap-2 px-4 font-display text-micro font-bold uppercase", filter === x.id ? "text-ink" : "text-fg-muted hover:text-fg")}>
              <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex border", filter === x.id ? "border-apex bg-apex" : "border-line-strong bg-raised")} />
              {x.label} <span className="font-perf">{n}</span>
            </button>
          );
        })}
      </div>
      {orders === null ? <div className="h-48 animate-pulse rounded-apex bg-surface" /> : shown.length === 0 ? (
        <DashCard><DashEmpty title="Nothing Here">No orders in this view.</DashEmpty></DashCard>
      ) : (
        <div className="space-y-4">
          {shown.map((o) => (
            <OrderCard key={o.id} o={o}>
              <div className="border-t border-line pt-2 text-fg-muted">
                <p className="font-semibold text-fg">{o.customer_name}</p>
                <p className="break-all">{o.email}{o.phone ? ` · ${o.phone}` : ""}</p>
                {o.shipping_address && <p>{[o.shipping_address.line1, o.shipping_address.line2, `${o.shipping_address.city}, ${o.shipping_address.state} ${o.shipping_address.zip}`].filter(Boolean).join(", ")}</p>}
              </div>
              {(NEXT[o.status] ?? []).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-3">
                  {NEXT[o.status].map((n) => (
                    <button key={n.to} type="button" disabled={busy === o.id} onClick={() => setStatus(o.id, n.to)} className={cn("min-h-9 cursor-pointer rounded-apex border px-3 font-display text-micro font-bold uppercase transition-colors disabled:opacity-50", n.to === "cancelled" ? "border-line-strong text-fg-muted hover:border-red-400 hover:text-red-300" : "border-apex/60 text-apex hover:bg-apex hover:text-ink")}>
                      {n.label}
                    </button>
                  ))}
                </div>
              )}
              {!NEXT[o.status] && <p className="pt-2 text-fg-subtle">{ORDER_STATUS[o.status]?.label ?? o.status}</p>}
            </OrderCard>
          ))}
        </div>
      )}
    </>
  );
}

export default function Page() {
  return <StaffOnly><StaffOrders /></StaffOnly>;
}
