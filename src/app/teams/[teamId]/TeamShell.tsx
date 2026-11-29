"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ALL_TEAMS } from "@/lib/team-data";
import { isTeamActive } from "@/lib/constants";
import { Backdrop, Container, Eyebrow, PhotoStack, cn } from "@/components/ui";
import type { PhotoSlotId } from "@/lib/photos";

export function TeamShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const teamId = pathname.split("/")[2];
  const team = ALL_TEAMS[teamId];

  // Don't wrap game/score/player sub-routes — they have their own headers
  const isSubRoute = pathname.includes("/game/") || pathname.includes("/player/");
  if (isSubRoute) return <>{children}</>;
  if (!team) return <main>{children}</main>;

  // For /teams/[teamId] and /teams/[teamId]/schedule — show the hero
  return (
    <main>
      {/* ── HERO ── */}
      <header className="relative overflow-hidden border-b border-line-strong/60 pt-[calc(var(--spacing-nav)+2.5rem)] pb-12 md:pt-[calc(var(--spacing-nav)+3.5rem)] md:pb-14">
        <Backdrop markClassName="hidden lg:block -right-24 top-1/2 w-[44rem] -translate-y-1/2 opacity-[0.05]" />
        <span aria-hidden className="absolute bottom-0 left-0 h-0.5 w-24 bg-apex md:w-40" />

        <Container className="relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-micro font-bold uppercase text-fg-subtle">
              <li className="flex items-center gap-2">
                <Link href="/teams" className="no-underline transition-colors duration-(--dur-fast) hover:text-fg">Teams</Link>
                <span aria-hidden className="text-line-strong">/</span>
              </li>
              <li aria-current="page" className="text-apex">{team.name}</li>
            </ol>
          </nav>

          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="rise lg:col-span-6">
              <Eyebrow className="mb-6">{team.age} Division</Eyebrow>
              <h1 className="text-display font-extrabold uppercase">
                {team.name.split(" ").slice(0, -1).join(" ")}{" "}
                <span className="accent-text">{team.name.split(" ").pop()}</span>
              </h1>
              <p className="mt-7 max-w-[54ch] text-body-lg text-fg-muted">{team.description}</p>
              {/* Stats — joined panels */}
              <dl className={cn(
                "mt-8 grid divide-x divide-line overflow-hidden rounded-apex border border-line bg-surface/80 shadow-card backdrop-blur-sm",
                team.roster.length > 0 ? "grid-cols-2 sm:max-w-sm" : "w-fit min-w-40 grid-cols-1",
              )}>
                {[{ l: "Record", v: team.record }, ...(team.roster.length > 0 ? [{ l: "Roster", v: String(team.roster.length) }] : [])].map((s) => (
                  <div key={s.l} className="flex flex-col gap-2 px-5 py-4">
                    <dt className="font-display text-micro font-bold uppercase text-fg-subtle">{s.l}</dt>
                    <dd className="font-perf text-h2 font-bold leading-none text-fg">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-6">
              <PhotoStack priority items={[{ slot: "teams-hero-left" }, { slot: "teams-hero-right" }, { slot: `team-${team.id}` as PhotoSlotId }]} />
            </div>
          </div>

          {/* Team selector */}
          <nav aria-label="Teams" className="mt-8 flex flex-wrap items-center gap-2 md:mt-10">
            {["10u", "12u", "14u", "prospects", "premier"].filter(isTeamActive).map((id) => ALL_TEAMS[id]).filter(Boolean).map((t) => {
              const active = t.id === teamId;
              return (
                <Link
                  key={t.id}
                  href={`/teams/${t.id}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative isolate inline-flex min-h-11 items-center px-5 font-display text-label font-bold uppercase tracking-button no-underline transition-colors duration-(--dur-fast) ease-apex focus-visible:outline-none",
                    active ? "text-apex" : "text-fg-subtle hover:text-fg",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "slant absolute inset-y-0 inset-x-1 -z-10 rounded-apex border transition-[background-color,border-color] duration-(--dur-base) ease-apex",
                      "group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-[3px] group-focus-visible:outline-apex",
                      active ? "border-apex/70 bg-apex/[0.1]" : "border-line-strong bg-raised group-hover:border-apex/50",
                    )}
                  />
                  {t.age}
                </Link>
              );
            })}
          </nav>
        </Container>
      </header>

      {children}
    </main>
  );
}
