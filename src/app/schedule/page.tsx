import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHero, PhotoStack, Section } from "@/components/ui";
import { ApexCalendar } from "@/components/schedule/ApexCalendar";
import { entriesOn, nextEntryDate, noPracticeOn, type TeamId } from "@/lib/schedule";
import { dateKey, isValidMonth, monthGrid } from "@/lib/time";

export const metadata: Metadata = {
  title: "Schedule — Apex Academy",
  description: "Apex Academy program calendar: practices, games and meetings for every Apex team.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function SchedulePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main>
      <PageHero
        eyebrow="Program Calendar"
        title="Apex"
        accent="Schedule"
        current="Schedule"
        visual={<PhotoStack priority className="lg:h-[26rem]" items={[{ slot: "team-prospects" }, { slot: "team-premier" }, { slot: "schedule-hero" }]} />}
      />
      <Section>
        <Suspense fallback={<div className="min-h-[40rem] rounded-apex bg-surface/60" aria-busy="true" />}>
          <Calendar searchParams={searchParams} />
        </Suspense>
      </Section>
    </main>
  );
}

async function Calendar({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const sp = await searchParams;
  const today = dateKey(new Date());

  const team: TeamId = "all";

  const monthParam = typeof sp.month === "string" ? sp.month : undefined;
  // Open on the month of the next scheduled entry, so the calendar never opens empty when something is coming up.
  const month = isValidMonth(monthParam) ? monthParam : (nextEntryDate(today, team) ?? today).slice(0, 7);
  const days = monthGrid(month).map((d) => d.key);

  return <ApexCalendar month={month} today={today} team={team} entries={entriesOn(days, team)} noPractice={noPracticeOn(days, team)} />;
}
