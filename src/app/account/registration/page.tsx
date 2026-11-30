"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CONTACT } from "@/lib/constants";
import { Button } from "@/components/ui";
import { DashCard, DashHeader, REG_STATUS, StatusPill, shortDate } from "@/components/dashboard/ui";
import { cn } from "@/components/ui/cn";

type Reg = {
  id: string; status: string; player_name: string; grad_year: string | null; primary_position: string | null;
  email: string | null; parent_email: string | null; data: Record<string, string> | null; created_at: string; updated_at: string;
};

/** What the family should know at each stage. */
const STAGE: Record<string, { headline: string; body: string; tone: "green" | "amber" | "red" | "neutral" }> = {
  received: { headline: "Registration Received", body: "Thanks for registering. Our staff has your information and will reach out with evaluation details.", tone: "neutral" },
  reviewing: { headline: "Under Review", body: "Coaches are evaluating your player. You'll see the decision here as soon as it's made.", tone: "amber" },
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

function StatusHero({ r }: { r: Reg }) {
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
      </div>

      {/* Progress */}
      <ol className="grid list-none grid-cols-3 border-t border-line">
        {STEPS.map((s, i) => {
          const done = i < idx || (i === idx && decided);
          const current = i === idx && !decided;
          const label = s.id === "decision" && decided ? (r.status === "accepted" ? "Accepted" : "Not selected") : s.label;
          return (
            <li key={s.id} className={cn("border-r border-line px-4 py-4 last:border-r-0 md:px-6", current && "bg-apex/[0.04]")}>
              <div className="flex items-center gap-2">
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
                <span className={cn("font-display text-body-sm font-bold uppercase", done || current ? "text-fg" : "text-fg-subtle")}>{label}</span>
              </div>
              <p className="mt-1.5 hidden text-body-sm text-fg-subtle sm:block">
                {i === 0 ? `Sent ${shortDate(r.created_at)}` : current ? "In progress" : done && i === 2 ? `Updated ${shortDate(r.updated_at)}` : s.detail}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function NextSteps({ status }: { status: string }) {
  const items: { href: string; label: string; sub: string; external?: boolean }[] =
    status === "accepted"
      ? [
          { href: "/account/profile", label: "Complete Your Player Profile", sub: "Your recruiting profile and team roster listing" },
          { href: "/account/tuition", label: "Review Tuition", sub: "Balance, schedule and payments" },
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

export default function RegistrationPage() {
  const [regs, setRegs] = useState<Reg[] | null>(null);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      const { data } = await sb
        .from("tryout_registrations")
        .select("id,status,player_name,grad_year,primary_position,email,parent_email,data,created_at,updated_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setRegs((data as Reg[]) ?? []);
    })();
  }, []);

  const [latest, ...earlier] = regs ?? [];

  return (
    <>
      <DashHeader
        eyebrow="My Apex"
        title="Tryout"
        accent="Registration"
        intro="Follow your player's tryout status and next steps."
        action={latest ? <Button href="/join" variant="outline" size="sm">Register Another Player</Button> : undefined}
      />
      {regs === null ? (
        <div className="h-72 animate-pulse rounded-apex bg-surface" />
      ) : !latest ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          <StatusHero r={latest} />
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5"><NextSteps status={latest.status} /></div>
            <div className="lg:col-span-7"><Submitted r={latest} /></div>
          </div>
          {earlier.length > 0 && (
            <DashCard title="Other Registrations" pad={false}>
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
      )}
    </>
  );
}
