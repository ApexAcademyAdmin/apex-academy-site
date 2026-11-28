import type { ReactNode } from "react";
import { CONTACT, LEAGUE_ENABLED } from "@/lib/constants";
import { Button, Container, PageHero, Section } from "@/components/ui";

type Chapter = { id: string; label: string; body: ReactNode };

const CHAPTERS: Chapter[] = [
  {
    id: "where-it-started",
    label: "Where It Started",
    body: (
      <>
        <p>Apex Academy was founded in late 2020 following conversations with families throughout Greater Boston who believed the youth baseball landscape was becoming increasingly difficult to navigate. As costs continued to rise and access to competitive opportunities became more limited, many families felt the focus of the game was shifting away from player development and community.</p>
        <p className="font-display text-h4 font-extrabold uppercase text-fg">We saw an opportunity to build something different.</p>
      </>
    ),
  },
  {
    id: "our-foundation",
    label: "Our Foundation",
    body: (
      <>
        <p>From the beginning, the vision was straightforward: create a high-quality baseball experience that remained accessible to families while placing player development, opportunity, and inclusion at the center of every decision. The objective was never simply to build teams or compete in tournaments. It was to create an environment where athletes could develop their skills, grow their confidence, and pursue their goals both on and off the field.</p>
        <p>That philosophy continues to guide the organization today. Every team, event, resource, and opportunity that has been added since our founding has been built with the same purpose in mind: providing players with the support, guidance, and opportunities they need to reach their full potential.</p>
      </>
    ),
  },
  {
    id: "development-first",
    label: "Development First",
    body: (
      <>
        <p>How we pursue that potential is where our approach to development begins. Every player enters the game with different strengths, different goals, and a different path ahead of them. Our responsibility is to help each athlete maximize their potential by providing the guidance, opportunities, and developmental environment needed to continue growing over time.</p>
        <p>We believe development should be intentional. Players are encouraged to learn the game, expand their skill sets, and gain experience in roles that support their long-term growth rather than short-term outcomes. The objective is not simply to become a better player today, but to continue building the foundation for future success.</p>
        <p>Baseball naturally teaches lessons that extend far beyond the field. Accountability, resilience, leadership, discipline, and perseverance are developed through the daily process of improvement. Helping players carry those lessons with them into school, work, relationships, and life is one of the most important responsibilities we have as a program.</p>
      </>
    ),
  },
  {
    id: "opportunity",
    label: "Opportunity",
    body: (
      <>
        <p>Much of what we do is centered around creating opportunities for players to grow, develop, and pursue their goals both on and off the field. Competitive baseball is only part of the journey. We believe athletes deserve access to the resources, guidance, information, and experiences that help them better understand the path ahead and prepare for whatever comes next.</p>
        <p>Our responsibility is not only to help players improve as athletes, but to help them build confidence, gain perspective, and put themselves in position to take advantage of opportunities when they arise.</p>
        <p>The goal is never simply to participate. The goal is to continue developing, continue learning, and be prepared when the next opportunity presents itself.</p>
      </>
    ),
  },
  ...(LEAGUE_ENABLED
    ? [
        {
          id: "the-league",
          label: "The League",
          body: (
            <>
              <p>The League was created from the same philosophy that drives Apex Academy: creating more opportunities for players to compete, develop, and enjoy the game. Rather than creating separation between town baseball and travel baseball, the goal is to help bridge the gap between them by providing a structured, competitive environment that welcomes players and organizations from across the region.</p>
              <p>The schedule is intentionally designed around the realities of modern baseball. Games are primarily played during the week, allowing players to continue participating with their travel teams, tournaments, and other commitments without being forced to choose one experience over another. This creates additional opportunities for meaningful at-bats, innings, and development throughout the season while minimizing conflicts for players and families.</p>
              <p>Beyond the competition itself, the League is designed to create a more engaging and rewarding baseball experience. Regular season and postseason achievements are recognized through league awards, with players, coaches, and teams celebrated annually at the Apex Academy Banquet. The League&apos;s top performers also earn selection to the All-New England Prospect Games — an invitational showcase that pairs professional-level combine testing with live competition in front of attending college coaches, giving players a direct avenue for exposure at the next level.</p>
              <p>At its core, the League exists to strengthen baseball throughout the region by providing quality competition, fostering development, building community, and creating opportunities for players to continue growing both on and off the field.</p>
            </>
          ),
        },
      ]
    : []),
  {
    id: "what-success-looks-like",
    label: "What Success Looks Like",
    body: (
      <>
        <p className="font-display text-h4 font-extrabold uppercase text-fg">Success isn&apos;t measured by trophies, rankings, or accolades alone.</p>
        <p>It&apos;s measured by the opportunities our players create for themselves through hard work, development, and perseverance. Some Apex athletes have continued their baseball careers at the collegiate and professional levels, while others have gone on to pursue success in academics, business, and their communities.</p>
        <p>We believe the lessons learned through baseball extend far beyond the field. Confidence, accountability, leadership, resilience, and teamwork are qualities that impact every aspect of life.</p>
        <p>Our goal has never been to simply develop better baseball players. Our goal is to help develop better people.</p>
      </>
    ),
  },
  {
    id: "what-we-protect",
    label: "What We Protect",
    body: (
      <>
        <p>However much the program grows, the things that built it stay the same: inclusion, development, accountability, opportunity, and a commitment to putting players and families first. That&apos;s the standard we hold every team, coach, and decision to — and the one we&apos;ll keep holding as we add levels, events, and players in the years ahead.</p>
        <p>Apex Academy was never meant to be just another travel program. It&apos;s a player-first organization — built to help athletes develop, compete, and create opportunities for themselves that reach far beyond the field.</p>
      </>
    ),
  },
];

export default function AboutPage() {
  const pad = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <main>
      <PageHero
        current="About"
        eyebrow="Est. 2020 · Boston, Massachusetts"
        title="Built For"
        accent="The Players"
        intro={
          <>
            <p>Apex Academy is a player-first baseball organization in Greater Boston — built on development, opportunity, and the long-term growth of every athlete we work with.</p>
            <p className="mt-3 text-body text-fg-subtle">What follows is where we started, what we stand for, and where we&apos;re going.</p>
          </>
        }
      />

      {/* ══════ THE STORY ══════ */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Chapter index — sticky on desktop */}
          <nav aria-label="On this page" className="hidden lg:col-span-3 lg:block">
            <ol className="sticky top-[calc(var(--spacing-nav)+2rem)] list-none space-y-1 border-l border-line">
              {CHAPTERS.map((c, i) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    className="group -ml-px flex items-baseline gap-3 border-l-2 border-transparent py-2 pl-4 no-underline transition-colors duration-(--dur-fast) ease-apex hover:border-apex"
                  >
                    <span className="font-perf text-micro text-fg-subtle transition-colors group-hover:text-apex">{pad(i)}</span>
                    <span className="font-display text-label font-bold uppercase text-fg-subtle transition-colors group-hover:text-fg">{c.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Chapters */}
          <div className="lg:col-span-8 lg:col-start-5">
            {CHAPTERS.map((c, i) => (
              <article
                key={c.id}
                id={c.id}
                className="reveal grid gap-4 border-t border-line py-10 first:border-t-0 first:pt-0 md:grid-cols-[5rem_1fr] md:gap-8 md:py-12"
              >
                <div className="flex items-center gap-3 md:block">
                  <span className="font-perf text-h2 font-bold leading-none text-apex/80">{pad(i)}</span>
                  <span aria-hidden className="slant inline-block h-1 w-8 bg-apex md:mt-4 md:block" />
                </div>
                <div className="max-w-[64ch]">
                  <h2 className="text-h3 font-extrabold uppercase">{c.label}</h2>
                  <div className="mt-5 space-y-4 text-body text-fg-muted">{c.body}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>

      {/* ══════ STATEMENT ══════ */}
      <section className="relative overflow-hidden border-y border-line-strong/60 bg-surface">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_100%_at_50%_100%,rgb(23_252_19/0.10),transparent_70%)]" />
        <Container className="relative py-section text-center">
          <span aria-hidden className="slant mx-auto mb-6 block h-1 w-12 bg-apex" />
          <p className="reveal mx-auto max-w-[22ch] font-display text-h1 font-extrabold uppercase text-fg">
            The game is the vehicle. <span className="accent-text">The person is the purpose.</span>
          </p>
        </Container>
      </section>

      {/* ══════ COACH'S WORD + JOIN ══════ */}
      <Section>
        <div className="grid gap-4 lg:grid-cols-12">
          <figure className="reveal relative flex flex-col justify-center overflow-hidden rounded-apex border border-line bg-[linear-gradient(160deg,var(--color-raised),var(--color-surface)_70%)] p-7 pt-14 shadow-card md:p-10 md:pt-16 lg:col-span-7">
            <span aria-hidden className="absolute -top-4 left-6 font-display text-[8rem] font-extrabold leading-none text-apex/15">&ldquo;</span>
            <blockquote className="relative font-display text-h4 font-bold leading-snug text-fg md:text-h3 md:leading-snug">
              &ldquo;Apex Academy is about more than baseball. It&apos;s about helping young athletes build a foundation for success in whatever path they choose next.&rdquo;
            </blockquote>
            <figcaption className="relative mt-6 flex items-center gap-3 font-display text-label font-bold uppercase text-apex">
              <span aria-hidden className="slant inline-block h-4 w-1.5 bg-apex" />
              Coach Gary
            </figcaption>
          </figure>

          <div className="reveal relative flex flex-col justify-between gap-6 overflow-hidden rounded-apex border border-apex/40 bg-[linear-gradient(160deg,rgb(23_252_19/0.09),var(--color-surface)_60%)] p-7 shadow-card md:p-10 lg:col-span-5">
            <div>
              <h3 className="text-h2 font-extrabold uppercase">
                Join <span className="accent-text">Apex</span>
              </h3>
              <p className="mt-3 text-body text-fg-muted">Ready to be part of something built for the players? Start here.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href="/join" size="lg">Register</Button>
              <Button href={CONTACT.instagram} variant="outline" size="lg" external>{CONTACT.instagramHandle}</Button>
            </div>
          </div>
        </div>
      </Section>
    </main>
  );
}
