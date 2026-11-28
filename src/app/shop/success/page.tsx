"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { CONTACT } from "@/lib/constants";
import { Button, Eyebrow } from "@/components/ui";

export default function SuccessPage() {
  const { clear } = useCart();
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setOrderNumber(params.get("order"));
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
          <Eyebrow className="mb-4">Order Confirmed</Eyebrow>
          <h1 className="text-h1 font-extrabold uppercase">Thank You<span className="accent-text">.</span></h1>
          <p className="mt-5 text-body-lg text-fg-muted">
            Your order is confirmed and a receipt is on its way to your email. We&apos;ll be in touch with shipping or pickup details.
          </p>

          {orderNumber && (
            <div className="mt-8 inline-flex items-center gap-3 rounded-apex border border-line bg-surface px-5 py-3 shadow-card">
              <span className="font-display text-micro font-bold uppercase text-fg-subtle">Order</span>
              <span className="font-perf text-body font-bold text-fg">{orderNumber}</span>
            </div>
          )}

          <div className="mt-10 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Button href="/shop">Continue Shopping</Button>
            <Button href={`mailto:${CONTACT.email}`} variant="outline">Contact Support</Button>
          </div>
          <p className="mt-10 border-t border-line pt-6 text-body-sm text-fg-subtle">Questions about your order? Email {CONTACT.email}</p>
        </div>
      </div>
    </main>
  );
}
