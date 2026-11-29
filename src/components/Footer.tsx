"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, CONTACT } from "@/lib/constants";
import { Backdrop } from "@/components/ui/Backdrop";
import { Button } from "@/components/ui/Button";

const GROUPS: { title: string; hrefs: string[] }[] = [
  { title: "Academy", hrefs: ["/", "/about", "/alumni"] },
  { title: "Program", hrefs: ["/teams", "/schedule", "/league", "/live", "/shop"] },
];

function Social({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex size-11 items-center justify-center rounded-apex border border-line text-fg-subtle transition-colors duration-(--dur-fast) ease-apex hover:border-apex hover:text-apex"
    >
      {children}
    </a>
  );
}

export function Footer() {
  const pathname = usePathname();

  // The dashboard (account/admin) provides its own shell — hide marketing chrome.
  if (pathname?.startsWith("/account") || pathname?.startsWith("/admin")) {
    return null;
  }

  const groups = GROUPS.map((g) => ({ ...g, links: g.hrefs.map((h) => NAV_LINKS.find((n) => n.href === h)).filter((n) => !!n) })).filter((g) => g.links.length);

  const linkCls = "inline-flex min-h-8 items-center text-body-sm font-medium text-fg-muted no-underline transition-colors duration-(--dur-fast) ease-apex hover:text-apex";
  const headCls = "flex items-center gap-2.5 font-display text-micro font-bold uppercase tracking-eyebrow text-apex";
  const tick = <span aria-hidden className="slant inline-block h-3 w-1 bg-apex" />;

  return (
    <footer className="relative overflow-hidden border-t border-line-strong/60 bg-surface">
      <Backdrop light="left" mark={false} className="opacity-60" />
      <span aria-hidden className="absolute left-0 top-0 h-0.5 w-24 bg-apex md:w-40" />

      {/* ── Join strip ── */}
      <div className="relative border-b border-line">
        <div className="container-page flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-h3 font-extrabold uppercase text-fg">
              Join <span className="accent-text">Apex</span>
            </p>
            <p className="mt-1.5 text-body-sm text-fg-muted">Ready to be part of something built for the players? Start here.</p>
          </div>
          <Button href="/join" className="self-start md:self-auto">Register</Button>
        </div>
      </div>

      {/* ── Brand + links ── */}
      <div className="container-page relative flex flex-col gap-10 py-10 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link href="/" className="-m-1 inline-block p-1 no-underline" aria-label="Apex Academy home">
            <Image src="/logos/decal-nav.png" alt="Apex Academy" width={316} height={156} className="h-14 w-auto object-contain" />
          </Link>
          <p className="mt-3 font-display text-micro font-bold uppercase tracking-eyebrow text-fg-subtle">Est. 2020 · {CONTACT.location}</p>
          <div className="mt-5 flex gap-2">
            <Social href={CONTACT.instagram} label={`Instagram ${CONTACT.instagramHandle}`}>
              <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="size-[18px]">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </Social>
            <Social href={CONTACT.twitter} label={`X ${CONTACT.twitterHandle}`}>
              <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-4">
                <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.8-6.3L6.4 22H3.3l7.3-8.3L1 2h6.3l4.4 5.8L18.9 2Zm-1.1 18h1.7L6.3 3.9H4.5L17.8 20Z" />
              </svg>
            </Social>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:flex sm:gap-16">
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className={headCls}>{tick}{g.title}</h2>
              <ul className="mt-3 list-none">
                {g.links.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className={linkCls}>{n.title}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 sm:col-span-1">
            <h2 className={headCls}>{tick}Contact</h2>
            <ul className="mt-3 list-none">
              <li><a href={`mailto:${CONTACT.email}`} className={linkCls}>{CONTACT.email}</a></li>
              <li><a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className={linkCls}>{CONTACT.instagramHandle}</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="relative border-t border-line">
        <div className="container-page flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-micro font-bold uppercase text-fg-subtle">&copy; {new Date().getFullYear()} Apex Academy</p>
          <p className="font-display text-micro font-bold uppercase text-fg-subtle">Built For The Players</p>
        </div>
      </div>
    </footer>
  );
}
