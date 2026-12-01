"use client";

import { getFamilyId } from "@/lib/family";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { VENMO } from "@/lib/constants";
import { Button } from "@/components/ui";
import { DashCard, DashEmpty, DashHeader, money } from "@/components/dashboard/ui";
import { OrderCard, type OrderRow } from "@/components/dashboard/OrderCard";

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);

  const load = useCallback(async () => {
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    // Orders placed while signed in, plus (for Apex-verified accounts) any order placed with this email.
    // Access rules decide which rows come back.
    const { data } = await sb.from("store_orders").select("*").order("created_at", { ascending: false });
    // Staff can read every order, so keep only this family's own here.
    const verified = user.app_metadata?.apex_verified === true;
    const email = (user.email ?? "").toLowerCase();
    const fid = await getFamilyId(sb, user.id);
    const mine = ((data ?? []) as (OrderRow & { user_id: string | null })[]).filter((o) => o.user_id === user.id || o.user_id === fid || (verified && o.email.toLowerCase() === email));
    setOrders(mine);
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
        <DashCard><DashEmpty title="No Orders Yet" action={<Button href="/shop">Shop Apex Gear</Button>}>Your store orders show here automatically, with their status.</DashEmpty></DashCard>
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
    </>
  );
}
