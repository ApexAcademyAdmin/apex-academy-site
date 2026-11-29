import Image from "next/image";
import Link from "next/link";
import { Button, Container, Eyebrow, Section, SectionHeading, cn } from "@/components/ui";
import { HomeLiveBanner, HomeLiveSection } from "@/components/home/HomeLive";
import { ALUMNI, LOGO, sortedAlumni, type Alum } from "@/lib/alumni-data";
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

function AlumCard({ a }: { a: Alum }) {
  return (
    <li className="reveal group relative overflow-hidden rounded-apex border border-line bg-surface shadow-card transition-[border-color,transform,box-shadow] duration-(--dur-base) ease-apex hover:-translate-y-0.5 hover:border-apex/50 hover:shadow-card-hover">
      <div className="relative aspect-[4/5] overflow-hidden bg-ink">
        <Image
          src={a.photo!}
          alt={a.name}
          width={880}
          height={1100}
          sizes="(min-width: 1024px) 18rem, 50vw"
          className="size-full object-cover object-top transition-transform duration-(--dur-slow) ease-apex group-hover:scale-[1.03]"
        />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
      </div>
      <div className="relative -mt-8 px-4 pb-4 md:px-5 md:pb-5">
        <h3 className="font-display text-body-sm font-extrabold uppercase leading-tight text-fg sm:text-h4">{a.name}</h3>
        {a.school && (
          <div className="mt-3 flex min-h-8 items-center gap-2.5 border-t border-line pt-3">
            {LOGO[a.school] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={LOGO[a.school]} alt="" className="size-6 shrink-0 object-contain" />
            )}
            <span className="min-w-0 font-display text-micro font-bold uppercase leading-tight text-fg-muted">{a.school}</span>
          </div>
        )}
      </div>
    </li>
  );
}

export default function Home() {
  const steps = activeTeamItems(PATHWAY);
  const proof = sortedAlumni().filter((a) => a.photo).slice(0, 8);

  return (
    <main>
      {/* ══════════ HERO — headline + the players themselves ══════════ */}
      <section className="relative overflow-hidden pt-(--spacing-nav)">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_78%_45%,rgb(23_252_19/0.12),transparent_70%)]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40 [background-image:repeating-linear-gradient(-78deg,transparent_0_46px,rgb(255_255_255/0.025)_46px_47px)] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
        />
        <Image
          src="/logos/apex-a-mark.png"
          alt=""
          aria-hidden
          width={680}
          height={680}
          priority
          className="pointer-events-none absolute -right-24 top-1/2 hidden w-[44rem] -translate-y-1/2 opacity-[0.05] lg:block"
        />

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
      <Section tone="surface" divider>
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

        <ol className="reveal grid list-none overflow-hidden rounded-apex border border-line bg-surface shadow-card md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.label} className={cn("relative border-line", i > 0 && "border-t md:border-l md:border-t-0", s.dest && "bg-[linear-gradient(160deg,rgb(23_252_19/0.10),transparent_70%)]")}>
              <Link href={s.href} className="group flex h-full flex-col p-6 no-underline md:p-8">
                <div className="flex items-baseline justify-between gap-4">
                  <span className={cn("font-perf text-h2 font-bold leading-none", s.dest ? "text-apex" : "text-fg-subtle")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-micro font-bold uppercase text-fg-subtle">{s.tier}</span>
                </div>
                <span aria-hidden className="mt-6 block h-1 overflow-hidden bg-line">
                  <span className="slant block h-full origin-left bg-apex" style={{ width: `${Math.round(((i + 1) / steps.length) * 100)}%` }} />
                </span>
                <h3 className={cn("mt-6 text-h2 font-extrabold uppercase", s.dest ? "text-apex" : "text-fg transition-colors duration-(--dur-fast) group-hover:text-apex")}>{s.label}</h3>
                {"desc" in s && s.desc && <p className="mt-3 text-body-sm text-fg-muted">{s.desc}</p>}
                <span className="mt-auto flex items-center gap-2 pt-6 font-display text-label font-bold uppercase text-apex">
                  {"cta" in s && s.cta ? s.cta : null}
                  <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5 transition-transform duration-(--dur-base) ease-apex group-hover:translate-x-1">
                    <path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="square" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      {/* ══════════ PROOF — where our players go ══════════ */}
      <Section tone="surface" divider>
        <div className="reveal">
          <SectionHeading
            align="split"
            eyebrow="Alumni"
            title="Where Our"
            accent="Players Go"
            intro={<p>Apex athletes have advanced to college programs across the Northeast and beyond — and one to the professional level.</p>}
            action={<Button href="/alumni" variant="outline">View Alumni</Button>}
          />
        </div>
        <ul className="grid list-none grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4 [&>li:nth-child(n+5)]:hidden lg:[&>li:nth-child(n+5)]:block">
          {proof.map((a) => (
            <AlumCard key={a.slug} a={a} />
          ))}
        </ul>
      </Section>

      <HomeLiveSection />

      {/* ══════════ CLOSE ══════════ */}
      <section className="relative overflow-hidden border-t border-line-strong/60">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_100%_at_50%_100%,rgb(23_252_19/0.14),transparent_70%)]" />
        <Image src="/logos/apex-a-mark.png" alt="" aria-hidden width={680} height={680} className="pointer-events-none absolute left-1/2 top-1/2 w-[34rem] -translate-x-1/2 -translate-y-1/2 opacity-[0.04]" />
        <Container className="relative py-section md:py-24">
          <div className="reveal flex flex-col items-center text-center">
            <span aria-hidden className="slant mb-6 block h-1 w-12 bg-apex" />
            <h2 className="text-h1 font-extrabold uppercase">
              Ready To <span className="accent-text">Get Started?</span>
            </h2>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button href="/join" size="lg">Join Apex</Button>
              {LEAGUE_ENABLED && <Button href="/league/register" variant="outline" size="lg">Register A Team</Button>}
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
