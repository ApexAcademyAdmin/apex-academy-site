"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { VENMO } from "@/lib/constants";
import { Button, Input } from "@/components/ui";
import { DashCard, DashEmpty, DashHeader, money } from "@/components/dashboard/ui";
import { OrderCard, type OrderRow } from "@/components/dashboard/OrderCard";

/** "Ordered without signing in?" — attach an order by its number (email must match too). */
function AddOrder({ onAdded }: { onAdded: () => void }) {
  const [num, setNum] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!num.trim() || busy) return;
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/store/claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber: num }) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg({ ok: false, text: json.error || "Couldn't add that order." });
    setMsg({ ok: true, text: json.already ? "That order is already in your account." : "Order added to your account." });
    setNum("");
    onAdded();
  }

  return (
    <DashCard title="Ordered Without Signing In?" className="mt-6">
      <p className="mb-4 text-body-sm text-fg-muted">Enter your order number (it&apos;s on your confirmation screen and in your Venmo note) to add the order here. It must have been placed with the same email as this account.</p>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="sm:w-64">
          <Input value={num} onChange={(e) => { setNum(e.target.value); setMsg(null); }} placeholder="APX-4K2M9Q" aria-label="Order number" autoCapitalize="characters" />
        </div>
        <Button type="submit" variant="outline" disabled={busy || !num.trim()} loading={busy}>{busy ? "Adding..." : "Add Order"}</Button>
      </form>
      {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "mt-3 text-body-sm text-apex" : "mt-3 text-body-sm text-red-300"}>{msg.text}</p>}
    </DashCard>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);

  const load = useCallback(async () => {
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const { data } = await sb.from("store_orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setOrders((data as OrderRow[]) ?? []);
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
        accent="Orders"
        intro={<>Your store orders and their status. Pay on Venmo to <span className="font-semibold text-fg">@{VENMO.handle}</span> with your order number in the note.</>}
        action={<Button href="/shop" variant="outline" size="sm">Visit Store</Button>}
      />
      {orders === null ? (
        <div className="h-48 animate-pulse rounded-apex bg-surface" />
      ) : orders.length === 0 ? (
        <DashCard><DashEmpty title="No Orders Yet" action={<Button href="/shop">Shop Apex Gear</Button>}>Orders you place while signed in show here automatically, with their status.</DashEmpty></DashCard>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <OrderCard key={o.id} o={o}>
              {o.status === "pending" && (
                <div className="pt-3"><Button href={VENMO.payLink(o.total_cents, o.order_number)} size="sm" fullWidth external>Pay {money(o.total_cents)} on Venmo</Button></div>
              )}
            </OrderCard>
          ))}
        </div>
      )}
      {orders !== null && <AddOrder onAdded={load} />}
    </>
  );
}
