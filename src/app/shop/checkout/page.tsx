"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { SHIPPING_OPTIONS, getShipping, TAX_RATE, formatPrice } from "@/lib/store-data";
import { Button, Container, EmptyState, Eyebrow, Input, Label, PageHero, Section, Select, Spinner, cn } from "@/components/ui";

const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    paypal?: any;
  }
}

const US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalCents, ready, count, clear } = useCart();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState("standard");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateUS, setStateUS] = useState("MA");
  const [zip, setZip] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sdkReady, setSdkReady] = useState(false);
  const [venmoUnavailable, setVenmoUnavailable] = useState(false);
  const [processing, setProcessing] = useState(false);
  const btnRef = useRef<HTMLDivElement>(null);

  const shippingCents = getShipping(method).priceCents;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + shippingCents + taxCents;

  const isPickup = method === "pickup";
  const emailValid = /\S+@\S+\.\S+/.test(email);
  const addressValid = isPickup || (line1.trim() && city.trim() && stateUS && /^\d{5}$/.test(zip.trim()));
  const formValid = !!(name.trim() && emailValid && addressValid && count > 0);

  // Keep latest values for PayPal closures.
  const dataRef = useRef({ items, name, email, phone, method, line1, line2, city, stateUS, zip });
  dataRef.current = { items, name, email, phone, method, line1, line2, city, stateUS, zip };

  // Load the PayPal SDK (Venmo-only).
  useEffect(() => {
    if (!PAYPAL_CLIENT_ID) return;
    if (window.paypal) { setSdkReady(true); return; }
    const s = document.createElement("script");
    s.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&components=buttons&enable-funding=venmo&disable-funding=card,credit,paylater&currency=USD`;
    s.async = true;
    s.onload = () => setSdkReady(true);
    s.onerror = () => setError("Could not load the payment system. Please refresh.");
    document.body.appendChild(s);
  }, []);

  // Render the Venmo button when ready + form valid.
  useEffect(() => {
    if (!sdkReady || !window.paypal || !btnRef.current) return;
    btnRef.current.innerHTML = "";
    if (!formValid) return;

    let buttons: any;
    try {
      buttons = window.paypal.Buttons({
        fundingSource: window.paypal.FUNDING.VENMO,
        style: { layout: "vertical", shape: "pill", height: 48, color: "blue", label: "pay" },
        createOrder: async () => {
          setError(null);
          const d = dataRef.current;
          const res = await fetch("/api/store/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: d.items.map((i) => ({ id: i.id, size: i.size, color: i.color, qty: i.qty })),
              customer: { name: d.name, email: d.email, phone: d.phone },
              shipping: { method: d.method, address: { line1: d.line1, line2: d.line2, city: d.city, state: d.stateUS, zip: d.zip } },
            }),
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json.error || "Could not start checkout.");
          return json.paypalOrderId;
        },
        onApprove: async (data: any) => {
          setProcessing(true); // hide checkout UI behind a clean processing screen
          try {
            const res = await fetch("/api/store/capture", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paypalOrderId: data.orderID }),
            });
            const json = await res.json();
            if (!res.ok) { setProcessing(false); setError(json.error || "Payment could not be completed."); return; }
            clear();
            router.push(`/shop/success?order=${encodeURIComponent(json.orderNumber)}`);
          } catch {
            setProcessing(false);
            setError("Payment could not be completed. Please try again.");
          }
        },
        onError: (err: any) => {
          console.error(err);
          setError("Something went wrong with payment. Please try again.");
        },
      });
      if (buttons.isEligible && !buttons.isEligible()) { setVenmoUnavailable(true); return; }
      setVenmoUnavailable(false);
      buttons.render(btnRef.current);
    } catch (e) {
      console.error(e);
      setVenmoUnavailable(true);
    }
    return () => { try { buttons?.close?.(); } catch { /* noop */ } };
  }, [sdkReady, formValid, method, clear, router]);

  if (ready && count === 0) {
    return (
      <main className="flex min-h-[60vh] flex-col">
        <Section className="flex flex-1 items-center pt-[calc(var(--spacing-nav)+3rem)] md:pt-[calc(var(--spacing-nav)+4rem)]" container={false}>
          <Container size="prose" className="w-full">
            <EmptyState action={<Button href="/shop">Browse Shop</Button>}>
              <p className="text-body text-fg-muted">Your cart is empty.</p>
            </EmptyState>
          </Container>
        </Section>
      </main>
    );
  }

  const panel = "p-5 md:p-7";
  const note = "rounded-apex border border-line bg-raised/60 p-5 text-body-sm text-fg-muted";
  const optional = <span className="ml-1 font-sans text-micro font-normal normal-case tracking-normal text-fg-subtle">(optional)</span>;

  return (
    <main className="min-h-[60vh]">
      {/* Processing overlay — hides the checkout UI while the payment is finalized */}
      {processing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/95 px-6 backdrop-blur-sm">
          <div className="flex flex-col items-center text-center">
            <Spinner size="lg" className="mb-6 text-apex" />
            <div className="mb-2 font-display text-label font-bold uppercase tracking-eyebrow text-fg">Completing Your Order</div>
            <div className="text-body-sm text-fg-subtle">Please don&apos;t close this window…</div>
          </div>
        </div>
      )}

      <PageHero
        title="Checkout"
        breadcrumb={[{ label: "Shop", href: "/shop" }, { label: "Cart", href: "/shop/cart" }]}
        current="Checkout"
      />

      <Section>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_23rem] lg:gap-8">
          {/* Form — one panel, steps joined by thin dividers */}
          <div className="divide-y divide-line overflow-hidden rounded-apex border border-line bg-surface shadow-card">
            {/* Contact */}
            <div className={panel}>
              <Eyebrow className="mb-5">Contact</Eyebrow>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><Label htmlFor="co-name">Full Name</Label><Input id="co-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="First Last" /></div>
                <div><Label htmlFor="co-email">Email</Label><Input id="co-email" autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" /></div>
                <div><Label htmlFor="co-phone">Phone {optional}</Label><Input id="co-phone" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(555) 555-5555" /></div>
              </div>
            </div>

            {/* Shipping method */}
            <div className={panel}>
              <Eyebrow className="mb-5">Delivery</Eyebrow>
              <div className="space-y-2">
                {SHIPPING_OPTIONS.map((s) => {
                  const on = method === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setMethod(s.id)}
                      className={cn(
                        "flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-apex border px-4 py-3 text-left transition-[border-color,background-color] duration-(--dur-fast) ease-apex",
                        on ? "border-apex bg-apex/[0.06]" : "border-line-strong/70 bg-ink hover:border-line-strong",
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <span aria-hidden className={cn("slant size-3.5 shrink-0 border", on ? "border-apex bg-apex shadow-glow-sm" : "border-line-strong")} />
                        <div>
                          <div className="font-display text-body-sm font-bold uppercase text-fg">{s.label}</div>
                          <div className="text-body-sm text-fg-subtle">{s.detail}</div>
                        </div>
                      </div>
                      <span className="shrink-0 font-display text-body font-bold text-fg">{s.priceCents ? formatPrice(s.priceCents) : "Free"}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Address */}
            {!isPickup && (
              <div className={panel}>
                <Eyebrow className="mb-5">Shipping Address</Eyebrow>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
                  <div className="col-span-2 sm:col-span-6"><Label htmlFor="co-line1">Address</Label><Input id="co-line1" autoComplete="address-line1" value={line1} onChange={(e) => setLine1(e.target.value)} placeholder="Street address" /></div>
                  <div className="col-span-2 sm:col-span-6"><Label htmlFor="co-line2">Apt / Unit {optional}</Label><Input id="co-line2" autoComplete="address-line2" value={line2} onChange={(e) => setLine2(e.target.value)} placeholder="Apt, suite, unit" /></div>
                  <div className="col-span-2 sm:col-span-3"><Label htmlFor="co-city">City</Label><Input id="co-city" autoComplete="address-level2" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" /></div>
                  <div className="sm:col-span-1"><Label htmlFor="co-state">State</Label>
                    <Select id="co-state" autoComplete="address-level1" value={stateUS} onChange={(e) => setStateUS(e.target.value)}>{US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}</Select>
                  </div>
                  <div className="sm:col-span-2"><Label htmlFor="co-zip">Zip</Label><Input id="co-zip" autoComplete="postal-code" value={zip} onChange={(e) => setZip(e.target.value)} placeholder="00000" inputMode="numeric" /></div>
                </div>
              </div>
            )}

            {/* Payment */}
            <div className={panel}>
              <Eyebrow className="mb-5">Payment — Venmo</Eyebrow>
              {error && <div role="alert" className="mb-4 rounded-apex border border-red-500/40 bg-red-500/[0.06] px-4 py-3 text-body-sm text-red-300">{error}</div>}
              {!PAYPAL_CLIENT_ID ? (
                <div className={note}>
                  Venmo checkout is being set up. Once it&apos;s live you&apos;ll be able to pay here directly.
                </div>
              ) : !formValid ? (
                <div className={note}>Complete your contact and {isPickup ? "details" : "shipping"} information above to pay with Venmo.</div>
              ) : venmoUnavailable ? (
                <div className={note}>Venmo isn&apos;t available for this device/account. Venmo works best on mobile in the U.S. — please try again on your phone, or contact us to complete your order.</div>
              ) : (
                <div ref={btnRef} className="min-h-[52px]" />
              )}
              <p className="mt-4 flex items-start gap-2 text-body-sm text-fg-subtle">
                <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="mt-0.5 size-4 shrink-0 text-apex"><rect x="4" y="9" width="12" height="8" /><path d="M7 9V6a3 3 0 016 0v3" /></svg>
                <span>Secure payment handled by Venmo / PayPal. Apex Academy never sees your payment details.</span>
              </p>
            </div>
          </div>

          {/* Summary */}
          <aside className="rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] p-5 shadow-card md:p-6 lg:sticky lg:top-[calc(var(--spacing-nav)+1.5rem)]">
            <Eyebrow className="mb-5">Order Summary</Eyebrow>
            <div className="mb-5 max-h-[260px] space-y-3 overflow-y-auto">
              {items.map((i) => (
                <div key={`${i.id}|${i.size}|${i.color}`} className="flex items-start justify-between gap-3 text-body-sm">
                  <div className="min-w-0">
                    <div className="truncate font-display font-bold uppercase text-fg">{i.name}</div>
                    <div className="text-fg-subtle">{[i.size, i.color, `×${i.qty}`].filter(Boolean).join(" · ")}</div>
                  </div>
                  <span className="shrink-0 font-bold text-fg">{formatPrice(i.priceCents * i.qty)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t border-line pt-5 text-body-sm">
              <div className="flex justify-between gap-4 text-fg-muted"><span>Subtotal</span><span>{formatPrice(subtotalCents)}</span></div>
              <div className="flex justify-between gap-4 text-fg-muted"><span>Shipping</span><span>{shippingCents ? formatPrice(shippingCents) : "Free"}</span></div>
              <div className="flex justify-between gap-4 text-fg-muted"><span>Tax</span><span>{formatPrice(taxCents)}</span></div>
              <div className="flex items-center justify-between gap-4 border-t border-line pt-4 text-fg"><span className="font-display text-label font-bold uppercase">Total</span><span className="font-display text-h3 font-bold">{formatPrice(totalCents)}</span></div>
            </div>
          </aside>
        </div>
      </Section>
    </main>
  );
}
