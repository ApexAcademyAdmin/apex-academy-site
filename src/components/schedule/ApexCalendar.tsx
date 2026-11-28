import Link from "next/link";
import { cn } from "@/components/ui";
import { TEAM_FILTERS, TEAM_LABELS, TYPE_LABELS, timeRange, type CalendarEntry, type EntryType, type TeamId } from "@/lib/schedule";
import { longDay, monthGrid, monthLabel, shiftMonth } from "@/lib/time";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* Type colours — all shades of the brand: games lead in solid Apex green. */
const TYPE_STYLE: Record<EntryType, { cell: string; dot: string; text: string }> = {
  game: { cell: "border-apex/50 bg-apex/[0.09]", dot: "bg-apex", text: "text-apex" },
  meeting: { cell: "border-fg/30 bg-white/[0.05]", dot: "bg-fg", text: "text-fg" },
  practice: { cell: "border-apex-deep/60 bg-surface", dot: "bg-apex-deep", text: "text-apex-bright/80" },
};

function href(month: string, team: TeamId) {
  const q = new URLSearchParams({ month });
  if (team !== "all") q.set("team", team);
  return `/schedule?${q.toString()}`;
}

function NavButton({ to, label, children, current }: { to: string; label?: string; children: React.ReactNode; current?: boolean }) {
  return (
    <Link
      href={to}
      scroll={false}
      aria-label={label}
      aria-current={current ? "date" : undefined}
      className="group relative isolate flex h-11 min-w-11 items-center justify-center px-3 font-display text-label font-bold uppercase text-fg-muted no-underline transition-colors duration-(--dur-fast) ease-apex hover:text-fg focus-visible:outline-none"
    >
      <span
        aria-hidden
        className="slant absolute inset-y-0 inset-x-1 -z-10 rounded-apex border border-line-strong bg-raised transition-colors duration-(--dur-base) ease-apex group-hover:border-apex group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-apex"
      />
      {children}
    </Link>
  );
}

export function ApexCalendar({
  month,
  today,
  team,
  entries,
  noPractice,
}: {
  month: string;
  today: string;
  team: TeamId;
  entries: CalendarEntry[];
  noPractice: { date: string; name: string }[];
}) {
  const grid = monthGrid(month);
  const byDay = new Map<string, CalendarEntry[]>();
  for (const e of entries) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);
  const todayMonth = today.slice(0, 7);
  const monthHasEntries = entries.some((e) => e.date.startsWith(month));

  return (
    <div>
      {/* Header: month + navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-h2 font-extrabold uppercase" aria-live="polite">
          {monthLabel(month)}
        </h2>
        <nav aria-label="Change month" className="flex items-center gap-1">
          <NavButton to={href(shiftMonth(month, -1), team)} label="Previous month">
            <span aria-hidden>←</span>
          </NavButton>
          <NavButton to={href(todayMonth, team)} current={month === todayMonth}>Today</NavButton>
          <NavButton to={href(shiftMonth(month, 1), team)} label="Next month">
            <span aria-hidden>→</span>
          </NavButton>
        </nav>
      </div>

      {/* Team filter + legend */}
      <div className="mt-6 flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Filter by team" className="-mx-1 flex flex-wrap gap-1">
          {TEAM_FILTERS.map((t) => {
            const active = t === team;
            return (
              <Link
                key={t}
                href={href(month, t)}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative isolate flex min-h-10 items-center px-4 font-display text-label font-bold uppercase no-underline transition-colors duration-(--dur-fast) ease-apex focus-visible:outline-none",
                  active ? "text-ink" : "text-fg-subtle hover:text-fg",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "slant absolute inset-y-0 inset-x-1 -z-10 rounded-apex transition-colors duration-(--dur-base) ease-apex group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-apex",
                    active ? "bg-apex" : "group-hover:bg-white/[0.05]",
                  )}
                />
                {TEAM_LABELS[t]}
              </Link>
            );
          })}
        </nav>
        <ul aria-label="Legend" className="flex list-none flex-wrap gap-x-5 gap-y-2">
          {(["game", "practice", "meeting"] as EntryType[]).map((t) => (
            <li key={t} className="flex items-center gap-2 font-display text-micro font-bold uppercase text-fg-subtle">
              <span aria-hidden className={cn("slant inline-block h-3 w-1.5", TYPE_STYLE[t].dot)} />
              {TYPE_LABELS[t]}
            </li>
          ))}
        </ul>
      </div>

      {/* Month grid */}
      <div className="mt-5">
        <div aria-hidden className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="pb-2 text-center font-display text-micro font-bold uppercase text-fg-subtle sm:pl-2.5 sm:text-left">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {grid.map(({ key, inMonth }) => {
            const list = byDay.get(key) ?? [];
            const off = noPractice.find((n) => n.date === key);
            const isToday = key === today;
            const lead = list[0]?.type;
            const label = `${longDay(key)}${list.length ? `, ${list.map((e) => `${TEAM_LABELS[e.team]} ${e.title}`).join(", ")}` : ""}${off ? `, ${off.name}, no practice` : ""}`;
            return (
              <div
                key={key}
                role="group"
                aria-label={label}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "relative flex min-h-14 flex-col rounded-apex border p-1.5 transition-colors duration-(--dur-fast) sm:min-h-32 sm:p-2.5",
                  lead ? TYPE_STYLE[lead].cell : "border-line/70 bg-surface",
                  !inMonth && "opacity-35",
                )}
              >
                <span
                  className={cn(
                    "relative isolate flex size-6 items-center justify-center self-center font-display text-body-sm font-bold sm:self-start",
                    isToday ? "text-ink" : list.length ? "text-fg" : "text-fg-subtle",
                  )}
                >
                  {isToday && <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex bg-apex shadow-glow-sm" />}
                  {Number(key.slice(8))}
                </span>

                {/* Mobile: one slanted marker per entry */}
                {list.length > 0 && (
                  <span aria-hidden className="mt-1 flex justify-center gap-1 sm:hidden">
                    {list.slice(0, 3).map((e, i) => (
                      <span key={i} className={cn("slant h-2.5 w-1.5", TYPE_STYLE[e.type].dot)} />
                    ))}
                  </span>
                )}
                {off && <span aria-hidden className="mx-auto mt-1 h-0.5 w-4 bg-line-strong sm:hidden" />}

                {/* Desktop: details */}
                <span className="mt-auto hidden space-y-2 pt-2 sm:block">
                  {off && (
                    <span className="block">
                      <span className="block text-micro font-semibold leading-tight text-fg-muted">{off.name}</span>
                      <span className="block font-display text-micro font-bold uppercase text-fg-subtle">No practice</span>
                    </span>
                  )}
                  {list.map((e, i) => (
                    <span key={i} className={cn("block border-l-2 border-current pl-2 leading-tight", TYPE_STYLE[e.type].text)}>
                      <span className={cn("block font-display text-micro font-bold uppercase", TYPE_STYLE[e.type].text)}>
                        {team === "all" ? `${TEAM_LABELS[e.team]} · ` : ""}{TYPE_LABELS[e.type]}
                      </span>
                      {e.type !== "practice" && <span className="mt-0.5 block font-display text-label font-extrabold uppercase text-fg">{e.title}</span>}
                      {timeRange(e) && <span className="mt-0.5 block whitespace-nowrap text-micro text-fg-muted">{timeRange(e)} ET</span>}
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agenda list — carries full details (and is the main view on phones) */}
      <div className="mt-10">
        <h3 className="font-display text-h4 font-extrabold uppercase">This Month</h3>
        {monthHasEntries ? (
          <ol className="mt-4 list-none divide-y divide-line rounded-apex border border-line bg-surface shadow-card">
            {entries
              .filter((e) => e.date.startsWith(month))
              .map((e, i) => (
                <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-4 p-4 sm:grid-cols-[7rem_1fr_auto] sm:items-center sm:px-6">
                  <div>
                    <div className="font-display text-micro font-bold uppercase text-fg-subtle">{longDay(e.date).split(",")[0].slice(0, 3)}</div>
                    <div className="font-perf text-h3 font-bold leading-none text-fg">{Number(e.date.slice(8))}</div>
                  </div>
                  <div className="min-w-0">
                    <div className={cn("flex items-center gap-2 font-display text-micro font-bold uppercase", TYPE_STYLE[e.type].text)}>
                      <span aria-hidden className={cn("slant inline-block h-3 w-1.5", TYPE_STYLE[e.type].dot)} />
                      {TEAM_LABELS[e.team]} · {TYPE_LABELS[e.type]}
                    </div>
                    <div className="mt-1 font-display text-body font-extrabold uppercase text-fg">{e.title}</div>
                    {e.location && <div className="mt-0.5 text-body-sm text-fg-subtle">{e.location}</div>}
                  </div>
                  {timeRange(e) && (
                    <div className="col-start-2 text-body-sm font-semibold text-fg-muted sm:col-start-auto sm:text-right">{timeRange(e)} ET</div>
                  )}
                </li>
              ))}
          </ol>
        ) : (
          <p className="mt-4 rounded-apex border border-dashed border-line bg-surface/60 px-6 py-8 text-center text-body-sm text-fg-subtle">
            No practices, games or meetings scheduled this month.
          </p>
        )}
      </div>
    </div>
  );
}
