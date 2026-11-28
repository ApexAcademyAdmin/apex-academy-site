"use client";

import Image from "next/image";
import { useCart, lineKey } from "@/lib/cart";
import { formatPrice } from "@/lib/store-data";
import { Button, EmptyState, Eyebrow, PageHero, Section, Spinner } from "@/components/ui";

const stepBtn = "flex size-11 cursor-pointer items-center justify-center text-h4 text-fg-muted transition-colors duration-(--dur-fast) hover:text-apex";

export default function CartPage() {
  const { items, setQty, remove, subtotalCents, ready, count } = useCart();

  return (
    <main className="min-h-[60vh]">
      <PageHero title="Your" accent="Cart" breadcrumb={[{ label: "Shop", href: "/shop" }]} current="Cart" />

      <Section>
        {!ready ? (
          <div className="flex min-h-[30svh] flex-col items-center justify-center gap-4 text-apex">
            <Spinner size="lg" />
            <p className="text-body-sm text-fg-subtle">Loading cart…</p>
          </div>
        ) : count === 0 ? (
          <EmptyState action={<Button href="/shop">Browse Shop</Button>}>
            <p className="text-body text-fg-muted">Your cart is empty.</p>
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
            {/* Items */}
            <ul className="list-none divide-y divide-line overflow-hidden rounded-apex border border-line bg-surface shadow-card">
              {items.map((item) => {
                const key = lineKey(item);
                return (
                  <li key={key} className="flex gap-4 p-4 md:gap-5 md:p-5">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-apex border border-line bg-product md:size-24">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} width={96} height={96} className="absolute inset-[8%] size-[84%] object-contain" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Image src="/logos/a-mark-sm.png" alt="" width={40} height={40} className="object-contain opacity-20" />
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="line-clamp-2 font-display text-body-sm font-bold uppercase text-fg md:text-h4">{item.name}</h3>
                          <div className="mt-1 text-body-sm text-fg-subtle">
                            {item.size && <span>Size {item.size}</span>}
                            {item.size && item.color && <span aria-hidden className="mx-1.5 text-line-strong">·</span>}
                            {item.color && <span>{item.color}</span>}
                          </div>
                        </div>
                        <button onClick={() => remove(key)} className="-mr-2 -mt-2.5 flex min-h-11 shrink-0 items-center px-2 font-display text-micro font-bold uppercase text-fg-subtle transition-colors duration-(--dur-fast) hover:text-red-400">Remove</button>
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                        <div className="inline-flex items-center rounded-apex border border-line-strong bg-ink">
                          <button onClick={() => setQty(key, item.qty - 1)} className={stepBtn}>−</button>
                          <span className="flex h-11 w-10 items-center justify-center border-x border-line-strong font-display text-body-sm font-bold">{item.qty}</span>
                          <button onClick={() => setQty(key, item.qty + 1)} className={stepBtn}>+</button>
                        </div>
                        <span className="font-display text-body font-bold text-fg">{formatPrice(item.priceCents * item.qty)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Summary */}
            <aside className="rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] p-5 shadow-card md:p-6 lg:sticky lg:top-[calc(var(--spacing-nav)+1.5rem)]">
              <Eyebrow className="mb-5">Order Summary</Eyebrow>
              <div className="space-y-3 text-body-sm">
                <div className="flex items-center justify-between gap-4 text-fg-muted"><span>Subtotal</span><span className="font-bold text-fg">{formatPrice(subtotalCents)}</span></div>
                <div className="flex items-center justify-between gap-4 text-fg-subtle"><span>Shipping</span><span className="text-right">Calculated at checkout</span></div>
                <div className="flex items-center justify-between gap-4 text-fg-subtle"><span>Tax</span><span className="text-right">Calculated at checkout</span></div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-5">
                <span className="font-display text-label font-bold uppercase text-fg">Estimated Total</span>
                <span className="font-display text-h3 font-bold text-fg">{formatPrice(subtotalCents)}</span>
              </div>
              <Button href="/shop/checkout" size="lg" fullWidth className="mt-6">
                Checkout
              </Button>
              <Button href="/shop" variant="ghost" size="sm" fullWidth className="mt-2">Continue Shopping</Button>
            </aside>
          </div>
        )}
      </Section>
    </main>
  );
}
