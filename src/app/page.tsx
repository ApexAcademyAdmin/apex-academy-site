import Image from "next/image";
import { Backdrop, Button, Container, Eyebrow, PhotoFrame, Section, SectionHeading, cn } from "@/components/ui";
import type { PhotoSlotId } from "@/lib/photos";
import { PathSteps } from "@/components/ui/PathSteps";
import { HomeLiveBanner, HomeLiveSection } from "@/components/home/HomeLive";
import { ALUMNI, type Alum } from "@/lib/alumni-data";
import { LEAGUE_ENABLED, activeTeamItems } from "@/lib/constants";

/* Pathway copy is taken from the Teams page; College links to the alumni wall. */
const PATHWAY = [
  { label: "10U", tier: "Youth", href: "/teams/10u" },
  { label: "12U", tier: "Youth", href: "/teams/12u" },
  { label: "14U", tier: "Youth", href: "/teams/14u" },
  {
    label: "Prospects",
    tier: "Showcase",
    href: "/teams/prospects",
    desc: "High-level competition for athletes preparing to transition into showcase baseball and advanced recruiting opportunities.",
  },
  {
    label: "Premier",
    tier: "Flagship",
    href: "/teams/premier",
    desc: "The highest level of competition within the organization. College-ready athletes competing against elite competition throughout New England and beyond.",
  },
  { label: "College", tier: "Next Level", href: "/alumni", dest: true, cta: "View Alumni" },
];

const BAND: PhotoSlotId[] = ["home-band-1", "home-band-2", "home-band-3", "home-band-4"];

const bySlug = (slug: string) => ALUMNI.find((a) => a.slug === slug);

/* ── Slanted photo frame: the Apex lean, image kept upright ── */
function SlantFrame({ alum, className, priority, active }: { alum?: Alum; className?: string; priority?: boolean; active?: boolean }) {
  if (!alum?.photo) return null;
  return (
    <figure className={cn("absolute", className)}>
      <div
        className={cn(
          "slant relative aspect-[4/5] overflow-hidden rounded-apex border bg-ink",
          active ? "border-apex/60 shadow-[0_0_0_1px_rgb(23_252_19/0.25),0_30px_80px_-20px_rgb(23_252_19/0.35)]" : "border-line-strong/60",
        )}
      >
        <Image
          src={alum.photo}
          alt={alum.name}
          width={880}
          height={1100}
          priority={priority}
          sizes="(min-width: 1024px) 22rem, 60vw"
          className="unslant absolute inset-0 size-full scale-[1.14] object-cover object-top"
        />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
      </div>
      {active && (
        <figcaption className="mt-4 flex items-center gap-3 pl-3">
          <span aria-hidden className="slant inline-block h-8 w-1 bg-apex" />
          <span>
            <span className="block font-display text-label font-extrabold uppercase text-fg">{alum.name}</span>
            <span className="block font-display text-micro font-bold uppercase text-fg-subtle">{alum.school}</span>
          </span>
        </figcaption>
      )}
    </figure>
  );
}

export default function Home() {
  const steps = activeTeamItems(PATHWAY);

  return (
    <main>
      {/* ══════════ HERO — headline + the players themselves ══════════ */}
      <section className="relative overflow-hidden pt-(--spacing-nav)">
        <Backdrop markClassName="hidden lg:block -right-24 top-1/2 w-[44rem] -translate-y-1/2 opacity-[0.05]" />

        <Container className="relative grid items-center gap-12 py-12 md:py-16 lg:min-h-[min(46rem,calc(100svh-var(--spacing-nav)))] lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="rise lg:col-span-6">
            <Eyebrow className="mb-6">Est. 2020 · Boston, Massachusetts</Eyebrow>
            <h1 className="text-display font-extrabold uppercase">
              Built For <span className="accent-text">The Players</span>
            </h1>
            <p className="mt-7 max-w-[50ch] text-body-lg text-fg-muted">
              One organization dedicated to helping athletes develop, compete, and create opportunities for themselves — both on and off the field.
            </p>
            <div className="mt-9 grid gap-3 sm:flex sm:flex-wrap sm:items-center">
              <Button href="/join" size="lg">Join Apex</Button>
              <Button href="/teams" variant="outline" size="lg">Explore Teams</Button>
            </div>
          </div>

          {/* Player stack */}
          <div aria-label="Apex alumni" role="group" className="relative mx-auto h-[24rem] w-full max-w-[30rem] sm:h-[30rem] lg:col-span-6 lg:h-[36rem] lg:max-w-none">
            <SlantFrame alum={bySlug("born-ian")} className="left-0 top-[6%] w-[42%] opacity-50 lg:left-[4%]" />
            <SlantFrame alum={bySlug("seeley-conner")} className="right-0 top-0 w-[42%] opacity-50 lg:right-[2%]" />
            <SlantFrame alum={bySlug("oliveira-christian")} className="bottom-0 left-1/2 z-10 w-[56%] -translate-x-1/2" priority active />
          </div>
        </Container>
      </section>

      <HomeLiveBanner />

      {/* ══════════ STATEMENT — who we are ══════════ */}
      <Section tone="surface" divider atmosphere="left">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="reveal lg:col-span-7">
            <Eyebrow className="mb-5">Who We Are</Eyebrow>
            <p className="font-display text-h1 font-extrabold uppercase text-fg">
              <span className="block">The game is the vehicle.</span>
              <span className="accent-text block">The person is the purpose.</span>
            </p>
          </div>
          <div className="reveal lg:col-span-5 lg:border-l lg:border-line lg:pl-12">
            <h2 className="font-display text-h4 font-extrabold uppercase text-fg">
              A Player-First <span className="accent-text">Organization</span>
            </h2>
            <p className="mt-4 text-body text-fg-muted">
              Apex Academy was founded in 2020 to give Greater Boston families a better path — high-level baseball built on development, opportunity, and inclusion rather than cost and exclusivity. Everything we do is built to help players grow, on the field and well beyond it.
            </p>
            <div className="mt-7">
              <Button href="/about" variant="outline">Learn More About Apex</Button>
            </div>
          </div>
        </div>
      </Section>


      {/* ══════════ IN THE GAME — summer photo band ══════════ */}
      <section aria-label="Apex Academy in action" className="relative overflow-hidden border-t border-line-strong/60 bg-ink py-10 md:py-14">
        <Backdrop light="center" mark={false} />
        <Container className="relative">
          <ul className="reveal grid list-none grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {BAND.map((slot, i) => (
              <li key={slot} className={cn(i % 2 === 1 && "md:translate-y-8")}>
                <PhotoFrame slot={slot} aspect="aspect-[4/5]" active={i === 1} sizes="(min-width: 768px) 24rem, 60vw" />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ══════════ THE PATH ══════════ */}
      <Section divider>
        <div className="reveal">
          <SectionHeading
            align="split"
            eyebrow="The Player Pathway"
            title="One Clear"
            accent="Path"
            intro={<p>Every level runs on the same standards and the same philosophy — so moving up is never a fresh start, just the next step.</p>}
            action={<Button href="/teams" variant="outline">View Teams</Button>}
          />
        </div>

        <PathSteps className="reveal" steps={steps} />
      </Section>

      <HomeLiveSection />

      {/* ══════════ CLOSE ══════════ */}
      <section className="relative overflow-hidden border-t border-line-strong/60">
        <Backdrop light="bottom" markClassName="left-1/2 top-1/2 w-[34rem] -translate-x-1/2 -translate-y-1/2 opacity-[0.04]" />
        <Container className="relative py-section md:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="reveal flex flex-col items-center text-center lg:col-span-5 lg:items-start lg:text-left">
              <span aria-hidden className="slant mb-6 block h-1 w-12 bg-apex" />
              <h2 className="text-h1 font-extrabold uppercase">
                Ready To <span className="accent-text">Get Started?</span>
              </h2>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <Button href="/join" size="lg">Join Apex</Button>
                {LEAGUE_ENABLED && <Button href="/league/register" variant="outline" size="lg">Register A Team</Button>}
              </div>
            </div>
            <div className="reveal mx-auto w-full max-w-[40rem] px-6 lg:col-span-7 lg:max-w-none">
              <PhotoFrame slot="home-join" aspect="aspect-[4/3]" active sizes="(min-width: 1024px) 46rem, 100vw" />
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
