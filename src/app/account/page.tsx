"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { loadDashboardContext, type DashboardRole } from "@/lib/dashboard";
import { upcomingEntries, timeRange, type CalendarEntry } from "@/lib/schedule";
import { dateKey } from "@/lib/time";
import { CONTACT } from "@/lib/constants";
import { DashCard, DashHeader, DashLink, REG_STATUS, StatusPill } from "@/components/dashboard/ui";
import { profileCompletion, TEAM_LABEL, toValues } from "@/lib/player-profile";
import { playerFor, playerName, type FamilyPlayer } from "@/lib/family";
import { summarize, usd, type TuitionAccount, type TuitionInstallment, type TuitionPayment } from "@/lib/tuition";
import { cn } from "@/components/ui/cn";
import { Button } from "@/components/ui";

type Kid = { id: string | null; name: string; team: string | null; sub: string; pct: number | null; reg: string | null; balance: number | null; overdue: boolean };
type Stats = { kids: Kid[]; tuitionDue: number; unpaid: number; photos: number; staffRegs?: number; staffUnpaid?: number };

function Tile({ label, value, sub, href, tone }: { label: string; value: string; sub?: string; href: string; tone?: "green" | "amber" }) {
  return (
    <Link href={href} className="group relative block overflow-hidden rounded-apex border border-line bg-surface p-5 no-underline shadow-card transition-[border-color] duration-(--dur-base) hover:border-apex/50">
      <span aria-hidden className="slant absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) group-hover:scale-x-100" />
      <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{label}</p>
      <p className={cn("mt-2 leading-none", /^[\d—$%.]+$/.test(value) ? "font-perf text-h2 font-bold" : "pt-1 font-display text-h4 font-extrabold uppercase", tone === "amber" ? "text-amber-300" : tone === "green" ? "text-apex" : "text-fg")}>{value}</p>
      {sub && <p className="mt-2 text-body-sm text-fg-muted">{sub}</p>}
    </Link>
  );
}

function KidCard({ k }: { k: Kid }) {
  const reg = k.reg ? REG_STATUS[k.reg] : null;
  const q = k.id ? `?player=${k.id}` : "";
  const rows: { label: string; value: ReactNode; href: string }[] = [
    { label: "Profile", value: k.pct === null ? <span className="text-fg-muted">Create</span> : <span className={k.pct === 100 ? "text-apex" : "text-fg"}>{k.pct}%</span>, href: k.id ? `/account/profile${q}` : "/account/profile?player=new" },
    { label: "Tryout", value: reg ? <StatusPill tone={reg.tone}>{reg.label}</StatusPill> : <span className="text-fg-muted">Register</span>, href: reg ? `/account/registration${q}` : "/join" },
    { label: "Tuition", value: k.balance === null ? <span className="text-fg-subtle">—</span> : k.balance === 0 ? <span className="text-apex">Paid</span> : <span className={k.overdue ? "text-red-300" : "text-fg"}>{usd(k.balance)} due</span>, href: "/account/tuition" },
  ];
  return (
    <div className="relative overflow-hidden rounded-apex border border-line bg-surface shadow-card">
      <span aria-hidden className="slant absolute -top-px left-5 h-[3px] w-14 bg-apex" />
      <div className="flex items-center gap-3 px-5 pb-3 pt-5">
        <span aria-hidden className="relative isolate flex size-10 shrink-0 items-center justify-center font-display text-body-sm font-extrabold uppercase text-ink">
          <span className="slant absolute inset-0 -z-10 rounded-apex bg-apex" />
          {k.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-h4 font-extrabold uppercase leading-tight text-fg">{k.name}</span>
          <span className="block truncate text-body-sm text-fg-subtle">{[k.team, k.sub].filter(Boolean).join(" · ") || "Profile not started"}</span>
        </span>
      </div>
      <ul className="list-none divide-y divide-line border-t border-line">
        {rows.map((r) => (
          <li key={r.label}>
            <Link href={r.href} className="group flex min-h-11 items-center justify-between gap-3 px-5 py-2 no-underline transition-colors hover:bg-white/[0.03]">
              <span className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle group-hover:text-fg">{r.label}</span>
              <span className="font-display text-body-sm font-bold">{r.value}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DashboardHome() {
  const [role, setRole] = useState<DashboardRole>("applicant");
  const [name, setName] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const upcoming: CalendarEntry[] = upcomingEntries(dateKey(new Date()), 5);

  useEffect(() => {
    (async () => {
      const ctx = await loadDashboardContext();
      if (!ctx) return;
      setRole(ctx.role);
      setName(ctx.firstName);
      const sb = createClient();
      const uid = ctx.familyId;
      const [prof, regs, orders, saves, accts] = await Promise.all([
        sb.from("player_profiles").select("*").eq("user_id", uid).order("created_at"),
        sb.from("tryout_registrations").select("status,player_name,player_profile_id,created_at").eq("user_id", uid).order("created_at", { ascending: false }),
        sb.from("store_orders").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "pending"),
        sb.from("photo_saves").select("photo_src", { count: "exact", head: true }).eq("user_id", ctx.user.id),
        sb.from("tuition_accounts").select("*").eq("user_id", uid),
      ]);
      const players = (prof.data ?? []) as FamilyPlayer[];
      const accounts = (accts.data ?? []) as (TuitionAccount & { player_profile_id: string | null })[];
      const ids = accounts.map((a) => a.id);
      const [inst, pays] = ids.length
        ? await Promise.all([sb.from("tuition_installments").select("*").in("account_id", ids), sb.from("tuition_payments").select("*").in("account_id", ids)])
        : [{ data: [] }, { data: [] }];
      const sums = accounts.map((a) => ({
        a,
        sum: summarize(a, ((inst.data ?? []) as TuitionInstallment[]).filter((i) => i.account_id === a.id), ((pays.data ?? []) as TuitionPayment[]).filter((x) => x.account_id === a.id)),
      }));
      const regList = (regs.data ?? []) as { status: string; player_name: string; player_profile_id: string | null }[];
      const tuitionOf = (match: (a: TuitionAccount & { player_profile_id: string | null }) => boolean) => {
        const t = sums.filter((x) => match(x.a));
        return { balance: t.length ? t.reduce((n, x) => n + x.sum.balance, 0) : null, overdue: t.some((x) => x.sum.schedule.some((i) => i.state === "overdue")) };
      };

      // One card per player: profiles first, then anyone who only has a registration or tuition so far.
      const kids: Kid[] = players.map((p) => ({
        id: p.id,
        name: playerName(p) || "Unnamed Player",
        team: typeof p.apex_team === "string" ? TEAM_LABEL[p.apex_team] ?? null : null,
        sub: [p.graduation_year && `Class of ${p.graduation_year}`, p.primary_position].filter(Boolean).join(" · "),
        pct: profileCompletion(toValues(p as Record<string, unknown>)),
        reg: regList.find((r) => playerFor(r, [p]))?.status ?? null,
        ...tuitionOf((a) => !!playerFor(a, [p])),
      }));
      const seen = new Set(kids.map((k) => k.name.toLowerCase()));
      for (const n of [...regList.map((r) => r.player_name), ...accounts.map((a) => a.player_name)]) {
        const key = n.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        kids.push({
          id: null,
          name: n,
          team: null,
          sub: "No profile yet",
          pct: null,
          reg: regList.find((r) => r.player_name.toLowerCase() === key)?.status ?? null,
          ...tuitionOf((a) => a.player_name.toLowerCase() === key),
        });
      }
      const s: Stats = { kids, tuitionDue: sums.reduce((n, x) => n + x.sum.balance, 0), unpaid: orders.count ?? 0, photos: saves.count ?? 0 };
      if (ctx.role === "admin") {
        const [r, o] = await Promise.all([
          sb.from("tryout_registrations").select("id", { count: "exact", head: true }).in("status", ["received", "reviewing"]),
          sb.from("store_orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
        ]);
        s.staffRegs = r.count ?? 0;
        s.staffUnpaid = o.count ?? 0;
      }
      setStats(s);
    })();
  }, []);


  // Families are greeted as a family (never by a child's name or an email handle); brand-new accounts get a welcome.
  const lastNames = [...new Set((stats?.kids ?? []).map((k) => k.name.split(/\s+/).slice(1).join(" ")).filter(Boolean))];
  const isNew = role !== "admin" && stats?.kids.length === 0;
  const greeting = role === "admin"
    ? name
    : !stats ? "" : stats.kids.length === 0 ? "Apex" : lastNames.length === 1 ? `${lastNames[0]} Family` : "Apex Family";

  return (
    <>
      <DashHeader eyebrow="Dashboard" title={isNew ? "Welcome To" : "Welcome Back,"} accent={greeting ? `${greeting}.` : ""} intro="Everything for your Apex season in one place." />

      {/* Players */}
      <section aria-label="Your players" className="mb-6 md:mb-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2.5 font-display text-label font-bold uppercase tracking-eyebrow text-apex"><span aria-hidden className="slant inline-block h-3 w-1 bg-apex" />{stats && stats.kids.length > 1 ? "Your Players" : "Your Player"}</p>
          {stats && stats.kids.length > 0 && <Link href="/account/profile?player=new" className="font-display text-micro font-bold uppercase text-fg-subtle no-underline hover:text-apex">+ Add Player</Link>}
        </div>
        {!stats ? (
          <div className="h-40 animate-pulse rounded-apex bg-surface" />
        ) : stats.kids.length === 0 ? (
          <div className="relative overflow-hidden rounded-apex border border-line-strong/70 bg-[linear-gradient(135deg,var(--color-raised),var(--color-surface)_60%)] p-5 shadow-panel md:p-7">
            <span aria-hidden className="slant absolute -top-px left-6 h-[3px] w-20 bg-apex shadow-glow-sm" />
            <h2 className="text-h3 font-extrabold uppercase">Add Your <span className="accent-text">Player</span></h2>
            <p className="mt-2 max-w-[60ch] text-body text-fg-muted">Start with your player&apos;s profile, then register for tryouts. Have more than one player? Add each of them. Everything stays in this one account.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button href="/account/profile">Add Player</Button>
              <Button href="/join" variant="outline">Register For Tryouts</Button>
            </div>
          </div>
        ) : (
          <div className={cn("grid gap-3 md:gap-4", stats.kids.length > 1 && "md:grid-cols-2 xl:grid-cols-3")}>
            {stats.kids.map((k) => <KidCard key={k.id ?? k.name} k={k} />)}
          </div>
        )}
      </section>

      {/* Family tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
        <Tile label={stats && stats.kids.length > 1 ? "Family Tuition Due" : "Tuition Due"} value={stats ? usd(stats.tuitionDue) : "—"} sub={stats?.tuitionDue ? "View schedule and pay" : "Nothing due"} href="/account/tuition" tone={stats?.tuitionDue ? "amber" : undefined} />
        <Tile label="Orders Due" value={stats ? String(stats.unpaid) : "—"} sub={stats?.unpaid ? "Awaiting Venmo payment" : "Nothing due"} href="/account/orders" tone={stats?.unpaid ? "amber" : undefined} />
        <Tile label="My Photos" value={stats ? String(stats.photos) : "—"} sub="Saved from the gallery" href="/account/photos" />
      </div>

      {role === "admin" && stats && (
        <div className="mt-3 grid grid-cols-2 gap-3 md:mt-4 md:gap-4">
          <Tile label="Staff · Registrations to review" value={String(stats.staffRegs ?? 0)} href="/account/staff/registrations" tone={stats.staffRegs ? "amber" : undefined} />
          <Tile label="Staff · Orders awaiting payment" value={String(stats.staffUnpaid ?? 0)} href="/account/staff/orders" tone={stats.staffUnpaid ? "amber" : undefined} />
        </div>
      )}

      <div className="mt-6 grid gap-4 md:mt-8 lg:grid-cols-12">
        {/* Up next */}
        <DashCard title="Up Next" action={<Link href="/schedule" className="font-display text-micro font-bold uppercase text-apex no-underline hover:underline">Full Calendar →</Link>} className="lg:col-span-7" pad={false}>
          {upcoming.length ? (
            <ul className="list-none divide-y divide-line">
              {upcoming.map((e, i) => {
                const d = new Date(`${e.date}T12:00:00Z`);
                return (
                  <li key={i} className="flex items-center gap-4 px-5 py-3.5">
                    <span className="flex w-12 shrink-0 flex-col items-center rounded-apex border border-line bg-ink py-1.5">
                      <span className="font-display text-micro font-bold uppercase text-apex">{d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</span>
                      <span className="font-perf text-h4 font-bold leading-none text-fg">{d.getUTCDate()}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-body-sm font-bold uppercase text-fg">{e.title}</span>
                      <span className="block text-body-sm text-fg-subtle">
                        {d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })}
                        {timeRange(e) ? ` · ${timeRange(e)}` : ""}
                        {e.location ? ` · ${e.location}` : ""}
                      </span>
                    </span>
                    <StatusPill tone={e.type === "game" ? "green" : "neutral"}>{e.type}</StatusPill>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-8 text-body-sm text-fg-muted">No upcoming events yet.</p>
          )}
        </DashCard>

        {/* Quick links */}
        <DashCard title="Quick Links" className="lg:col-span-5" pad={false}>
          <DashLink href="/account/profile" label="Player Profiles" sub="Position, metrics, highlights" />
          <DashLink href="/join" label="Tryout Registration" sub="Apply for the upcoming season" />
          <DashLink href="/shop" label="Apex Store" sub="Official apparel and gear" />
          <DashLink href="/gallery" label="Team Gallery" sub="Photos from every event" />
          <DashLink href={CONTACT.instagram} label="Follow On Instagram" sub={CONTACT.instagramHandle} external />
        </DashCard>
      </div>
    </>
  );
}
