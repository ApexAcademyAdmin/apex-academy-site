"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS, CONTACT } from "@/lib/constants";

export function Footer() {
  const pathname = usePathname();

  // The dashboard (account/admin) provides its own shell — hide marketing chrome.
  if (pathname?.startsWith("/account") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="relative border-t border-line bg-surface">
      <span aria-hidden className="absolute left-0 top-0 h-0.5 w-24 bg-apex md:w-40" />
      <div className="container-page grid gap-8 py-12 md:grid-cols-12 md:items-center md:gap-6 md:py-14">
        <Link href="/" className="-m-1 w-fit p-1 no-underline md:col-span-2" aria-label="Apex Academy home">
          <Image src="/logos/decal-lg.png" alt="Apex Academy" width={480} height={320} className="h-14 w-auto object-contain" />
        </Link>

        <nav aria-label="Footer" className="md:col-span-6">
          <ul className="flex list-none flex-wrap gap-x-6 gap-y-1 md:justify-center">
            {NAV_LINKS.map((n) => (
              <li key={n.title}>
                <Link
                  href={n.href}
                  className="flex min-h-11 items-center font-display text-label font-bold uppercase text-fg-subtle no-underline transition-colors duration-(--dur-fast) ease-apex hover:text-apex"
                >
                  {n.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-micro uppercase text-fg-subtle md:col-span-4 md:text-right">
          &copy; {new Date().getFullYear()} Apex Academy &middot; {CONTACT.location}
        </p>
      </div>
    </footer>
  );
}
