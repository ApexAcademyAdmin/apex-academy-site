import { Badge, Button, Card, CardArrow, Eyebrow, PageHero, PhotoFrame, Section } from "@/components/ui";

export default function EventsPage() {
  return (
    <main>
      <PageHero
        title="Apex"
        accent="Events"
        current="Events"
        visual={<div className="mx-auto w-full max-w-[30rem] px-6 lg:mr-[4%]"><PhotoFrame slot="events-hero" active priority sizes="(min-width: 1024px) 30rem, 90vw" /></div>}
        intro="Annual events and programs hosted by Apex Academy."
      />

      <Section>
        <div className="max-w-3xl">
          <Card href="/events/rising-prospects" className="reveal flex flex-col border-l-2 border-l-apex md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>Annual Event</Badge>
                <Badge tone="neutral">Combine</Badge>
              </div>
              <CardArrow />
            </div>
            <h2 className="mt-6 text-h3 font-extrabold uppercase text-fg transition-colors duration-(--dur-fast) group-hover:text-apex">
              Rising Prospects Combine
            </h2>
            <p className="mt-2.5 text-body-sm text-fg-muted">
              An annual prospect combine hosted by Apex Academy with guaranteed college coach attendance. Professional testing, verified player profiles through The Academy app, and direct college exposure. Free for Apex Academy athletes.
            </p>
            <ul className="mt-6 flex list-none flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5">
              {["Guaranteed Coaches", "Verified Profiles", "The Academy App", "Free for Apex Athletes"].map((t) => (
                <li key={t} className="flex items-center gap-2 font-display text-micro font-bold uppercase text-fg-subtle">
                  <span aria-hidden className="slant inline-block h-2.5 w-1 bg-apex/70" />
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Section>

      <section className="relative overflow-hidden border-t border-line">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_90%_at_50%_100%,rgb(23_252_19/0.10),transparent_70%)]" />
        <div className="container-page relative py-section">
          <div className="reveal flex flex-col items-center text-center">
            <Eyebrow className="mb-3">Questions</Eyebrow>
            <h2 className="text-h2 font-extrabold uppercase">
              Want to <span className="accent-text">Learn More?</span>
            </h2>
            <p className="mt-4 max-w-md text-body text-fg-muted">
              Contact us for more information about Apex Academy events and programs.
            </p>
            <div className="mt-8">
              <Button variant="outline" href="mailto:admin@apexacademy.gg">Contact Us</Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
