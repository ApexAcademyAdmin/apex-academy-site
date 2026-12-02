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
import { bundleStates, type BundleOrder } from "@/lib/bundle";
import { useFamilyEmails } from "@/lib/use-family-emails";
import { Button } from "@/components/ui";

type Kid = { id: string | null; name: string; team: string | null; sub: string; pct: number | null; reg: string | null; balance: number | null; overdue: boolean; bundle: "needed" | "ordered" | "paid" | null };
type Stats = { kids: Kid[]; tuitionDue: number; unpaid: number; photos: number };
type Admin = {
  billed: number; collected: number; outstanding: number; toConfirm: number; toConfirmCount: number; overdue: number; collectedMonth: number;
  regs: { total: number; review: number; accepted: number; declined: number; week: number; byTeam: { team: string; n: number }[] };
  store: { revenue: number; due: number; dueCount: number; toFulfill: number; total: number };
  bundles: { paid: number; ordered: number; needed: number; total: number; missing: { id: string; name: string; email: string; userId: string | null; state: "needed" | "ordered" }[] };
  families: number; players: number;
  balances: { id: string; name: string; email: string; userId: string | null; balance: number; overdue: boolean }[];
  recentRegs: { id: string; name: string; status: string; at: string; team: string | null }[];
};
type Logins = { reminders?: boolean; logins: number; activated: number; waiting: { email: string; player: string }[]; newThisWeek: number };

function Tile({ label, value, sub, href, tone }: { label: string; value: string; sub?: string; href: string; tone?: "green" | "amber" }) {
  return (
    <Link href={href} className="group relative block overflow-hidden rounded-apex border border-line bg-surface p-5 no-underline shadow-card transition-[border-color] duration-(--dur-base) hover:border-apex/50">
      <span aria-hidden className="slant absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-apex transition-transform duration-(--dur-slow) group-hover:scale-x-100" />
      <p className="font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{label}</p>
      <p className={cn("mt-2 leading-none", /^[\d—$%.,/]+$/.test(value) ? "font-perf text-h2 font-bold" : "pt-1 font-display text-h4 font-extrabold uppercase", tone === "amber" ? "text-amber-300" : tone === "green" ? "text-apex" : "text-fg")}>{value}</p>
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
    ...(k.bundle ? [{ label: "Starter Bundle", value: k.bundle === "paid" ? <span className="text-apex">Paid</span> : k.bundle === "ordered" ? <StatusPill tone="amber">Awaiting payment</StatusPill> : <StatusPill tone="amber">Required</StatusPill>, href: "/account/tuition#starter-bundle" }] : []),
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

function SectionLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <p className="flex items-center gap-2.5 font-display text-label font-bold uppercase tracking-eyebrow text-apex"><span aria-hidden className="slant inline-block h-3 w-1 bg-apex" />{children}</p>
      {action}
    </div>
  );
}

const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function ListRow({ href, title, sub, right }: { href: string; title: string; sub?: string; right: ReactNode }) {
  return (
    <li>
      <Link href={href} className="flex min-h-12 items-center justify-between gap-3 px-5 py-2.5 no-underline transition-colors hover:bg-white/[0.03]">
        <span className="min-w-0">
          <span className="block truncate font-display text-body-sm font-bold uppercase text-fg">{title}</span>
          {sub && <span className="block truncate text-body-sm text-fg-subtle">{sub}</span>}
        </span>
        <span className="shrink-0">{right}</span>
      </Link>
    </li>
  );
}

const allLink = (href: string, label = "All →") => <Link href={href} className="font-display text-micro font-bold uppercase text-apex no-underline hover:underline">{label}</Link>;
const sectionLink = (href: string, label: string) => <Link href={href} className="font-display text-micro font-bold uppercase text-fg-subtle no-underline hover:text-apex">{label} →</Link>;

/** Staff home: the whole program at a glance — money owed and collected, tryouts, store, families and logins. */
function AdminHome({ a, logins }: { a: Admin | null; logins: Logins | null }) {
  const emailsOf = useFamilyEmails();
  if (!a) return <div className="mb-6 h-96 animate-pulse rounded-apex bg-surface md:mb-8" />;
  const pct = a.billed ? Math.round((a.collected / a.billed) * 100) : 0;
  const actPct = logins?.logins ? Math.round((logins.activated / logins.logins) * 100) : 0;
  return (
    <>
      <section aria-label="Tuition" className="mb-6 md:mb-8">
        <SectionLabel action={sectionLink("/account/staff/tuition", "Tuition Accounts")}>Tuition</SectionLabel>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Tile label="Owed To Apex" value={usd(a.outstanding)} sub={`of ${usd(a.billed)} billed`} href="/account/staff/tuition" tone={a.outstanding ? "amber" : undefined} />
          <Tile label="Collected" value={usd(a.collected)} sub={`${usd(a.collectedMonth)} this month`} href="/account/staff/tuition" tone="green" />
          <Tile label="To Confirm" value={usd(a.toConfirm)} sub={a.toConfirmCount ? `${plural(a.toConfirmCount, "Venmo payment")} to check` : "Nothing waiting"} href="/account/staff/tuition" tone={a.toConfirmCount ? "amber" : undefined} />
          <Tile label="Overdue" value={String(a.overdue)} sub={a.overdue ? `${plural(a.overdue, "family", "families")} past a due date` : "No one past due"} href="/account/staff/tuition" tone={a.overdue ? "amber" : undefined} />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Tuition collected" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-apex" style={{ width: `${pct}%` }} />
          </div>
          <span className="shrink-0 font-display text-micro font-bold uppercase text-fg-subtle">{pct}% collected</span>
        </div>
      </section>

      <section aria-label="Tryouts" className="mb-6 md:mb-8">
        <SectionLabel action={sectionLink("/account/staff/registrations", "Tryouts & Evaluations")}>Tryouts</SectionLabel>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Tile label="Signups" value={String(a.regs.total)} sub={a.regs.week ? `${a.regs.week} new this week` : "No new this week"} href="/account/staff/registrations" />
          <Tile label="To Review" value={String(a.regs.review)} sub={a.regs.review ? "Waiting on an evaluation" : "All caught up"} href="/account/staff/registrations" tone={a.regs.review ? "amber" : undefined} />
          <Tile label="Accepted" value={String(a.regs.accepted)} sub={a.regs.byTeam.length ? a.regs.byTeam.map((t) => `${t.team.replace("Apex ", "")} ${t.n}`).join(" · ") : "No placements yet"} href="/account/staff/registrations" tone={a.regs.accepted ? "green" : undefined} />
          <Tile label="Not Selected" value={String(a.regs.declined)} sub="Decisions sent" href="/account/staff/registrations" />
        </div>
      </section>

      <section aria-label="Families and store" className="mb-6 md:mb-8">
        <SectionLabel action={sectionLink("/account/staff/players", "Player Profiles")}>Families &amp; Store</SectionLabel>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Tile label="Families" value={String(a.families)} sub={plural(a.players, "player profile")} href="/account/staff/players" />
          <Tile label="Logins Activated" value={logins ? `${logins.activated}/${logins.logins}` : "—"} sub={logins ? `${actPct}% have signed in` : "Loading"} href="/account/staff/players" tone={logins && logins.activated === logins.logins ? "green" : undefined} />
          <Tile label="Store Revenue" value={usd(a.store.revenue)} sub={plural(a.store.total, "order")} href="/account/staff/orders" tone={a.store.revenue ? "green" : undefined} />
          <Tile label="Orders Awaiting Payment" value={usd(a.store.due)} sub={a.store.dueCount ? `${plural(a.store.dueCount, "order")}${a.store.toFulfill ? ` · ${a.store.toFulfill} to fulfill` : ""}` : a.store.toFulfill ? `${a.store.toFulfill} paid, to fulfill` : "All paid"} href="/account/staff/orders" tone={a.store.dueCount ? "amber" : undefined} />
        </div>
      </section>

      <section aria-label="Starter bundles" className="mb-6 md:mb-8">
        <SectionLabel action={sectionLink("/account/staff/bundles", "Starter Bundles")}>Starter Bundles</SectionLabel>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          <Tile label="Bundles Paid" value={`${a.bundles.paid}/${a.bundles.total}`} sub={a.bundles.total ? `${Math.round((a.bundles.paid / a.bundles.total) * 100)}% of rostered players` : "No rostered players"} href="/account/staff/bundles" tone={a.bundles.total && a.bundles.paid === a.bundles.total ? "green" : undefined} />
          <Tile label="Awaiting Payment" value={String(a.bundles.ordered)} sub={a.bundles.ordered ? "Ordered, Venmo not confirmed" : "None waiting"} href="/account/staff/bundles" tone={a.bundles.ordered ? "amber" : undefined} />
          <Tile label="Not Ordered" value={String(a.bundles.needed)} sub={a.bundles.needed ? "Players still need sizes" : "Everyone has ordered"} href="/account/staff/bundles" tone={a.bundles.needed ? "amber" : undefined} />
          <Tile label="Weekly Reminders" value={logins ? (logins.reminders ? "On" : "Off") : "—"} sub={logins?.reminders ? "Mondays 9am to families who owe" : "Not sending to families yet"} href="/account/staff/tuition" tone={logins?.reminders ? "green" : undefined} />
        </div>
        {a.bundles.missing.length > 0 && (
          <DashCard title="Starter Bundle Still Needed" className="mt-4" pad={false}>
            <ul className="max-h-80 list-none divide-y divide-line overflow-y-auto">
              {a.bundles.missing.map((m) => (
                <ListRow key={m.id} href="/account/staff/bundles" title={m.name} sub={emailsOf(m.userId, m.email).join(" · ")}
                  right={<StatusPill tone="amber">{m.state === "ordered" ? "Awaiting payment" : "Not ordered"}</StatusPill>} />
              ))}
            </ul>
          </DashCard>
        )}
      </section>

      <div className="mb-6 grid gap-4 md:mb-8 lg:grid-cols-12">
        <DashCard title="Who Owes" action={allLink("/account/staff/tuition")} className="lg:col-span-7" pad={false}>
          {a.balances.length ? (
            <ul className="list-none divide-y divide-line">
              {a.balances.map((b) => (
                <ListRow key={b.id} href="/account/staff/tuition" title={b.name} sub={emailsOf(b.userId, b.email).join(" · ")}
                  right={<span className={cn("font-perf text-body font-bold", b.overdue ? "text-red-300" : "text-fg")}>{usd(b.balance)}</span>} />
              ))}
            </ul>
          ) : <p className="px-5 py-8 text-body-sm text-fg-muted">Every family is paid up.</p>}
        </DashCard>
        <div className="grid content-start gap-4 lg:col-span-5">
          <DashCard title="Latest Tryout Signups" action={allLink("/account/staff/registrations")} pad={false}>
            {a.recentRegs.length ? (
              <ul className="list-none divide-y divide-line">
                {a.recentRegs.map((r) => {
                  const st = REG_STATUS[r.status];
                  return <ListRow key={r.id} href="/account/staff/registrations" title={r.name} sub={[fmtDay(r.at), r.team].filter(Boolean).join(" · ")}
                    right={st ? <StatusPill tone={st.tone}>{st.label}</StatusPill> : <span className="text-body-sm text-fg-muted">{r.status}</span>} />;
                })}
              </ul>
            ) : <p className="px-5 py-8 text-body-sm text-fg-muted">No signups yet.</p>}
          </DashCard>
          <DashCard title="Haven't Signed In Yet" pad={false}>
            {!logins ? <div className="m-5 h-16 animate-pulse rounded-apex bg-ink" />
              : logins.waiting.length ? (
                <ul className="max-h-80 list-none divide-y divide-line overflow-y-auto">
                  {logins.waiting.map((w) => (
                    <li key={w.email} className="flex min-h-11 items-center justify-between gap-3 px-5 py-2">
                      <span className="min-w-0 truncate font-display text-body-sm font-bold uppercase text-fg">{w.player || "Family"}</span>
                      <span className="min-w-0 truncate text-body-sm text-fg-subtle">{w.email}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="px-5 py-8 text-body-sm text-fg-muted">Every family has signed in.</p>}
          </DashCard>
        </div>
      </div>
    </>
  );
}

export default function DashboardHome() {
  const [role, setRole] = useState<DashboardRole>("applicant");
  const [name, setName] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [logins, setLogins] = useState<Logins | null>(null);
  const upcoming: CalendarEntry[] = upcomingEntries(dateKey(new Date()), 5);

  useEffect(() => {
    (async () => {
      const ctx = await loadDashboardContext();
      if (!ctx) return;
      setRole(ctx.role);
      setName(ctx.firstName);
      const sb = createClient();
      const uid = ctx.familyId;
      const [prof, regs, orders, saves, accts, famOrders] = await Promise.all([
        sb.from("player_profiles").select("*").eq("user_id", uid).order("created_at"),
        sb.from("tryout_registrations").select("status,player_name,player_profile_id,created_at").eq("user_id", uid).order("created_at", { ascending: false }),
        sb.from("store_orders").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "pending"),
        sb.from("photo_saves").select("photo_src", { count: "exact", head: true }).eq("user_id", ctx.user.id),
        sb.from("tuition_accounts").select("*").eq("user_id", uid),
        sb.from("store_orders").select("id,order_number,status,total_cents,user_id,created_at,items").eq("user_id", uid),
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
      const bStates = bundleStates(accounts, (famOrders.data ?? []) as BundleOrder[]);
      const RANK = { needed: 0, ordered: 1, paid: 2 } as const;
      const regList = (regs.data ?? []) as { status: string; player_name: string; player_profile_id: string | null }[];
      const tuitionOf = (match: (a: TuitionAccount & { player_profile_id: string | null }) => boolean) => {
        const t = sums.filter((x) => match(x.a));
        const b = t.map((x) => bStates.get(x.a.id)?.state ?? "needed").sort((p, q) => RANK[p] - RANK[q])[0] ?? null;
        return { balance: t.length ? t.reduce((n, x) => n + x.sum.balance, 0) : null, overdue: t.some((x) => x.sum.schedule.some((i) => i.state === "overdue")), bundle: b };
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
      setStats(s);
      if (ctx.role === "admin") {
        fetch("/api/staff/overview").then((r) => (r.ok ? r.json() : null)).then((j) => setLogins(j)).catch(() => setLogins(null));
        const [ta, ti, tp, rg, so, pp] = await Promise.all([
          sb.from("tuition_accounts").select("*"),
          sb.from("tuition_installments").select("*"),
          sb.from("tuition_payments").select("*"),
          sb.from("tryout_registrations").select("id,player_name,status,created_at,assigned_team").order("created_at", { ascending: false }),
          sb.from("store_orders").select("id,order_number,status,total_cents,user_id,created_at,items"),
          sb.from("player_profiles").select("id", { count: "exact", head: true }).not("user_id", "is", null),
        ]);
        const payments = (tp.data ?? []) as TuitionPayment[];
        const all = ((ta.data ?? []) as TuitionAccount[]).map((acc) => ({
          acc,
          sum: summarize(acc, ((ti.data ?? []) as TuitionInstallment[]).filter((i) => i.account_id === acc.id), payments.filter((x) => x.account_id === acc.id)),
        }));
        const isOverdue = (x: (typeof all)[number]) => x.sum.schedule.some((i) => i.state === "overdue");
        const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
        const regs = (rg.data ?? []) as { id: string; player_name: string; status: string; created_at: string; assigned_team: string | null }[];
        const latest = new Map<string, (typeof regs)[number]>();
        for (const r of regs) if (!latest.has(r.player_name.toLowerCase())) latest.set(r.player_name.toLowerCase(), r);
        const players = [...latest.values()];
        const teamCount = new Map<string, number>();
        for (const r of players) if (r.status === "accepted" && r.assigned_team) teamCount.set(r.assigned_team, (teamCount.get(r.assigned_team) ?? 0) + 1);
        const orders = (so.data ?? []) as BundleOrder[];
        const accts = (ta.data ?? []) as TuitionAccount[];
        const bs = bundleStates(accts, orders);
        const bundleMissing = accts.filter((x) => bs.get(x.id)?.state !== "paid").sort((x, y) => x.player_name.localeCompare(y.player_name));
        const PAID = ["paid", "processing", "fulfilled", "shipped", "delivered"];
        setAdmin({
          billed: all.reduce((n, x) => n + x.acc.total_cents, 0),
          collected: all.reduce((n, x) => n + x.sum.paid, 0),
          outstanding: all.reduce((n, x) => n + x.sum.balance, 0),
          toConfirm: all.reduce((n, x) => n + x.sum.pending, 0),
          toConfirmCount: payments.filter((x) => x.status === "pending").length,
          overdue: all.filter(isOverdue).length,
          collectedMonth: payments.filter((x) => x.status === "paid" && x.paid_at && Date.parse(x.paid_at) >= monthStart.getTime()).reduce((n, x) => n + x.amount_cents, 0),
          regs: {
            total: players.length,
            review: players.filter((r) => r.status === "received" || r.status === "reviewing").length,
            accepted: players.filter((r) => r.status === "accepted").length,
            declined: players.filter((r) => r.status === "declined").length,
            week: regs.filter((r) => Date.now() - Date.parse(r.created_at) < 7 * 86400000).length,
            byTeam: [...teamCount].map(([team, n]) => ({ team: TEAM_LABEL[team] ?? team, n })),
          },
          store: {
            revenue: orders.filter((o) => PAID.includes(o.status)).reduce((n, o) => n + o.total_cents, 0),
            due: orders.filter((o) => o.status === "pending").reduce((n, o) => n + o.total_cents, 0),
            dueCount: orders.filter((o) => o.status === "pending").length,
            toFulfill: orders.filter((o) => o.status === "paid" || o.status === "processing").length,
            total: orders.filter((o) => o.status !== "cancelled").length,
          },
          bundles: {
            paid: accts.filter((x) => bs.get(x.id)?.state === "paid").length,
            ordered: accts.filter((x) => bs.get(x.id)?.state === "ordered").length,
            needed: accts.filter((x) => bs.get(x.id)?.state === "needed").length,
            total: accts.length,
            missing: bundleMissing.map((x) => ({ id: x.id, name: x.player_name, email: x.email, userId: x.user_id, state: bs.get(x.id)?.state === "ordered" ? "ordered" as const : "needed" as const })),
          },
          families: new Set(all.map((x) => x.acc.user_id).filter(Boolean)).size,
          players: pp.count ?? 0,
          balances: all.filter((x) => x.sum.balance > 0).sort((x, y) => y.sum.balance - x.sum.balance).slice(0, 8)
            .map((x) => ({ id: x.acc.id, name: x.acc.player_name, email: x.acc.email, userId: x.acc.user_id, balance: x.sum.balance, overdue: isOverdue(x) })),
          recentRegs: regs.slice(0, 6).map((x) => ({ id: x.id, name: x.player_name, status: x.status, at: x.created_at, team: x.assigned_team ? TEAM_LABEL[x.assigned_team] ?? x.assigned_team : null })),
        });
      }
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
      <DashHeader eyebrow="Dashboard" title={isNew ? "Welcome To" : "Welcome Back,"} accent={greeting ? `${greeting}.` : ""} intro={role === "admin" ? "The whole program at a glance: tuition, registrations, orders and families." : "Everything for your Apex season in one place."} />

      {role === "admin" && <AdminHome a={admin} logins={logins} />}

      {role !== "admin" && <>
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

      </>}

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
          {role === "admin" ? (
            <>
              <DashLink href="/account/staff/tuition" label="Tuition Accounts" sub="Balances, schedules, record payments" />
              <DashLink href="/account/staff/bundles" label="Starter Bundles" sub="Who has ordered, paid and picked up" />
              <DashLink href="/account/staff/registrations" label="Tryouts & Evaluations" sub="Evaluate tryouts and place players" />
              <DashLink href="/account/staff/players" label="Player Profiles" sub="Every player and family login" />
              <DashLink href="/account/staff/orders" label="All Orders" sub="Store orders and Venmo payments" />
              <DashLink href="/schedule" label="Program Calendar" sub="Practices, games and events" />
            </>
          ) : <>
          <DashLink href="/account/profile" label="Player Profiles" sub="Position, metrics, highlights" />
          <DashLink href="/join" label="Tryout Registration" sub="Apply for the upcoming season" />
          <DashLink href="/shop" label="Apex Store" sub="Official apparel and gear" />
          <DashLink href="/gallery" label="Team Gallery" sub="Photos from every event" />
          <DashLink href={CONTACT.instagram} label="Follow On Instagram" sub={CONTACT.instagramHandle} external />
          </>}
        </DashCard>
      </div>
    </>
  );
}
