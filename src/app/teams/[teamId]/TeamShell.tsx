"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ALL_TEAMS } from "@/lib/team-data";
import { isTeamActive } from "@/lib/constants";
import { Container, Eyebrow, cn } from "@/components/ui";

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
      <header className="relative overflow-hidden border-b border-line pt-[calc(var(--spacing-nav)+2rem)] pb-10 md:pt-[calc(var(--spacing-nav)+3rem)] md:pb-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_15%_0%,rgb(23_252_19/0.07),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-10 hidden w-[34rem] opacity-[0.07] lg:block">
          <Image src="/logos/apex-a-mark.fcc03f.png" alt="" width={500} height={500} className="w-full object-contain" />
        </div>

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

          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="rise lg:col-span-8">
              <Eyebrow className="mb-4">{team.age} Division</Eyebrow>
              <h1 className="text-h1 font-extrabold uppercase">
                {team.name.split(" ").slice(0, -1).join(" ")}{" "}
                <span className="accent-text">{team.name.split(" ").pop()}</span>
              </h1>
              <p className="mt-5 max-w-[62ch] text-body-lg text-fg-muted">{team.description}</p>
            </div>

            {/* Stats — joined panels */}
            <dl className={cn(
              "rise grid divide-x divide-line overflow-hidden rounded-apex border border-line bg-surface/80 shadow-card backdrop-blur-sm lg:col-span-4 lg:ml-auto",
              team.roster.length > 0 ? "grid-cols-2 sm:max-w-sm lg:w-full" : "w-fit min-w-40 grid-cols-1",
            )}>
              {[{ l: "Record", v: team.record }, ...(team.roster.length > 0 ? [{ l: "Roster", v: String(team.roster.length) }] : [])].map((s) => (
                <div key={s.l} className="flex flex-col gap-2 px-5 py-4">
                  <dt className="font-display text-micro font-bold uppercase text-fg-subtle">{s.l}</dt>
                  <dd className="font-perf text-h2 font-bold leading-none text-fg">{s.v}</dd>
                </div>
              ))}
            </dl>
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
