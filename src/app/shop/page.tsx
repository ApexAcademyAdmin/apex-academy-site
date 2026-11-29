"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { PRODUCTS, formatPrice, type StoreProduct } from "@/lib/store-data";
import { useCart } from "@/lib/cart";
import { Button, PageHero, Section, cn } from "@/components/ui";

function CartLink() {
  const { count } = useCart();
  return (
    <Button href="/shop/cart" variant="outline" size="lg">
      <svg aria-hidden className="size-4 text-fg-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 4.6A1 1 0 005.6 19h12.8M9 22a1 1 0 100-2 1 1 0 000 2zm9 0a1 1 0 100-2 1 1 0 000 2z" /></svg>
      <span>Cart</span>
      {count > 0 && <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-apex bg-apex px-1.5 font-perf text-micro font-bold text-ink">{count}</span>}
    </Button>
  );
}

/* Header visual: three leaning product tiles, the home-hero composition. */
const FEATURED = ["hat", "jersey-away", "jersey-home"] as const;

function ProductTile({ product, active, priority }: { product: StoreProduct; active?: boolean; priority?: boolean }) {
  return (
    <div
      className={cn(
        "slant relative aspect-[4/5] overflow-hidden rounded-apex border bg-product",
        active ? "border-apex/60 shadow-[0_0_0_1px_rgb(23_252_19/0.25),0_30px_80px_-20px_rgb(23_252_19/0.35)]" : "border-line-strong/60",
      )}
    >
      {product.image && (
        <div className="unslant absolute inset-[10%]">
          <Image src={product.image} alt={product.name} fill priority={priority} sizes="(min-width: 1024px) 20rem, 50vw" className="object-contain transition-transform duration-(--dur-slow) ease-apex group-hover:scale-105" />
        </div>
      )}
    </div>
  );
}

function ProductStack({ onOpen }: { onOpen: (p: StoreProduct) => void }) {
  const [left, right, main] = FEATURED.map((id) => PRODUCTS.find((p) => p.id === id)!);
  return (
    <div className="relative mx-auto h-[22rem] w-full max-w-[30rem] sm:h-[28rem] lg:h-[30rem] lg:max-w-none">
      <div aria-hidden className="absolute left-0 top-[6%] w-[40%] opacity-60 lg:left-[6%]"><ProductTile product={left} /></div>
      <div aria-hidden className="absolute right-0 top-0 w-[40%] opacity-60 lg:right-[4%]"><ProductTile product={right} /></div>
      <button type="button" onClick={() => onOpen(main)} className="group absolute bottom-0 left-1/2 z-10 w-[52%] -translate-x-1/2 cursor-pointer text-left focus-visible:outline-none">
        <ProductTile product={main} active priority />
        <span className="mt-4 flex items-center gap-3 pl-3">
          <span aria-hidden className="slant inline-block h-8 w-1 bg-apex" />
          <span>
            <span className="block font-display text-label font-extrabold uppercase text-fg transition-colors duration-(--dur-fast) group-hover:text-apex">{main.name}</span>
            <span className="block font-display text-micro font-bold uppercase text-fg-subtle">{formatPrice(main.priceCents)}</span>
          </span>
        </span>
      </button>
    </div>
  );
}

/** Slanted toggle — same lean as the schedule's filter/nav buttons; text stays upright. */
function Chip({ active, onClick, className, children }: { active: boolean; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group relative isolate inline-flex min-h-11 shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap px-4 font-display text-label font-bold uppercase transition-colors duration-(--dur-fast) ease-apex focus-visible:outline-none",
        active ? "text-apex" : "text-fg-muted hover:text-fg",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "slant absolute inset-y-0 inset-x-1 -z-10 rounded-apex border transition-[background-color,border-color] duration-(--dur-base) ease-apex",
          "group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-apex",
          active ? "border-apex bg-apex/[0.12]" : "border-line-strong bg-raised group-hover:border-apex",
        )}
      />
      {children}
    </button>
  );
}

function OptionLabel({ children }: { children: ReactNode }) {
  return <div className="mb-3 font-display text-label font-bold uppercase text-fg-muted">{children}</div>;
}

export default function ShopPage() {
  const { add } = useCart();
  const [selected, setSelected] = useState<StoreProduct | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);


  function openProduct(p: StoreProduct) {
    setSelected(p);
    setSize(null);
    setColor(p.colors.length === 1 ? p.colors[0] : null);
    setQty(1);
    setAdded(false);
  }

  function addToCart() {
    if (!selected) return;
    if (selected.sizes && !size) return; // size required
    add(
      { id: selected.id, name: selected.name, priceCents: selected.priceCents, image: selected.image, size: size ?? undefined, color: color ?? selected.colors[0] },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  const needsSize = !!selected?.sizes;
  const canAdd = !!selected && (!needsSize || !!size);

  return (
    <main>
      <PageHero
        title="Apex"
        accent="Shop"
        current="Shop"
        intro={<p>Official Apex Academy apparel and gear.</p>}
        actions={<CartLink />}
        visual={<ProductStack onOpen={openProduct} />}
      />

      {/* Product grid */}
      <Section>
        <ul className="grid list-none grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <li
              key={product.id}
              className="reveal group relative flex cursor-pointer flex-col overflow-hidden rounded-apex border border-line bg-surface shadow-card transition-[border-color,box-shadow,transform] duration-(--dur-base) ease-apex hover:-translate-y-0.5 hover:border-apex/60 hover:shadow-card-hover focus-within:border-apex/60"
              onClick={() => openProduct(product)}
            >
              <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) ease-apex group-hover:scale-x-100 group-focus-within:scale-x-100" />
              <div className="relative aspect-square overflow-hidden border-b border-line bg-product">
                {product.image ? (
                  <div className="absolute inset-[8%]">
                    <Image src={product.image} alt={product.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-contain transition-transform duration-(--dur-slow) ease-apex group-hover:scale-105" />
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Image src="/logos/a-mark-sm.png" alt={product.name} width={120} height={120} className="w-1/3 object-contain opacity-15 transition-opacity duration-(--dur-slow) ease-apex group-hover:opacity-25" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4 md:p-5">
                <div className="mb-1.5 font-display text-micro font-bold uppercase text-apex">{product.category}</div>
                <h3 className="font-display text-body-sm font-bold uppercase leading-snug text-fg transition-colors duration-(--dur-fast) group-hover:text-apex md:text-h4">
                  <button type="button" className="cursor-pointer text-left uppercase after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
                    {product.name}
                  </button>
                </h3>
                <span className="mt-auto pt-3 font-display text-body font-bold text-fg">{formatPrice(product.priceCents)}</span>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* ── PRODUCT MODAL ── */}
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/85 backdrop-blur-sm sm:items-center sm:p-6" onClick={() => setSelected(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            className="rise relative grid max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-apex border border-line-strong/70 bg-surface shadow-panel md:grid-cols-2 md:overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute right-3 top-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-apex border border-line-strong bg-ink/80 text-h3 text-fg-muted transition-colors duration-(--dur-fast) ease-apex hover:border-apex hover:text-fg"
              aria-label="Close"
            >
              &times;
            </button>

            <div className="relative aspect-[4/3] border-b border-line bg-product md:aspect-auto md:min-h-[32rem] md:border-b-0 md:border-r">
              {selected.image ? (
                <div className="absolute inset-[8%]">
                  <Image src={selected.image} alt={selected.name} fill sizes="(max-width: 768px) 100vw, 448px" className="object-contain" />
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Image src="/logos/a-mark-sm.png" alt={selected.name} width={160} height={160} className="w-1/3 object-contain opacity-15" />
                </div>
              )}
            </div>

            <div className="p-5 sm:p-7 md:max-h-[92svh] md:overflow-y-auto md:p-8">
              <div className="mb-2 font-display text-micro font-bold uppercase text-apex">{selected.category}</div>
              <h2 className="pr-12 text-h2 font-extrabold uppercase md:pr-10">{selected.name}</h2>
              <div className="mt-3 font-display text-h3 font-bold text-fg">{formatPrice(selected.priceCents)}</div>
              <p className="mt-5 border-t border-line pt-5 text-body-sm text-fg-muted">{selected.description}</p>

              {/* Color */}
              {selected.colors.length > 1 && (
                <div className="mt-6">
                  <OptionLabel>Color</OptionLabel>
                  <div className="-mx-1 flex flex-wrap items-center gap-1">
                    {selected.colors.map((c) => (
                      <Chip key={c} active={color === c} onClick={() => setColor(c)}>{c}</Chip>
                    ))}
                  </div>
                </div>
              )}

              {/* Size */}
              {selected.sizes && (
                <div className="mt-6">
                  <OptionLabel>Size {!size && <span className="text-apex">· select one</span>}</OptionLabel>
                  <div className="-mx-1 flex flex-wrap gap-1">
                    {selected.sizes.map((s) => (
                      <Chip key={s} active={size === s} onClick={() => setSize(s)} className="min-w-14 px-3">{s}</Chip>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="mt-6">
                <OptionLabel>Quantity</OptionLabel>
                <div className="inline-flex items-center rounded-apex border border-line-strong bg-ink">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex size-11 cursor-pointer items-center justify-center text-h4 text-fg-muted transition-colors duration-(--dur-fast) hover:text-apex">−</button>
                  <span className="flex h-11 w-12 items-center justify-center border-x border-line-strong font-display text-body font-bold">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(99, q + 1))} className="flex size-11 cursor-pointer items-center justify-center text-h4 text-fg-muted transition-colors duration-(--dur-fast) hover:text-apex">+</button>
                </div>
              </div>

              <div className="mt-8">
                <Button onClick={addToCart} disabled={!canAdd} size="lg" fullWidth variant={added ? "outline" : "primary"} className={cn(added && "text-apex")}>
                  {added ? "Added to Cart ✓" : needsSize && !size ? "Select a Size" : `Add to Cart — ${formatPrice(selected.priceCents * qty)}`}
                </Button>
                {added && (
                  <a href="/shop/cart" className="mt-2 flex min-h-11 items-center justify-center font-display text-label font-bold uppercase tracking-button text-apex no-underline transition-colors duration-(--dur-fast) hover:text-apex-bright">View Cart →</a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
