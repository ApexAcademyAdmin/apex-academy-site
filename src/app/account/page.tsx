"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { loadDashboardContext, type DashboardRole } from "@/lib/dashboard";
import { upcomingEntries, timeRange, type CalendarEntry } from "@/lib/schedule";
import { dateKey } from "@/lib/time";
import { CONTACT } from "@/lib/constants";
import { DashCard, DashHeader, DashLink, REG_STATUS, StatusPill } from "@/components/dashboard/ui";
import { profileCompletion, type ProfileValues } from "@/lib/player-profile";
import { cn } from "@/components/ui/cn";

type Stats = { profilePct: number; reg: string | null; unpaid: number; photos: number; staffRegs?: number; staffUnpaid?: number };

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
      const uid = ctx.user.id;
      const [prof, reg, orders, saves] = await Promise.all([
        sb.from("player_profiles").select("*").eq("user_id", uid).maybeSingle(),
        sb.from("tryout_registrations").select("status").eq("user_id", uid).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        sb.from("store_orders").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "pending"),
        sb.from("photo_saves").select("photo_src", { count: "exact", head: true }).eq("user_id", uid),
      ]);
      const pv = Object.fromEntries(Object.entries((prof.data ?? {}) as Record<string, unknown>).map(([k, x]) => [k, x == null ? "" : String(x)])) as ProfileValues;
      const s: Stats = { profilePct: prof.data ? profileCompletion(pv) : 0, reg: reg.data?.status ?? null, unpaid: orders.count ?? 0, photos: saves.count ?? 0 };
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

  const regInfo = stats?.reg ? REG_STATUS[stats.reg] : null;

  return (
    <>
      <DashHeader eyebrow="Dashboard" title="Welcome Back," accent={name ? `${name}.` : ""} intro="Everything for your Apex season in one place." />

      {/* Status tiles */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Tile label="Player Profile" value={stats ? `${stats.profilePct}%` : "—"} sub={stats && stats.profilePct < 100 ? "Finish your profile" : "Complete"} href="/account/profile" tone={stats && stats.profilePct === 100 ? "green" : undefined} />
        <Tile label="Registration" value={regInfo ? regInfo.label : "None"} sub={regInfo ? "Tryout status" : "Register for tryouts"} href="/account/registration" tone={stats?.reg === "accepted" ? "green" : stats?.reg ? "amber" : undefined} />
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
          <DashLink href="/account/profile" label="Update Player Profile" sub="Position, metrics, highlights" />
          <DashLink href="/join" label="Tryout Registration" sub="Apply for the upcoming season" />
          <DashLink href="/shop" label="Apex Store" sub="Official apparel and gear" />
          <DashLink href="/gallery" label="Team Gallery" sub="Photos from every event" />
          <DashLink href={CONTACT.instagram} label="Follow On Instagram" sub={CONTACT.instagramHandle} external />
        </DashCard>
      </div>
    </>
  );
}
