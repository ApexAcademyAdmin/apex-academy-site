"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, CONTACT } from "@/lib/constants";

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

  return (
    <footer className="relative border-t border-line bg-surface">
      <span aria-hidden className="absolute left-0 top-0 h-0.5 w-24 bg-apex md:w-40" />

      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:py-16">
        {/* Brand */}
        <div className="lg:col-span-4">
          <Link href="/" className="-m-1 inline-block p-1 no-underline" aria-label="Apex Academy home">
            <Image src="/logos/decal-lg.png" alt="Apex Academy" width={480} height={320} className="h-14 w-auto object-contain" />
          </Link>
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

        {/* Link groups */}
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="lg:col-span-2">
            <h2 className="font-display text-micro font-bold uppercase tracking-eyebrow text-apex">{g.title}</h2>
            <ul className="mt-3 list-none">
              {g.links.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className="flex min-h-10 items-center font-display text-label font-bold uppercase text-fg-muted no-underline transition-colors duration-(--dur-fast) ease-apex hover:text-apex"
                  >
                    {n.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Join */}
        <div className="sm:col-span-2 lg:col-span-4">
          <h2 className="font-display text-micro font-bold uppercase tracking-eyebrow text-apex">Join Apex</h2>
          <p className="mt-4 max-w-[36ch] text-body-sm text-fg-muted">Ready to be part of something built for the players? Start here.</p>
          <Link href="/join" className="group mt-4 inline-flex min-h-11 items-center gap-2 font-display text-label font-bold uppercase text-apex no-underline">
            Register
            <span aria-hidden className="transition-transform duration-(--dur-base) ease-apex group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-micro font-bold uppercase text-fg-subtle">&copy; {new Date().getFullYear()} Apex Academy</p>
          <p className="text-micro text-fg-subtle">{CONTACT.location}</p>
        </div>
      </div>
    </footer>
  );
}
