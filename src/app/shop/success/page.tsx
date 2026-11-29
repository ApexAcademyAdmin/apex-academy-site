"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { CONTACT, VENMO } from "@/lib/constants";
import { formatPrice } from "@/lib/store-data";
import { Button, Eyebrow } from "@/components/ui";

export default function SuccessPage() {
  const { clear } = useCart();
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [totalCents, setTotalCents] = useState<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setOrderNumber(params.get("order"));
    const t = Number(params.get("total"));
    setTotalCents(Number.isFinite(t) && t > 0 ? t : null);
    clear(); // safety — cart is emptied after a completed order
  }, [clear]);

  return (
    <main className="relative flex min-h-[70vh] flex-1 items-center overflow-hidden pb-section pt-[calc(var(--spacing-nav)+3rem)] md:pt-[calc(var(--spacing-nav)+4rem)]">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_30%,rgb(23_252_19/0.08),transparent_70%)]" />
      <div className="container-page relative">
        <div className="rise mx-auto flex max-w-lg flex-col items-center text-center">
          <div className="relative isolate mb-8 flex size-16 items-center justify-center">
            <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex border border-apex/60 bg-apex/[0.08] shadow-glow-sm" />
            <svg aria-hidden className="size-7 text-apex" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="square" d="M5 13l4 4L19 7" /></svg>
          </div>
          <Eyebrow className="mb-4">Order Received</Eyebrow>
          <h1 className="text-h1 font-extrabold uppercase">Thank You<span className="accent-text">.</span></h1>
          <p className="mt-5 text-body-lg text-fg-muted">
            One last step: pay on Venmo to <span className="font-semibold text-fg">@{VENMO.handle}</span>{" "}with your order number in the note. Once your payment comes through, we&apos;ll follow up with shipping or pickup details.
          </p>

          {orderNumber && (
            <div className="mt-8 w-full max-w-sm divide-y divide-line overflow-hidden rounded-apex border border-line bg-surface text-left shadow-card">
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <span className="font-display text-micro font-bold uppercase text-fg-subtle">Order</span>
                <span className="font-perf text-body font-bold text-fg">{orderNumber}</span>
              </div>
              {totalCents && (
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <span className="font-display text-micro font-bold uppercase text-fg-subtle">Amount Due</span>
                  <span className="font-display text-h4 font-bold text-apex">{formatPrice(totalCents)}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <span className="font-display text-micro font-bold uppercase text-fg-subtle">Pay To</span>
                <span className="font-display text-body-sm font-bold text-fg">@{VENMO.handle}</span>
              </div>
            </div>
          )}

          {orderNumber && totalCents && (
            <div className="mt-6 w-full max-w-sm">
              <Button href={VENMO.payLink(totalCents, orderNumber)} size="lg" fullWidth external>Pay {formatPrice(totalCents)} on Venmo</Button>
              <p className="mt-3 text-body-sm text-fg-subtle">Opens Venmo with the amount and order number filled in.</p>
            </div>
          )}

          <div className="mt-10 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Button href="/shop" variant="outline">Continue Shopping</Button>
            <Button href={`mailto:${CONTACT.email}`} variant="outline">Contact Support</Button>
          </div>
          <p className="mt-10 border-t border-line pt-6 text-body-sm text-fg-subtle">Questions about your order? Email {CONTACT.email}</p>
        </div>
      </div>
    </main>
  );
}
