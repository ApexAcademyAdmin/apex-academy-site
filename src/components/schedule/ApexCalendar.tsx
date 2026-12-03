import Link from "next/link";
import { cn } from "@/components/ui";
import { TEAM_LABELS, TYPE_LABELS, timeRange, type CalendarEntry, type EntryType, type TeamId } from "@/lib/schedule";
import { longDay, monthGrid, monthLabel, shiftMonth } from "@/lib/time";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/* Type colours — all shades of the brand: games lead in solid Apex green. */
const TYPE_STYLE: Record<EntryType, { chip: string; bar: string; dot: string; text: string }> = {
  game: { chip: "bg-apex/[0.12] border-apex/45", bar: "bg-apex", dot: "bg-apex", text: "text-apex" },
  practice: { chip: "bg-apex-deep/[0.16] border-apex-deep/60", bar: "bg-apex-deep", dot: "bg-apex-deep", text: "text-apex-bright" },
  meeting: { chip: "bg-white/[0.06] border-line-strong", bar: "bg-fg", dot: "bg-fg", text: "text-fg" },
};

/** Program-wide entries read as their title ("Program Practice"); team entries as "Premier · Game". */
function kicker(e: CalendarEntry) {
  return e.team === "all" ? e.title : `${TEAM_LABELS[e.team]} · ${TYPE_LABELS[e.type]}`;
}
function showTitle(e: CalendarEntry) {
  return e.team !== "all" && e.title !== TYPE_LABELS[e.type];
}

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

      {/* Legend */}
      <div className="mt-6 flex justify-end border-y border-line py-4">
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
            const label = `${longDay(key)}${list.length ? `, ${list.map((e) => (e.team === "all" ? e.title : `${TEAM_LABELS[e.team]} ${e.title}`)).join(", ")}` : ""}${off ? `, ${off.name}, no practice` : ""}`;
            const weekend = [5, 6].includes(grid.findIndex((g) => g.key === key) % 7);
            return (
              <div
                key={key}
                role="group"
                aria-label={label}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "relative flex min-h-16 flex-col rounded-apex border p-1.5 sm:min-h-36 sm:p-2",
                  isToday ? "border-apex/70 shadow-[inset_0_0_0_1px_rgb(23_252_19/0.25)]" : "border-line",
                  inMonth ? (weekend ? "bg-raised/40" : "bg-surface") : "bg-ink/60",
                )}
              >
                {/* Date */}
                <div className="flex items-center justify-center sm:justify-between">
                  <span
                    className={cn(
                      "relative isolate flex h-6 min-w-6 items-center justify-center px-1 font-perf text-label font-bold",
                      isToday ? "text-ink" : !inMonth ? "text-fg-subtle/40" : list.length ? "text-fg" : "text-fg-subtle",
                    )}
                  >
                    {isToday && <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex bg-apex shadow-glow-sm" />}
                    {Number(key.slice(8))}
                  </span>
                  {isToday && <span className="hidden font-display text-micro font-bold uppercase text-apex sm:block">Today</span>}
                </div>

                {/* Mobile: one slanted marker per entry */}
                {list.length > 0 && (
                  <span aria-hidden className={cn("mt-1.5 flex justify-center gap-1 sm:hidden", !inMonth && "opacity-40")}>
                    {list.slice(0, 3).map((e, i) => (
                      <span key={i} className={cn("slant h-2.5 w-1.5", TYPE_STYLE[e.type].dot)} />
                    ))}
                  </span>
                )}
                {off && <span aria-hidden className="mx-auto mt-1.5 h-0.5 w-4 bg-line-strong sm:hidden" />}

                {/* Desktop: event cards — every card reserves a time line */}
                <div className={cn("mt-2 hidden flex-col gap-1.5 sm:flex", !inMonth && "opacity-40")}>
                  {off && (
                    <div className="rounded-apex border border-dashed border-line-strong px-2 py-1.5">
                      <div className="truncate text-micro font-semibold text-fg-muted">{off.name}</div>
                      <div className="font-display text-micro font-bold uppercase text-fg-subtle">No practice</div>
                    </div>
                  )}
                  {list.map((e, i) => (
                    <div key={i} tabIndex={e.location ? 0 : undefined} aria-label={e.location ? `${e.title}, ${timeRange(e) ?? ""}, at ${e.location}` : undefined} className="group/ev relative rounded-apex outline-none focus-visible:ring-2 focus-visible:ring-apex">
                    <div className={cn("relative overflow-hidden rounded-apex border py-1.5 pl-3 pr-2", TYPE_STYLE[e.type].chip, e.location && "cursor-default")}>
                      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-[3px]", TYPE_STYLE[e.type].bar)} />
                      <div className={cn("truncate font-display text-micro font-extrabold uppercase leading-tight", TYPE_STYLE[e.type].text)}>{kicker(e)}</div>
                      {showTitle(e) && <div className="mt-0.5 truncate font-display text-micro font-bold uppercase leading-tight text-fg">{e.title}</div>}
                      {timeRange(e) && (
                        <div className="mt-1 flex items-start gap-1.5 text-micro leading-tight text-fg-muted">
                          <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} className="mt-px size-3 shrink-0">
                            <circle cx="8" cy="8" r="6.25" />
                            <path d="M8 4.75V8l2.25 1.5" strokeLinecap="round" />
                          </svg>
                          {timeRange(e)}
                        </div>
                      )}
                    </div>
                    {e.location && (
                      // Hover / keyboard-focus card with the details that don't fit in the day box.
                      <div className={cn("invisible absolute top-full z-30 w-64 pt-2 opacity-0 transition-opacity duration-150 group-hover/ev:visible group-hover/ev:opacity-100 group-focus-within/ev:visible group-focus-within/ev:opacity-100", weekend ? "right-0" : "left-0")}>
                        <div className="relative overflow-hidden rounded-apex border border-line-strong bg-raised p-4 shadow-card">
                          <span aria-hidden className={cn("absolute inset-x-0 top-0 h-[3px]", TYPE_STYLE[e.type].bar)} />
                          <div className={cn("font-display text-micro font-extrabold uppercase", TYPE_STYLE[e.type].text)}>{kicker(e)}</div>
                          {showTitle(e) && <div className="mt-0.5 font-display text-body font-extrabold uppercase leading-tight text-fg">{e.title}</div>}
                          <div className="mt-2 text-body-sm text-fg-muted">{longDay(e.date)}</div>
                          {timeRange(e) && <div className="text-body-sm font-semibold text-fg">{timeRange(e)} ET</div>}
                          <div className="mt-3 flex items-start gap-2 border-t border-line pt-3 text-body-sm text-fg">
                            <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} className="mt-0.5 size-4 shrink-0 text-apex">
                              <path d="M8 14.5s4.75-4.2 4.75-8A4.75 4.75 0 003.25 6.5c0 3.8 4.75 8 4.75 8z" strokeLinejoin="round" />
                              <circle cx="8" cy="6.5" r="1.6" />
                            </svg>
                            <span>{e.location}</span>
                          </div>
                          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.location)}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-display text-micro font-bold uppercase text-apex hover:underline focus-visible:underline">Get Directions →</a>
                        </div>
                      </div>
                    )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Agenda list — phones only, where day boxes are too small for details */}
      <div className="mt-10 sm:hidden">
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
                    <div className={cn("flex items-center gap-2 font-display font-bold uppercase", e.team === "all" ? "text-body font-extrabold" : "text-micro", TYPE_STYLE[e.type].text)}>
                      <span aria-hidden className={cn("slant inline-block w-1.5", e.team === "all" ? "h-4" : "h-3", TYPE_STYLE[e.type].dot)} />
                      {kicker(e)}
                    </div>
                    {showTitle(e) && <div className="mt-1 font-display text-body font-extrabold uppercase text-fg">{e.title}</div>}
                    {e.location && <div className="mt-0.5 text-body-sm text-fg-subtle">{e.location}</div>}
                  </div>
                  {timeRange(e) && (
                    <div className="col-start-2 flex items-center gap-2 text-body-sm font-semibold text-fg-muted sm:col-start-auto sm:justify-end">
                      <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} className="size-4 shrink-0">
                        <circle cx="8" cy="8" r="6.25" />
                        <path d="M8 4.75V8l2.25 1.5" strokeLinecap="round" />
                      </svg>
                      {timeRange(e)} ET
                    </div>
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
