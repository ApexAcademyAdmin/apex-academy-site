import type { ReactNode } from "react";
import { Button, Eyebrow, PageHero, PhotoFrame, Section, SectionHeading } from "@/components/ui";

/** Small slanted tick used to lead list items. */
function Tick() {
  return <span aria-hidden className="slant mt-[0.45em] inline-block h-2.5 w-1 shrink-0 bg-apex/70" />;
}

/** Panel title inside a bordered panel. */
function PanelLabel({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return (
    <p className={`font-display text-label font-bold uppercase ${muted ? "text-fg-subtle" : "text-apex"}`}>{children}</p>
  );
}

const panel = "rounded-apex border border-line bg-[linear-gradient(180deg,var(--color-raised),var(--color-surface)_70%)] shadow-card";

export default function RisingProspectsPage() {
  return (
    <main>
      <PageHero
        title="Rising Prospects"
        accent="Combine"
        current="Combine"
        visual={<div className="mx-auto w-full max-w-[30rem] px-6 lg:mr-[4%]"><PhotoFrame slot="combine-hero" active priority sizes="(min-width: 1024px) 30rem, 90vw" /></div>}
        breadcrumb={[{ label: "Events", href: "/events" }]}
        intro="An annual prospect combine hosted by Apex Academy with guaranteed college coach attendance. Open to all players — free for Apex Academy athletes."
        actions={<Button href="#register" size="lg">Register</Button>}
      />

      {/* OVERVIEW */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="reveal lg:col-span-7">
            <Eyebrow className="mb-3">Annual Event</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              What Is the Rising Prospects <span className="accent-text">Combine?</span>
            </h2>
            <div className="mt-6 max-w-[64ch] space-y-4">
              <p className="text-body text-fg-muted">
                The Rising Prospects Combine is an annual evaluation and exposure event hosted by Apex Academy. The combine brings together prospects from across the region for professional-level athletic and baseball testing in front of guaranteed attending college coaches.
              </p>
              <p className="text-body text-fg-muted">
                Every participant receives a verified player profile through The Academy app — including all metrics, evaluations, and video collected throughout the event. Profiles are accessible to attending coaches and remain permanently available for recruiting purposes.
              </p>
              <p className="text-body text-fg-muted">
                Apex Academy athletes participate at no cost. External players are welcome to register for a fee.
              </p>
            </div>
          </div>

          <div className={`reveal overflow-hidden lg:col-span-5 ${panel}`}>
            <div className="p-6 md:p-7">
              <PanelLabel>Event Details</PanelLabel>
              <dl className="mt-4 divide-y divide-line">
                {[
                  { label: "Event", value: "Rising Prospects Combine" },
                  { label: "Hosted By", value: "Apex Academy" },
                  { label: "Frequency", value: "Annual" },
                  { label: "Location", value: "Greater Boston — TBA" },
                  { label: "College Coaches", value: "Guaranteed Attendance" },
                  { label: "Profiles", value: "The Academy App" },
                ].map((d) => (
                  <div key={d.label} className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <dt className="font-display text-micro font-bold uppercase text-fg-subtle">{d.label}</dt>
                    <dd className="text-right text-body-sm text-fg">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="border-t border-line-strong/60 bg-ink/40 p-6 md:p-7">
              <PanelLabel>Pricing</PanelLabel>
              <dl className="mt-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-body-sm text-fg-muted">Apex Academy Athletes</dt>
                  <dd className="font-display text-body-sm font-extrabold uppercase text-apex">Free</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-body-sm text-fg-muted">External Players</dt>
                  <dd className="text-right font-display text-body-sm font-bold text-fg">Registration Fee</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </Section>

      {/* WHAT'S TESTED */}
      <Section tone="surface" divider>
        <div className="reveal">
          <SectionHeading
            eyebrow="Combine Testing"
            title="What Gets"
            accent="Measured"
            intro={<p>Professional-grade testing across every measurable category. All results are verified and uploaded directly to player profiles through The Academy app.</p>}
          />
        </div>

        <ul className="reveal grid list-none grid-cols-2 gap-px overflow-hidden rounded-apex border border-line bg-line lg:grid-cols-4">
          {[
            { category: "Physical", metrics: ["Height", "Weight", "Wingspan"] },
            { category: "Speed", metrics: ["60 Yard Dash", "Home-to-First"] },
            { category: "Hitting", metrics: ["Exit Velocity", "Bat Speed"] },
            { category: "Arm Strength", metrics: ["Infield Velocity", "Outfield Velocity", "Catcher Velocity", "Pop Time"] },
            { category: "Pitching", metrics: ["Velocity", "Bullpen Evaluation", "Command", "Secondary Pitches"] },
            { category: "Defense", metrics: ["Fielding Actions", "Footwork", "Range", "Arm Accuracy"] },
            { category: "Catching", metrics: ["Receiving", "Blocking", "Pop Time", "Game Management"] },
            { category: "Video", metrics: ["Swing Film", "Defensive Clips", "Pitching Mechanics", "Game Highlights"] },
          ].map((c) => (
            <li key={c.category} className="bg-surface p-4 sm:p-5 md:p-6">
              <h3 className="text-body-sm font-extrabold uppercase sm:text-h4">{c.category}</h3>
              <ul className="mt-4 list-none space-y-2">
                {c.metrics.map((m) => (
                  <li key={m} className="flex gap-2 text-body-sm text-fg-muted sm:gap-2.5">
                    <Tick />
                    {m}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      {/* THE ACADEMY INTEGRATION */}
      <Section divider>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="reveal lg:col-span-6">
            <Eyebrow className="mb-3">Player Profiles</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Powered by <span className="accent-text">The Academy</span>
            </h2>
            <div className="mt-6 max-w-[60ch] space-y-4">
              <p className="text-body text-fg-muted">
                Every participant receives a verified player profile through The Academy app — included with registration at no additional cost.
              </p>
              <p className="text-body text-fg-muted">
                All metrics, evaluations, and video captured during the combine are uploaded directly to your profile. Attending college coaches have access to verified data in one place — making it easier to evaluate, follow up, and recruit.
              </p>
            </div>
          </div>

          <div className={`reveal border-l-2 border-l-apex p-6 md:p-7 lg:col-span-6 ${panel}`}>
            <PanelLabel>Your Profile Includes</PanelLabel>
            <ul className="mt-4 list-none divide-y divide-line">
              {["Verified Athletic Metrics", "Baseball-Specific Measurements", "Position Evaluations", "Video & Film", "Recruiting Contact Information", "Event Performance Data", "College Coach Accessibility"].map((item) => (
                <li key={item} className="flex gap-3 py-3 text-body-sm text-fg first:pt-0 last:pb-0">
                  <Tick />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* COLLEGE COACHES */}
      <Section tone="surface" divider>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="reveal lg:col-span-6">
            <Eyebrow className="mb-3">Exposure</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              College Coach <span className="accent-text">Attendance</span>
            </h2>
            <p className="mt-6 max-w-[60ch] text-body text-fg-muted">
              The Rising Prospects Combine guarantees college coach attendance. Programs from NCAA Division I, II, III, NAIA, and NJCAA are invited to evaluate prospects and access verified player data.
            </p>
          </div>

          <div className={`reveal p-6 md:p-7 lg:col-span-6 ${panel}`}>
            <PanelLabel muted>Coaches Receive</PanelLabel>
            <ul className="mt-4 list-none divide-y divide-line">
              {["Verified Prospect Metrics", "Player Evaluations", "Video Access via The Academy", "Recruiting Contact Information", "Event Performance Data"].map((item) => (
                <li key={item} className="flex gap-3 py-3 text-body-sm text-fg first:pt-0 last:pb-0">
                  <Tick />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* WHO SHOULD ATTEND */}
      <Section divider>
        <div className="reveal">
          <SectionHeading eyebrow="Who Should Attend" title="Built for" accent="Prospects" />
        </div>

        <ul className="reveal grid list-none grid-cols-1 gap-px overflow-hidden rounded-apex border border-line bg-line md:grid-cols-3">
          {[
            { title: "Apex Academy Athletes", desc: "Current Apex players across all teams participate for free. The combine is an extension of the development system — another opportunity to be evaluated and seen." },
            { title: "External Players", desc: "Players outside the Apex program are welcome to register. The combine provides access to the same professional testing, verified profiles, and college coach exposure." },
            { title: "College Coaches", desc: "Programs looking to evaluate and recruit prospects in the Greater Boston area. Verified data, video, and player profiles are provided for every participant." },
          ].map((a) => (
            <li key={a.title} className="bg-surface p-6 md:p-7">
              <span aria-hidden className="slant mb-5 block h-1 w-8 bg-apex" />
              <h3 className="text-h4 font-extrabold uppercase">{a.title}</h3>
              <p className="mt-2.5 text-body-sm text-fg-muted">{a.desc}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* REGISTRATION CTA */}
      <section id="register" className="relative overflow-hidden border-t border-line">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_90%_at_50%_100%,rgb(23_252_19/0.12),transparent_70%)]" />
        <div className="container-page relative py-section">
          <div className="reveal flex flex-col items-center text-center">
            <Eyebrow className="mb-3">Registration</Eyebrow>
            <h2 className="text-h1 font-extrabold uppercase">
              Get <span className="accent-text">Evaluated</span>
            </h2>
            <p className="mt-5 max-w-lg text-body text-fg-muted">
              Professional combine testing. Guaranteed college coach attendance. Verified player profiles through The Academy. One event that puts you on the map.
            </p>
            <p className="mt-3 text-body-sm text-fg-subtle">Apex Academy athletes participate for free.</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href="mailto:admin@apexacademy.gg" size="lg">Register Now</Button>
              <Button variant="outline" href="/events" size="lg">All Events</Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
