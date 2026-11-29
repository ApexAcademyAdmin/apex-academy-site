"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { VENMO } from "@/lib/constants";
import { Button } from "@/components/ui";
import { DashCard, DashEmpty, DashHeader, money } from "@/components/dashboard/ui";
import { OrderCard, type OrderRow } from "@/components/dashboard/OrderCard";

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const { data } = await sb.from("store_orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setOrders((data as OrderRow[]) ?? []);
    })();
  }, []);

  return (
    <>
      <DashHeader eyebrow="My Apex" title="My" accent="Orders" intro={<>Store orders placed while signed in. Pay on Venmo to <span className="font-semibold text-fg">@{VENMO.handle}</span> with your order number in the note.</>} action={<Button href="/shop" variant="outline" size="sm">Visit Store</Button>} />
      {orders === null ? (
        <div className="h-48 animate-pulse rounded-apex bg-surface" />
      ) : orders.length === 0 ? (
        <DashCard><DashEmpty title="No Orders Yet" action={<Button href="/shop">Shop Apex Gear</Button>}>Orders you place while signed in will show here with their status.</DashEmpty></DashCard>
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
