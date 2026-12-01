"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CONTACT } from "@/lib/constants";
import { Button } from "@/components/ui";
import { DashCard, DashHeader, REG_STATUS, StatusPill, shortDate } from "@/components/dashboard/ui";
import { cn } from "@/components/ui/cn";
import { EVAL_METRICS, TEAM_OPTIONS } from "@/lib/evaluation";
import { normName, readSelectedPlayer, writeSelectedPlayer, getFamilyId } from "@/lib/family";
import { PlayerTabs } from "@/components/dashboard/PlayerTabs";
import { DOWN_PAYMENT_CENTS, DOWN_PAYMENT_LABEL, fmtDate, summarize, usd, type TuitionAccount, type TuitionInstallment, type TuitionPayment } from "@/lib/tuition";

type Reg = {
  id: string; status: string; player_name: string; player_profile_id: string | null; grad_year: string | null; primary_position: string | null;
  email: string | null; parent_email: string | null; data: Record<string, string> | null; created_at: string; updated_at: string;
  assigned_team: string | null; evaluation: Record<string, string> | null; evaluated_at: string | null;
};

/** What the family should know at each stage. */
const STAGE: Record<string, { headline: string; body: string; tone: "green" | "amber" | "red" | "neutral" }> = {
  received: { headline: "Registration Received", body: "Thanks for registering. Our staff has your information and will reach out with evaluation details.", tone: "neutral" },
  reviewing: { headline: "Under Review", body: "Coaches are evaluating your player. Tryout results, team assignment and the decision will appear here as soon as they're entered.", tone: "amber" },
  accepted: { headline: "Welcome To Apex", body: "Congratulations! Your player has been selected. Complete the next steps below to get ready for the season.", tone: "green" },
  declined: { headline: "Not Selected This Time", body: "Thank you for trying out with Apex. Every player's path is different. Reach out to a coach for feedback or future opportunities.", tone: "red" },
};

const STEPS = [
  { id: "received", label: "Submitted", detail: "Registration sent" },
  { id: "reviewing", label: "Evaluation", detail: "Coaches review the player" },
  { id: "decision", label: "Decision", detail: "Selection announced" },
];

/** Registration fields shown back to the family, grouped. */
const DETAILS: { title: string; rows: [string, string][] }[] = [
  { title: "Player", rows: [["dob", "Date of birth"], ["gradYear", "Grad year"], ["school", "School"], ["currentTeam", "Current team"], ["city", "Hometown"], ["state", "State"]] },
  { title: "Baseball", rows: [["primaryPosition", "Primary position"], ["secondaryPosition", "Secondary position"], ["bats", "Bats"], ["throws", "Throws"], ["height", "Height"], ["weight", "Weight"]] },
  { title: "Metrics", rows: [["exitVelo", "Exit velo"], ["pitchingVelo", "Pitching velo"], ["sixtyYard", "60-yard"], ["popTime", "Pop time"], ["gpa", "GPA"]] },
  { title: "Contact", rows: [["email", "Player email"], ["phone", "Player phone"], ["parentName", "Parent / guardian"], ["parentEmail", "Parent email"], ["parentPhone", "Parent phone"]] },
];

function stepIndex(status: string) {
  if (status === "received") return 0;
  if (status === "reviewing") return 1;
  return 2; // accepted / declined
}

type Down = { accountId: string; amount: number; due: string | null; state: "due" | "pending" | "paid" } | null;

/** The down payment for an accepted player, from their linked tuition account. */
async function loadDown(regId: string): Promise<Down> {
  const sb = createClient();
  const { data: a } = await sb.from("tuition_accounts").select("*").eq("registration_id", regId).maybeSingle();
  if (!a) return null;
  const [{ data: i }, { data: p }] = await Promise.all([
    sb.from("tuition_installments").select("*").eq("account_id", a.id),
    sb.from("tuition_payments").select("*").eq("account_id", a.id),
  ]);
  const sum = summarize(a as TuitionAccount, (i ?? []) as TuitionInstallment[], (p ?? []) as TuitionPayment[]);
  const dp = sum.schedule.find((s) => s.label === DOWN_PAYMENT_LABEL) ?? sum.schedule[0];
  if (!dp) return null;
  const state = dp.remaining_cents === 0 ? "paid" : sum.pending > 0 ? "pending" : "due";
  return { accountId: a.id, amount: dp.remaining_cents || dp.amount_cents, due: dp.due_date, state };
}

function DownPayment({ down }: { down: NonNullable<Down> }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function pay() {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/tuition/pay", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accountId: down.accountId, option: "next" }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.venmo) {
      setBusy(false);
      return setErr(j.error || "Couldn't start the payment. Please try again.");
    }
    window.location.href = j.venmo;
  }
  if (down.state === "paid") {
    return (
      <div className="mt-5 flex items-center gap-3 rounded-apex border border-apex/40 bg-apex/[0.06] px-4 py-3">
        <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-4 shrink-0 text-apex"><path d="M3.5 8.5l3 3 6-7" /></svg>
        <p className="text-body-sm text-fg"><span className="font-display font-bold uppercase">Down payment received.</span> Your spot is secured.</p>
      </div>
    );
  }
  return (
    <div className="relative mt-5 overflow-hidden rounded-apex border border-apex/50 bg-[linear-gradient(120deg,rgba(23,252,19,0.10),rgba(23,252,19,0.02)_60%)]">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
        <div>
          <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-apex">Next Step · Secure Your Spot</p>
          <p className="mt-1 font-display text-h3 font-extrabold uppercase text-fg">{usd(down.amount)} Down Payment</p>
          <p className="mt-1 text-body-sm text-fg-muted">
            {down.state === "pending"
              ? "Payment started. Staff confirm Venmo payments, usually within a day."
              : <>Due {fmtDate(down.due)}. Counts toward your season tuition. Paid on Venmo to <span className="font-semibold text-fg">@apex-baseball</span>.</>}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
          <Button onClick={pay} size="lg" loading={busy} disabled={busy}>{down.state === "pending" ? "Open Venmo Again" : `Pay ${usd(down.amount)} on Venmo`}</Button>
          <Link href="/account/tuition" className="text-center font-display text-micro font-bold uppercase text-fg-subtle no-underline hover:text-apex sm:text-right">View Tuition</Link>
        </div>
      </div>
      {err && <p role="alert" className="border-t border-apex/20 px-4 py-2 text-body-sm text-red-300 md:px-5">{err}</p>}
    </div>
  );
}

function StatusHero({ r, down }: { r: Reg; down: Down }) {
  const stage = STAGE[r.status] ?? STAGE.received;
  const idx = stepIndex(r.status);
  const decided = r.status === "accepted" || r.status === "declined";
  const accent = { green: "text-apex", amber: "text-amber-300", red: "text-red-300", neutral: "text-fg" }[stage.tone];

  return (
    <section className="relative overflow-hidden rounded-apex border border-line-strong/70 bg-[linear-gradient(135deg,var(--color-raised),var(--color-surface)_60%)] shadow-panel">
      <span aria-hidden className="slant absolute -top-px left-6 h-[3px] w-20 bg-apex shadow-glow-sm" />
      <div className="p-5 md:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-apex border border-line-strong bg-white/[0.04] px-2 py-0.5 font-display text-micro font-bold uppercase text-fg">Tryout Registration</span>
          {r.grad_year && <span className="rounded-apex border border-apex/50 bg-apex/[0.08] px-2 py-0.5 font-display text-micro font-bold uppercase text-apex">Class of {r.grad_year}</span>}
          {r.primary_position && <span className="rounded-apex border border-line-strong px-2 py-0.5 font-display text-micro font-bold uppercase text-fg-muted">{r.primary_position}</span>}
        </div>
        <h2 className="mt-3 text-h3 font-extrabold uppercase">{r.player_name}</h2>
        <p className={cn("mt-4 font-display text-h2 font-extrabold uppercase leading-none", accent)}>{stage.headline}</p>
        <p className="mt-3 max-w-[60ch] text-body text-fg-muted">{stage.body}</p>
        {r.status === "accepted" && r.assigned_team && (
          <p className="mt-4 inline-flex items-center gap-3 rounded-apex border border-apex/50 bg-apex/[0.08] px-4 py-2.5">
            <span className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Team</span>
            <span className="font-display text-h4 font-extrabold uppercase text-apex">{TEAM_OPTIONS.find((t) => t.value === r.assigned_team)?.label ?? r.assigned_team}</span>
          </p>
        )}
        {r.status === "accepted" && down && <DownPayment down={down} />}
      </div>

      {/* Progress */}
      <ol className="grid list-none grid-cols-3 border-t border-line">
        {STEPS.map((s, i) => {
          const done = i < idx || (i === idx && decided);
          const current = i === idx && !decided;
          const label = s.id === "decision" && decided ? (r.status === "accepted" ? "Accepted" : "Not selected") : s.label;
          return (
            <li key={s.id} className={cn("min-w-0 border-r border-line px-2.5 py-3.5 last:border-r-0 sm:px-4 sm:py-4 md:px-6", current && "bg-apex/[0.04]")}>
              <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <span
                  className={cn(
                    "relative isolate flex size-7 shrink-0 items-center justify-center font-perf text-micro font-bold",
                    done ? "text-ink" : current ? "text-apex" : "text-fg-subtle",
                  )}
                >
                  <span aria-hidden className={cn("slant absolute inset-0 -z-10 rounded-apex border", done ? (r.status === "declined" && s.id === "decision" ? "border-red-400 bg-red-400" : "border-apex bg-apex") : current ? "border-apex" : "border-line-strong")} />
                  {done ? (
                    <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-3.5"><path d="M3.5 8.5l3 3 6-7" /></svg>
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                <span className={cn("min-w-0 font-display text-micro font-bold uppercase leading-tight sm:text-body-sm", done || current ? "text-fg" : "text-fg-subtle")}>{label}</span>
              </div>
              <p className="mt-1.5 hidden text-body-sm text-fg-subtle sm:block">
                {i === 0 ? `Sent ${shortDate(r.created_at)}` : current ? "In progress" : done && i === 1 && r.evaluated_at ? `Evaluated ${shortDate(r.evaluated_at)}` : done && i === 1 ? "Complete" : done && i === 2 ? `Updated ${shortDate(r.updated_at)}` : s.detail}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function NextSteps({ status, down }: { status: string; down: Down }) {
  const items: { href: string; label: string; sub: string; external?: boolean }[] =
    status === "accepted"
      ? [
          ...(down && down.state !== "paid"
            ? [{ href: "/account/tuition", label: `Pay Your ${usd(DOWN_PAYMENT_CENTS)} Down Payment`, sub: down.state === "pending" ? "Awaiting staff confirmation" : `Due ${fmtDate(down.due)} · secures your spot` }]
            : []),
          { href: "/account/profile", label: "Complete Your Player Profile", sub: "Your recruiting profile and team roster listing" },
          ...(down && down.state !== "paid" ? [] : [{ href: "/account/tuition", label: "Review Tuition", sub: "Balance, schedule and payments" }]),
          { href: "/schedule", label: "See The Schedule", sub: "Practices, games and meetings" },
          { href: "/shop", label: "Get Your Apex Gear", sub: "Uniforms and team apparel" },
        ]
      : status === "declined"
        ? [
            { href: `mailto:${CONTACT.email}?subject=Tryout%20feedback`, label: "Ask For Feedback", sub: CONTACT.email, external: true },
            { href: "/events", label: "Upcoming Events", sub: "Camps and showcases open to all" },
          ]
        : [
            { href: "/account/profile", label: "Build Your Player Profile", sub: "Give coaches the full picture while they evaluate" },
            { href: "/schedule", label: "See The Schedule", sub: "Know what the season looks like" },
            { href: `mailto:${CONTACT.email}?subject=Tryout%20question`, label: "Questions?", sub: CONTACT.email, external: true },
          ];
  return (
    <DashCard title={status === "accepted" ? "Next Steps" : "While You Wait"} pad={false}>
      <ul className="list-none divide-y divide-line">
        {items.map((it, n) => (
          <li key={it.label}>
            <Link href={it.href} {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group flex min-h-16 items-center gap-4 px-5 py-3 no-underline transition-colors hover:bg-white/[0.03]">
              <span className="w-7 shrink-0 font-perf text-body-sm font-bold text-apex">{String(n + 1).padStart(2, "0")}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-body-sm font-bold uppercase text-fg transition-colors group-hover:text-apex">{it.label}</span>
                <span className="block truncate text-body-sm text-fg-subtle">{it.sub}</span>
              </span>
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-4 shrink-0 text-apex transition-transform group-hover:translate-x-1"><path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="square" /></svg>
            </Link>
          </li>
        ))}
      </ul>
    </DashCard>
  );
}

function EvaluationCard({ r }: { r: Reg }) {
  const ev = r.evaluation ?? {};
  const measured = EVAL_METRICS.filter((m) => ev[m.key]);
  if (!measured.length && !ev.summary) return null;
  return (
    <DashCard title="Tryout Results">
      {measured.length > 0 && (
        <div className="flex flex-wrap gap-px overflow-hidden rounded-apex border border-line bg-line">
          {measured.map((m) => (
            <div key={m.key} className="min-w-0 flex-1 basis-[9rem] bg-surface px-4 py-4">
              <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{m.label}</p>
              <p className="mt-1 font-perf text-h3 font-bold text-fg">
                {ev[m.key]}
                <span className="ml-1 font-display text-micro font-bold uppercase text-apex">{m.unit}</span>
              </p>
            </div>
          ))}
        </div>
      )}
      {ev.summary && (
        <div className={cn(measured.length > 0 && "mt-5")}>
          <p className="mb-1.5 font-display text-micro font-bold uppercase tracking-eyebrow text-apex">Coach&apos;s Summary</p>
          <p className="max-w-[75ch] whitespace-pre-line text-body text-fg-muted">{ev.summary}</p>
        </div>
      )}
      {r.evaluated_at && <p className="mt-4 text-body-sm text-fg-subtle">Evaluated {shortDate(r.evaluated_at)}</p>}
    </DashCard>
  );
}

function Submitted({ r }: { r: Reg }) {
  const d: Record<string, string> = { ...(r.data ?? {}), email: r.data?.email || r.email || "", parentEmail: r.data?.parentEmail || r.parent_email || "" };
  const groups = DETAILS.map((g) => ({ ...g, rows: g.rows.filter(([k]) => d[k]) })).filter((g) => g.rows.length);
  return (
    <DashCard title="What You Submitted">
      {groups.length ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g.title}>
              <p className="mb-2 font-display text-micro font-bold uppercase tracking-eyebrow text-apex">{g.title}</p>
              <dl className="divide-y divide-line border-y border-line">
                {g.rows.map(([k, label]) => (
                  <div key={k} className="flex justify-between gap-4 py-2 text-body-sm">
                    <dt className="text-fg-subtle">{label}</dt>
                    <dd className="truncate text-right font-semibold text-fg">{d[k]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-body-sm text-fg-muted">No details on file.</p>
      )}
      {(d.highlightUrl || d.notes) && (
        <div className="mt-5 space-y-2 border-t border-line pt-4 text-body-sm">
          {d.highlightUrl && <p><span className="text-fg-subtle">Highlights: </span><a href={d.highlightUrl} target="_blank" rel="noopener noreferrer" className="break-all text-apex no-underline hover:underline">{d.highlightUrl}</a></p>}
          {d.notes && <p className="text-fg-muted"><span className="text-fg-subtle">Notes: </span>{d.notes}</p>}
        </div>
      )}
      <p className="mt-5 text-body-sm text-fg-subtle">Need to change something? Email <a href={`mailto:${CONTACT.email}`} className="text-apex no-underline hover:underline">{CONTACT.email}</a>.</p>
    </DashCard>
  );
}

function EmptyState() {
  const steps = [
    { n: "01", t: "Register", d: "Fill out the tryout registration. It takes about 3–5 minutes." },
    { n: "02", t: "Evaluation", d: "Coaches evaluate your player and follow up with details." },
    { n: "03", t: "Decision", d: "Track your status right here and get your next steps." },
  ];
  return (
    <section className="relative overflow-hidden rounded-apex border border-line-strong/70 bg-[linear-gradient(135deg,var(--color-raised),var(--color-surface)_60%)] shadow-panel">
      <span aria-hidden className="slant absolute -top-px left-6 h-[3px] w-20 bg-apex shadow-glow-sm" />
      <div className="grid gap-6 p-5 md:grid-cols-[1fr_auto] md:items-end md:p-7">
        <div>
          <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Apex Academy Tryouts</p>
          <h2 className="mt-2 text-h2 font-extrabold uppercase">Earn Your <span className="accent-text">Spot</span></h2>
          <p className="mt-2 max-w-[56ch] text-body text-fg-muted">Register while signed in and you can follow your player&apos;s status here, from submission to decision.</p>
        </div>
        <Button href="/join" size="lg">Register For Tryouts</Button>
      </div>
      <ol className="grid list-none border-t border-line sm:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className="border-b border-line px-5 py-4 sm:border-b-0 sm:border-r sm:last:border-r-0 md:px-7">
            <span className="font-perf text-h4 font-bold text-apex">{s.n}</span>
            <p className="mt-1 font-display text-body-sm font-bold uppercase text-fg">{s.t}</p>
            <p className="mt-1 text-body-sm text-fg-subtle">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** One tab per player: the family's registrations grouped by player. */
const regKey = (r: Reg) => r.player_profile_id ?? `name:${normName(r.player_name)}`;

export default function RegistrationPage() {
  const [regs, setRegs] = useState<Reg[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [downs, setDowns] = useState<Record<string, Down>>({});

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const { data } = await sb
        .from("tryout_registrations")
        .select("id,status,player_name,player_profile_id,grad_year,primary_position,email,parent_email,data,created_at,updated_at,assigned_team,evaluation,evaluated_at")
        .eq("user_id", await getFamilyId(sb, user.id))
        .order("created_at", { ascending: false });
      const list = (data as Reg[]) ?? [];
      // Latest registration per player; down payments for each accepted one.
      const latestByPlayer = new Map<string, Reg>();
      for (const r of list) if (!latestByPlayer.has(regKey(r))) latestByPlayer.set(regKey(r), r);
      const accepted = [...latestByPlayer.values()].filter((r) => r.status === "accepted");
      const entries = await Promise.all(accepted.map(async (r) => [r.id, await loadDown(r.id)] as const));
      setDowns(Object.fromEntries(entries));
      const want = readSelectedPlayer();
      const keys = [...latestByPlayer.keys()].reverse();
      setActive(keys.find((k) => k === want) ?? keys[0] ?? null);
      setRegs(list);
    })();
  }, []);

  const groups = new Map<string, Reg[]>();
  for (const r of regs ?? []) groups.set(regKey(r), [...(groups.get(regKey(r)) ?? []), r]);
  // Tabs in the order players were first registered (newest registration still shows first within a player).
  const order = [...groups.entries()].sort((x, y) => x[1][x[1].length - 1].created_at.localeCompare(y[1][y[1].length - 1].created_at));
  const tabs = order.map(([id, rs]) => ({ id, label: rs[0].player_name, sub: REG_STATUS[rs[0].status]?.label ?? rs[0].status }));
  const [latest, ...earlier] = (active && groups.get(active)) || [];
  const down = latest ? downs[latest.id] ?? null : null;

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="Tryout"
        accent="Registration"
        intro={tabs.length > 1 ? "Each player's tryout status and next steps. Choose a player below." : "Follow your player's tryout status and next steps."}
        action={latest ? <Button href="/join" variant="outline" size="sm">Register Another Player</Button> : undefined}
      />
      {regs === null ? (
        <div className="h-72 animate-pulse rounded-apex bg-surface" />
      ) : !latest ? (
        <EmptyState />
      ) : (
        <>
          <PlayerTabs tabs={tabs} active={active} onSelect={(id) => { setActive(id); if (!id.startsWith("name:")) writeSelectedPlayer(id); }} />
          <div className="space-y-4">
            <StatusHero r={latest} down={down} />
            <EvaluationCard r={latest} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-5"><NextSteps status={latest.status} down={down} /></div>
              <div className="min-w-0 lg:col-span-7"><Submitted r={latest} /></div>
            </div>
            {earlier.length > 0 && (
              <DashCard title="Earlier Registrations" pad={false}>
                <ul className="list-none divide-y divide-line">
                  {earlier.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                      <span>
                        <span className="block font-display text-body-sm font-bold uppercase text-fg">{r.player_name}</span>
                        <span className="block text-body-sm text-fg-subtle">Submitted {shortDate(r.created_at)}</span>
                      </span>
                      <StatusPill tone={REG_STATUS[r.status]?.tone}>{REG_STATUS[r.status]?.label ?? r.status}</StatusPill>
                    </li>
                  ))}
                </ul>
              </DashCard>
            )}
          </div>
        </>
      )}
    </>
  );
}
