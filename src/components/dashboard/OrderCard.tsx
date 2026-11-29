"use client";

import { DashCard, ORDER_STATUS, StatusPill, money, shortDate } from "@/components/dashboard/ui";

export type OrderRow = {
  id: string; order_number: string; status: string; created_at: string; total_cents: number; subtotal_cents: number;
  shipping_cents: number; tax_cents: number; shipping_method: string; customer_name: string; email: string; phone: string | null;
  items: { name: string; size: string | null; color: string | null; qty: number; unitCents: number }[];
  shipping_address: { line1?: string; line2?: string; city?: string; state?: string; zip?: string } | null;
};

export function OrderCard({ o, children }: { o: OrderRow; children?: React.ReactNode }) {
  const st = ORDER_STATUS[o.status] ?? { label: o.status, tone: "neutral" as const };
  return (
    <DashCard
      title={`Order ${o.order_number}`}
      action={<StatusPill tone={st.tone}>{st.label}</StatusPill>}
      pad={false}
    >
      <div className="grid gap-0 md:grid-cols-[1fr_16rem]">
        <ul className="list-none divide-y divide-line">
          {o.items.map((it, i) => (
            <li key={i} className="flex items-center justify-between gap-4 px-5 py-3 text-body-sm">
              <span>
                <span className="block font-display font-bold uppercase text-fg">{it.qty} × {it.name}</span>
                {(it.size || it.color) && <span className="block text-fg-subtle">{[it.size, it.color].filter(Boolean).join(" · ")}</span>}
              </span>
              <span className="font-bold text-fg">{money(it.unitCents * it.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-1.5 border-t border-line px-5 py-4 text-body-sm md:border-l md:border-t-0">
          <div className="flex justify-between text-fg-muted"><span>Placed</span><span>{shortDate(o.created_at)}</span></div>
          <div className="flex justify-between text-fg-muted"><span>Delivery</span><span className="capitalize">{o.shipping_method}</span></div>
          <div className="flex justify-between border-t border-line pt-2 font-display font-bold uppercase text-fg"><span>Total</span><span>{money(o.total_cents)}</span></div>
          {children}
        </div>
      </div>
    </DashCard>
  );
}

