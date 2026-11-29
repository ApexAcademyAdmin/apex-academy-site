"use client";

import { useMemo } from "react";
import { ALUMNI, LOGO, sortedAlumni, type Alum } from "@/lib/alumni-data";
import Image from "next/image";
import { CONTACT } from "@/lib/constants";
import { Button, Card, Eyebrow, PageHero, PhotoStack, Section, cn } from "@/components/ui";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

/* Standardized logo — sized consistently, sitting on the dark surface */
function LogoTile({ school, size = "sm" }: { school?: string; size?: "sm" | "md" | "lg" }) {
  const src = school ? LOGO[school] : undefined;
  if (!src) return null;
  const box = { sm: "size-6", md: "size-8", lg: "size-11" }[size];
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", box)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`${school} logo`} className="max-h-full max-w-full object-contain" />
    </span>
  );
}

/* Uniform headshot — identical aspect, crop, and fallback for every player */
function Headshot({ photo, name, className }: { photo?: string; name: string; className?: string }) {
  return (
    <div className={cn("relative aspect-[4/5] w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,var(--color-raised),var(--color-ink)_75%)]", className)}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={name}
          loading="lazy"
          className="size-full object-cover object-top transition-transform duration-(--dur-slow) ease-apex group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          <Image src="/logos/a-mark-sm.png" alt="" width={96} height={96} aria-hidden className="absolute w-1/2 opacity-[0.06] grayscale" />
          <span className="relative font-display text-h1 font-extrabold text-apex/40">{initials(name)}</span>
        </div>
      )}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
    </div>
  );
}

function AlumCard({ a }: { a: Alum }) {
  return (
    <Card padding="sm" className="group flex h-full flex-col !p-0 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-apex/50 hover:shadow-card-hover">
      <div className="relative">
        <Headshot photo={a.photo} name={a.name} />
      </div>
      <div className="relative -mt-6 flex flex-1 flex-col px-4 pb-4 md:px-5 md:pb-5">
        <h3 className="font-display text-body-sm font-extrabold uppercase leading-tight text-fg sm:text-h4">{a.name}</h3>
        <div className="mt-3 flex min-h-11 items-center gap-3 border-t border-line pt-3">
          {a.school ? (
            <>
              <span className="contents sm:hidden"><LogoTile school={a.school} /></span><span className="hidden sm:contents"><LogoTile school={a.school} size="md" /></span>
              <span className="min-w-0 font-display text-micro font-bold uppercase leading-tight tracking-[0.04em] text-fg-muted sm:text-label sm:tracking-[0.1em]">{a.school}</span>
            </>
          ) : (
            <span className="font-display text-micro font-bold uppercase leading-tight text-apex">Coming Soon</span>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function AlumniPage() {
  const grid = useMemo(() => sortedAlumni(), []);


  return (
    <main>
      {/* ══════════ HERO + LOGO STRIP ══════════ */}
      <PageHero
        breadcrumb={false}
        eyebrow="The Next Level"
        title="Apex Academy"
        accent="Alumni"
        visual={(() => {
          const pick = (slug: string) => {
            const a = ALUMNI.find((x) => x.slug === slug);
            return { src: a?.photo, alt: a?.name ?? "", position: "object-top" };
          };
          const main = ALUMNI.find((x) => x.slug === "flaherty-cameron");
          return (
            <PhotoStack
              priority
              items={[pick("sullivan-seth"), pick("salerno-max"), pick("flaherty-cameron")]}
              caption={main ? { title: main.name, sub: main.school } : undefined}
            />
          );
        })()}
      />

      {/* ══════════ ALUMNI GRID ══════════ */}
      <Section>
        <div className="mb-8 md:mb-10">
          <div>
            <Eyebrow className="mb-3">The Roster of Alumni</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Where They <span className="accent-text">Play</span>
            </h2>
          </div>
        </div>

        <ul className="grid list-none grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {grid.map((a) => (
            <li key={a.slug} className="reveal">
              <AlumCard a={a} />
            </li>
          ))}
        </ul>
      </Section>

      {/* ══════════ CTA ══════════ */}
      <Section divider>
        <div className="reveal relative overflow-hidden rounded-apex border border-line bg-[linear-gradient(110deg,var(--color-raised),var(--color-surface)_60%)] p-6 shadow-card md:p-10">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_120%_at_100%_50%,rgb(23_252_19/0.10),transparent_70%)]" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-h2 font-extrabold uppercase">
                Be <span className="accent-text">Next</span>
              </h3>
              <p className="mt-2 max-w-[48ch] text-body text-fg-muted">Development creates opportunity. Your path to the next level starts at Apex.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button href="/join" size="lg">Register</Button>
              <Button href={CONTACT.instagram} variant="outline" size="lg" external>{CONTACT.instagramHandle}</Button>
            </div>
          </div>
        </div>
      </Section>
    </main>
  );
}
