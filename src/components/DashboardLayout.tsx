"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { setPreviewRole, type DashboardRole } from "@/lib/dashboard";
import { cn } from "@/components/ui/cn";

type NavItem = { label: string; href: string; icon: ReactNode };
type Props = { children: ReactNode; user: { email: string; display_name?: string }; role: string; realRole?: string; teamStatus?: string };

const I = (d: string) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="size-[18px] shrink-0"><path d={d} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const icons = {
  home: I("M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9z"),
  profile: I("M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0"),
  photos: I("M4 7h3l2-3h6l2 3h3v12H4V7zM12 17a4 4 0 100-8 4 4 0 000 8z"),
  tuition: I("M3 7h18v10H3zM7 12h.01M17 12h.01M12 14.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"),
  orders: I("M5 7h14l-1.5 12h-11L5 7zM9 7V5a3 3 0 016 0v2"),
  reg: I("M9 4h6v3H9zM6 6h12v15H6zM9 12h6M9 16h4"),
  settings: I("M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"),
  team: I("M17 20v-2a4 4 0 00-3-3.9M7 20v-2a4 4 0 013-3.9M12 11a4 4 0 100-8 4 4 0 000 8z"),
  list: I("M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"),
  site: I("M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 010 18M12 3a15 15 0 000 18"),
  out: I("M15 17l5-5-5-5M20 12H9M12 21H5a1 1 0 01-1-1V4a1 1 0 011-1h7"),
};

function navFor(role: string): { group: string; items: NavItem[] }[] {
  const member: NavItem[] = [
    { label: "Overview", href: "/account", icon: icons.home },
    { label: "Player Profile", href: "/account/profile", icon: icons.profile },
    { label: "My Photos", href: "/account/photos", icon: icons.photos },
    { label: "Tuition", href: "/account/tuition", icon: icons.tuition },
    { label: "Orders", href: "/account/orders", icon: icons.orders },
    { label: "Registration", href: "/account/registration", icon: icons.reg },
  ];
  if (role === "admin") return [
    { group: "Program", items: [
      { label: "Overview", href: "/account", icon: icons.home },
      { label: "Tuition Accounts", href: "/account/staff/tuition", icon: icons.tuition },
      { label: "Registrations", href: "/account/staff/registrations", icon: icons.reg },
      { label: "Player Profiles", href: "/account/staff/players", icon: icons.team },
      { label: "All Orders", href: "/account/staff/orders", icon: icons.orders },
    ] },
    { group: "Account", items: [{ label: "Settings", href: "/account/settings", icon: icons.settings }] },
  ];
  const groups = [{ group: "My Apex", items: member }];
  if (role === "coach") groups.push({ group: "League Team", items: [
    { label: "My Team", href: "/account/team", icon: icons.team },
    { label: "Roster", href: "/account/roster", icon: icons.list },
  ] });
  if (role === "admin") groups.push({ group: "Staff", items: [
    { label: "Tuition Accounts", href: "/account/staff/tuition", icon: icons.tuition },
    { label: "All Orders", href: "/account/staff/orders", icon: icons.orders },
    { label: "Registrations", href: "/account/staff/registrations", icon: icons.reg },
    { label: "Player Profiles", href: "/account/staff/players", icon: icons.team },
  ] });
  groups.push({ group: "Account", items: [{ label: "Settings", href: "/account/settings", icon: icons.settings }] });
  return groups;
}

const ROLE_LABEL: Record<string, string> = { admin: "Staff", coach: "League Coach", applicant: "Member" };

export function DashboardLayout({ children, user, role, realRole }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const groups = navFor(role);
  const isAdmin = realRole === "admin";
  const previewing = isAdmin && role !== "admin";
  const name = user.display_name || user.email;

  // Close the mobile menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  async function signOut() {
    await createClient().auth.signOut();
    window.location.href = "/";
  }
  function changePreview(value: string) {
    setPreviewRole(value === "admin" ? null : (value as DashboardRole));
    window.location.href = "/account";
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" aria-label="Apex Academy home" className="flex h-20 shrink-0 items-center border-b border-line px-5 no-underline">
        <Image src="/logos/decal-nav.f4a2ad.png" alt="Apex Academy" width={639} height={312} className="h-11 w-auto object-contain" />
      </Link>

      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="relative isolate flex size-10 shrink-0 items-center justify-center font-display text-body-sm font-extrabold uppercase text-ink">
          <span aria-hidden className="slant absolute inset-0 -z-10 rounded-apex bg-apex" />
          {name.slice(0, 1)}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-body-sm font-bold text-fg">{name}</span>
          <span className="block font-display text-micro font-bold uppercase tracking-eyebrow text-apex">{ROLE_LABEL[role] ?? role}</span>
        </span>
      </div>

      {isAdmin && (
        <div className="border-b border-line px-5 py-3">
          <label htmlFor="viewas" className="mb-1.5 block font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">View as</label>
          <select id="viewas" value={role} onChange={(e) => changePreview(e.target.value)} className="w-full cursor-pointer rounded-apex border border-line-strong bg-ink px-3 py-2 text-body-sm text-fg focus:border-apex focus:outline-none">
            <option value="admin">Staff (you)</option>
            <option value="applicant">Member</option>
            <option value="coach">League Coach</option>
          </select>
        </div>
      )}

      <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.group} className="mb-5 last:mb-0">
            <p className="mb-1.5 px-3 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">{g.group}</p>
            <ul className="list-none space-y-0.5">
              {g.items.map((it) => {
                const active = pathname === it.href;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex min-h-10 items-center gap-3 rounded-apex px-3 font-display text-body-sm font-semibold no-underline transition-colors duration-(--dur-fast)",
                        active ? "bg-apex/[0.08] text-apex" : "text-fg-muted hover:bg-white/[0.03] hover:text-fg",
                      )}
                    >
                      {active && <span aria-hidden className="slant absolute inset-y-2 left-0 w-1 bg-apex" />}
                      {it.icon}
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-0.5 border-t border-line px-3 py-3">
        <Link href="/" className="flex min-h-10 items-center gap-3 rounded-apex px-3 font-display text-body-sm font-semibold text-fg-muted no-underline transition-colors hover:bg-white/[0.03] hover:text-fg">
          {icons.site} Back to Site
        </Link>
        <button type="button" onClick={signOut} className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-apex border-none bg-transparent px-3 font-display text-body-sm font-semibold text-fg-muted transition-colors hover:bg-white/[0.03] hover:text-fg">
          {icons.out} Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ink">
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-line bg-ink/95 px-4 backdrop-blur lg:hidden">
        <Link href="/" aria-label="Apex Academy home"><Image src="/logos/decal-nav.f4a2ad.png" alt="Apex Academy" width={639} height={312} className="h-9 w-auto" /></Link>
        <button type="button" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} className="flex size-11 cursor-pointer items-center justify-center border-none bg-transparent text-fg">
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-6">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
        </button>
      </div>
      {open && <div className="fixed inset-0 z-40 bg-ink/70 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={cn("fixed left-0 top-0 z-40 h-full w-64 border-r border-line bg-surface transition-transform duration-(--dur-base) ease-apex lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        {sidebar}
      </aside>

      <main className="min-h-screen pt-16 lg:ml-64 lg:pt-0">
        {previewing && (
          <div className="border-b border-apex/30 bg-apex/[0.06]">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-10">
              <span className="font-display text-micro font-bold uppercase tracking-eyebrow text-apex">Previewing as {ROLE_LABEL[role]}</span>
              <button type="button" onClick={() => changePreview("admin")} className="cursor-pointer border-none bg-transparent font-display text-micro font-bold uppercase text-fg hover:text-apex">Exit preview →</button>
            </div>
          </div>
        )}
        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
