"use client";

import { useState, useEffect } from "react";
import { Badge, Button, PageHero, PhotoFrame, Section, cn } from "@/components/ui";
import { CONTACT } from "@/lib/constants";

const PARTNERS = [
  { slug: "red-sox-foundation", name: "Red Sox Foundation", role: "Community Partner", logo: "/partners/red-sox-foundation.png", description: "The Red Sox Foundation is dedicated to improving the lives of children and families across New England. As a community partner of Apex Academy, the Foundation supports youth baseball development and access to premier training opportunities in the Boston area.", link: "https://www.redsoxfoundation.org", logoText: "Red Sox Foundation" },
  { slug: "new-balance", name: "New Balance", role: "Footwear Partner", logo: "/partners/new-balance.png", description: "New Balance brings world-class footwear innovation to every Apex Academy athlete. From turf shoes to training footwear, New Balance equips our players with the performance technology they need to compete at the highest level.\n\nBoston-born. Athlete-driven.", link: "https://www.newbalance.com", logoText: "New Balance" },
  { slug: "rawlings", name: "Rawlings", role: "Glove Partner", logo: "/partners/rawlings.png", description: "The gold standard in baseball gloves. Rawlings has been the choice of professional athletes for over a century. As the official glove partner of Apex Academy, our athletes train and compete with the same quality trusted by MLB players worldwide.\n\nHeart of the Hide. Pro Preferred. Game ready.", link: "https://www.rawlings.com", logoText: "Rawlings" },
  { slug: "franklin", name: "Franklin", role: "Batting Glove Partner", logo: "/partners/franklin.png", description: "Franklin Sports is the official batting glove partner of Apex Academy. From the CFX Pro to custom team gloves, Franklin delivers the grip, comfort, and durability our hitters demand at the plate.", link: "https://www.franklinsports.com", logoText: "Franklin" },
  { slug: "marucci", name: "Marucci", role: "Bat Partner", logo: "/partners/marucci.png", description: "Marucci is the number one bat in professional baseball. As the official bat partner of Apex Academy, Marucci equips our athletes with the same wood and aluminum technology trusted by MLB players worldwide.\n\nHonor the game.", link: "https://www.maruccisports.com", logoText: "Marucci" },
  { slug: "lizard-skins", name: "Lizard Skins", role: "Grip Partner", logo: "/partners/lizard-skins.png", description: "Lizard Skins provides premium bat grip technology to Apex Academy athletes. Superior comfort, durability, and feel — giving our hitters the confidence to swing with authority in every at-bat.", link: "https://www.lizardskins.com", logoText: "Lizard Skins" },
  { slug: "oakley", name: "Oakley", role: "Eyewear Partner", logo: "/partners/oakley.png", description: "Oakley is the official eyewear partner of Apex Academy. From sunglasses to performance eyewear, Oakley's lens technology gives our athletes a competitive edge with clarity and protection on the field.", link: "https://www.oakley.com", logoText: "Oakley" },
  { slug: "g-form", name: "G-Form", role: "Protective Gear Partner", logo: "/partners/g-form.png", description: "G-Form provides advanced protective gear to Apex Academy athletes. Their SmartFlex technology delivers lightweight, flexible protection that hardens on impact — keeping our players safe without limiting performance.", link: "https://www.g-form.com", logoText: "G-Form" },
];

export default function PartnersPage() {
  const [current, setCurrent] = useState(PARTNERS[0].slug);
  const [visible, setVisible] = useState(true);
  const active = PARTNERS.find((p) => p.slug === current) ?? PARTNERS[0];

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    const match = PARTNERS.find((p) => p.slug === hash);
    if (match) setCurrent(match.slug);
  }, []);

  function select(slug: string) {
    if (slug === current) return;
    setVisible(false);
    setTimeout(() => {
      setCurrent(slug);
      window.history.replaceState(null, "", `/partners#${slug}`);
      setTimeout(() => setVisible(true), 20);
    }, 200);
  }

  return (
    <main>
      <PageHero
        title="Our"
        accent="Partners"
        current="Partners"
        visual={<div className="mx-auto w-full max-w-[30rem] px-6 lg:mr-[4%]"><PhotoFrame slot="partners-hero" active priority sizes="(min-width: 1024px) 30rem, 90vw" /></div>}
        intro={<p>The brands and organizations that power Apex Academy.</p>}
      />

      {/* ══════ PARTNER PICKER ══════ */}
      <div className="border-b border-line bg-surface">
        <div className="container-page py-4">
          <div role="group" aria-label="Choose a partner" className="grid grid-cols-4 gap-2 lg:grid-cols-8">
            {PARTNERS.map((p) => {
              const on = current === p.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => select(p.slug)}
                  className={cn(
                    "flex h-14 cursor-pointer select-none items-center justify-center rounded-apex border bg-radial px-2 transition-[border-color,opacity,box-shadow] duration-(--dur-base) ease-apex sm:h-16",
                    on ? "border-apex opacity-100 shadow-glow-sm" : "border-line opacity-50 hover:border-line-strong hover:opacity-80",
                  )}
                >
                  {p.logo ? (
                    <img src={p.logo} alt={p.name} className="h-[75%] w-[75%] object-contain" />
                  ) : (
                    <span className="text-center font-display text-micro font-bold uppercase leading-tight text-fg-muted">{p.logoText}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══════ DETAIL ══════ */}
      <Section>
        <div
          aria-live="polite"
          className={cn(
            "grid grid-cols-1 overflow-hidden rounded-apex border border-line bg-surface shadow-card transition-opacity duration-(--dur-fast) ease-apex lg:grid-cols-2",
            visible ? "opacity-100" : "opacity-0",
          )}
        >
          {/* Partner logo */}
          <div className="relative aspect-[16/9] border-b border-line bg-radial lg:aspect-auto lg:min-h-[22rem] lg:border-b-0 lg:border-r">
            <div aria-hidden className="absolute inset-0 bg-ink/40" />
            <div className="absolute inset-0 flex items-center justify-center p-8">
              {active.logo ? (
                <img src={active.logo} alt={active.name} className="h-[70%] w-[70%] object-contain" />
              ) : (
                <span className="text-center font-display text-h2 font-bold uppercase text-fg-muted">{active.logoText}</span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col justify-center gap-5 p-6 md:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
              <h2 className="text-h3 font-extrabold uppercase">{active.name}</h2>
              <Badge>{active.role}</Badge>
            </div>
            <div className="whitespace-pre-line text-body text-fg-muted">{active.description}</div>
            {active.link && (
              <div>
                <Button href={active.link} variant="outline" size="sm" external>Visit {active.name}</Button>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* ══════ CTA ══════ */}
      <Section tone="glow" divider>
        <div className="reveal flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-h2 font-extrabold uppercase">Become A <span className="accent-text">Partner</span></h3>
            <p className="mt-2 text-body text-fg-muted">Interested in partnering with Apex Academy?</p>
          </div>
          <Button href={`mailto:${CONTACT.email}?subject=Partnership Inquiry`} size="lg">Partner Inquiries</Button>
        </div>
      </Section>
    </main>
  );
}
