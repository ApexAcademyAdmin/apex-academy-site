"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { LiveDot } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";
import { Backdrop } from "@/components/ui/Backdrop";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { PhotoFrame } from "@/components/ui/Photo";

/* Tier labels for the Teams panel — same words as the player pathway. */
const TIER: Record<string, string> = {
  "/teams/10u": "Youth",
  "/teams/12u": "Youth",
  "/teams/14u": "Youth",
  "/teams/prospects": "Showcase",
  "/teams/premier": "Flagship",
};

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    fn();
    window.addEventListener("scroll", fn, { passive: true });

    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user: authUser } }) => setUser(authUser));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));

    return () => {
      window.removeEventListener("scroll", fn);
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return () => { document.body.style.overflow = ""; };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function openDropdown(title: string) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setDropdown(title);
  }
  function closeDropdown() {
    timeoutRef.current = setTimeout(() => setDropdown(null), 120);
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname?.startsWith(`${href}/`);

  // The dashboard (account/admin) provides its own shell — hide marketing chrome.
  if (pathname?.startsWith("/account") || pathname?.startsWith("/admin")) return null;

  const solid = scrolled || open;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 flex h-(--spacing-nav) items-center border-b transition-[background-color,border-color,backdrop-filter] duration-(--dur-base) ease-apex",
          solid ? "border-line/80 bg-ink/85 backdrop-blur-md" : "border-transparent bg-transparent",
        )}
      >
        <span aria-hidden className={cn("absolute bottom-[-1px] left-0 h-0.5 w-24 bg-apex transition-opacity duration-(--dur-base) md:w-40", solid ? "opacity-100" : "opacity-0")} />
        <div className="container-page flex items-center justify-between gap-6">
          {/* Logo */}
          <Link href="/" className="-m-1 shrink-0 p-1 no-underline" aria-label="Apex Academy home">
            <Image src="/logos/decal-nav.png" alt="Apex Academy" width={316} height={156} className="h-11 w-auto object-contain md:h-12" priority />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex list-none items-center gap-0.5 font-display text-body-sm font-semibold uppercase tracking-[0.04em]">
              {NAV_LINKS.map((n) => {
                const active = isActive(n.href);
                const showMenu = dropdown === n.title;
                return (
                  <li
                    key={n.title}
                    className="group relative"
                    onMouseEnter={() => n.children && openDropdown(n.title)}
                    onMouseLeave={() => n.children && closeDropdown()}
                  >
                    <Link
                      href={n.href}
                      aria-haspopup={n.children ? "true" : undefined}
                      aria-expanded={n.children ? showMenu : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-11 items-center gap-1.5 px-3 no-underline transition-colors duration-(--dur-fast) ease-apex",
                        active ? "text-fg" : "text-fg-subtle hover:text-fg",
                      )}
                    >
                      {n.title}
                      {n.live && <LiveDot />}
                      {n.children && (
                        <svg
                          aria-hidden
                          className={cn("size-3 opacity-60 transition-transform duration-(--dur-base) ease-apex", showMenu && "rotate-180")}
                          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                        >
                          <path d="M19 9l-7 7-7-7" />
                        </svg>
                      )}
                      {/* Slanted underline — the Apex lean */}
                      <span
                        aria-hidden
                        className={cn(
                          "slant pointer-events-none absolute inset-x-3 bottom-1 h-[3px] origin-left bg-apex transition-transform duration-(--dur-base) ease-apex",
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                        )}
                      />
                    </Link>

                    {/* Dropdown */}
                    {n.children && (
                      <div
                        className={cn(
                          "absolute left-0 top-full pt-2 transition-[opacity,transform,visibility] duration-(--dur-base) ease-apex",
                          showMenu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
                          "group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100",
                        )}
                      >
                        <div className="relative grid w-[36rem] grid-cols-[13rem_1fr] gap-4 overflow-hidden rounded-apex border border-line bg-surface/95 p-4 shadow-panel backdrop-blur-md">
                          <Backdrop light="right" mark={false} />
                          <div className="relative px-6 py-1"><PhotoFrame slot="menu-teams" aspect="aspect-[4/5]" sizes="10rem" /></div>
                          <div className="relative flex flex-col">
                            <Eyebrow className="mb-3 mt-1">{n.title}</Eyebrow>
                            <ul className="list-none divide-y divide-line border-y border-line">
                              {n.children.map((child, ci) => {
                                const childActive = isActive(child.href);
                                return (
                                  <li key={child.title}>
                                    <Link
                                      href={child.href}
                                      aria-current={childActive ? "page" : undefined}
                                      className="group/item flex min-h-14 items-center gap-4 no-underline"
                                    >
                                      <span className={cn("w-8 font-perf text-h4 font-bold leading-none", childActive ? "text-apex" : "text-fg-subtle")}>{String(ci + 1).padStart(2, "0")}</span>
                                      <span className="flex-1">
                                        <span className={cn("block font-display text-body font-extrabold uppercase leading-tight transition-colors duration-(--dur-fast)", childActive ? "text-apex" : "text-fg group-hover/item:text-apex")}>{child.title}</span>
                                        {TIER[child.href] && <span className="block font-display text-micro font-bold uppercase text-fg-subtle">{TIER[child.href]}</span>}
                                      </span>
                                      <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-4 text-apex transition-transform duration-(--dur-base) ease-apex group-hover/item:translate-x-1">
                                        <path d="M4 10h11M11 5l5 5-5 5" strokeLinecap="square" />
                                      </svg>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                            <Link href={n.href} className="mt-auto flex items-center gap-2 pt-4 font-display text-micro font-bold uppercase text-fg-subtle no-underline transition-colors duration-(--dur-fast) hover:text-apex">
                              All {n.title}
                              <span aria-hidden>&rarr;</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}

              {/* Secondary action */}
              <li className="ml-3">
                <Link
                  href={user ? "/account" : "/signin"}
                  className="flex h-11 items-center px-3 text-fg-subtle no-underline transition-colors duration-(--dur-fast) ease-apex hover:text-fg"
                >
                  {user ? "Account" : "Sign In"}
                </Link>
              </li>

              {/* Primary CTA */}
              <li className="ml-2">
                <Button href="/join" size="sm">Join Apex</Button>
              </li>
            </ul>
          </nav>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="relative -mr-2 flex size-12 cursor-pointer items-center justify-center border-none bg-transparent text-fg lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span className={cn("absolute h-0.5 w-6 bg-current transition-transform duration-(--dur-base) ease-apex", open ? "rotate-45" : "-translate-y-[7px]")} />
            <span className={cn("absolute h-0.5 bg-current transition-[opacity,width] duration-(--dur-base) ease-apex", open ? "w-0 opacity-0" : "w-6 opacity-100 translate-x-0")} />
            <span className={cn("absolute h-0.5 w-6 bg-current transition-transform duration-(--dur-base) ease-apex", open ? "-rotate-45" : "translate-y-[7px]")} />
          </button>
        </div>
      </header>

      {/* Mobile menu — full screen, designed rather than collapsed */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-ink pt-(--spacing-nav) transition-[opacity,visibility] duration-(--dur-base) ease-apex lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <Backdrop light="right" markClassName="-right-32 top-1/2 w-[28rem] -translate-y-1/2 opacity-[0.06]" />
        <nav aria-label="Mobile" className="relative flex-1 overflow-y-auto overscroll-contain">
          <div className="container-page pt-6">
            <Eyebrow>Est. 2020 · Boston, Massachusetts</Eyebrow>
          </div>
          <ul className="container-page list-none py-4">
            {NAV_LINKS.map((n, i) => {
              const active = isActive(n.href);
              return (
                <li
                  key={n.title}
                  className={cn(
                    "border-b border-line transition-[opacity,transform] duration-(--dur-slow) ease-apex",
                    open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
                  )}
                  style={{ transitionDelay: open ? `${40 + i * 35}ms` : "0ms" }}
                >
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-16 items-center gap-4 font-display text-h2 font-extrabold uppercase no-underline transition-colors duration-(--dur-fast)",
                      active ? "text-apex" : "text-fg active:text-apex",
                    )}
                  >
                    <span className={cn("w-8 font-perf text-body-sm font-bold", active ? "text-apex" : "text-fg-subtle")}>{String(i + 1).padStart(2, "0")}</span>
                    {n.title}
                    {active && <span aria-hidden className="slant ml-auto h-6 w-1.5 bg-apex shadow-glow-sm" />}
                    {n.live && <LiveDot />}
                  </Link>
                  {n.children && (
                    <ul className="grid list-none grid-cols-2 gap-x-4 pb-4 pl-12">
                      {n.children.map((child) => {
                        const childActive = isActive(child.href);
                        return (
                          <li key={child.title}>
                            <Link
                              href={child.href}
                              onClick={() => setOpen(false)}
                              aria-current={childActive ? "page" : undefined}
                              className={cn(
                                "flex min-h-11 items-center text-body-sm font-medium no-underline transition-colors duration-(--dur-fast)",
                                childActive ? "text-apex" : "text-fg-subtle active:text-fg",
                              )}
                            >
                              {child.title}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          className={cn(
            "relative border-t border-line bg-surface/80 py-5 transition-[opacity,transform] duration-(--dur-slow) ease-apex",
            open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
          )}
          style={{ transitionDelay: open ? `${60 + NAV_LINKS.length * 35}ms` : "0ms" }}
        >
          <div className="container-page grid grid-cols-2 gap-3">
            <Button href={user ? "/account" : "/signin"} variant="outline" fullWidth onClick={() => setOpen(false)}>
              {user ? "Account" : "Sign In"}
            </Button>
            <Button href="/join" fullWidth onClick={() => setOpen(false)}>Join Apex</Button>
          </div>
        </div>
      </div>
    </>
  );
}
