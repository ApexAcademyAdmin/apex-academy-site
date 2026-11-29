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
      <header className="fixed inset-x-0 top-0 z-50 h-(--spacing-nav)">
        {/* Bar surface: full width. The logo plate and the Join block lock into it. */}
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 border-b transition-[background-color,border-color] duration-(--dur-base) ease-apex",
            solid ? "border-line-strong/80 bg-ink/90 backdrop-blur-md" : "border-line-strong/40 bg-ink/50 backdrop-blur-sm",
          )}
        />

        <div className="container-page relative flex h-full items-stretch">
          {/* Logo plate: hangs from the top edge down through the bar */}
          <Link href="/" aria-label="Apex Academy home" className="group/logo relative z-10 ml-1 flex shrink-0 items-center px-5 no-underline lg:-ml-4 lg:px-7">
            <span aria-hidden className="slant absolute inset-x-0 -bottom-3 top-0 border border-line-strong bg-[linear-gradient(180deg,#1c1c1c,var(--color-surface)_80%)] shadow-[0_18px_36px_-16px_rgb(0_0_0/0.9),0_24px_44px_-26px_rgb(23_252_19/0.5)] lg:-bottom-5">
              <span className="pointer-events-none absolute -inset-x-[6px] top-0 -bottom-[6px] border border-t-0 border-line-strong/80" />
              <span className="absolute -inset-x-px -bottom-px h-[3px] bg-apex shadow-glow-sm transition-[height] duration-(--dur-base) ease-apex group-hover/logo:h-1" />
            </span>
            <Image
              src="/logos/decal-nav.png"
              alt="Apex Academy"
              width={316}
              height={156}
              priority
              className="relative h-12 w-auto translate-y-1.5 object-contain lg:h-[4.5rem] lg:translate-y-2.5"
            />
          </Link>

          {/* Menu: runs off the plate along the bar */}
          <nav aria-label="Main" className="ml-auto hidden h-full lg:flex">
            <ul className="flex h-full list-none items-stretch font-display text-[0.9375rem] font-bold uppercase tracking-[0.05em]">
              {NAV_LINKS.map((n) => {
                const active = isActive(n.href);
                const showMenu = dropdown === n.title;
                return (
                  <li
                    key={n.title}
                    className="group relative flex"
                    onMouseEnter={() => n.children && openDropdown(n.title)}
                    onMouseLeave={() => n.children && closeDropdown()}
                  >
                    <Link
                      href={n.href}
                      aria-haspopup={n.children ? "true" : undefined}
                      aria-expanded={n.children ? showMenu : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex items-center gap-1.5 whitespace-nowrap px-2.5 no-underline transition-colors duration-(--dur-fast) ease-apex xl:px-4",
                        active ? "text-fg" : "text-fg-subtle hover:text-fg",
                      )}
                    >
                      {n.title}
                      {n.live && <LiveDot />}
                      {n.children && (
                        <svg aria-hidden className={cn("size-3 opacity-60 transition-transform duration-(--dur-base) ease-apex", showMenu && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path d="M19 9l-7 7-7-7" />
                        </svg>
                      )}
                      {/* Active marker sits on the bar edge, the same line the plate hangs through */}
                      <span
                        aria-hidden
                        className={cn(
                          "slant pointer-events-none absolute inset-x-3 -bottom-px h-[3px] origin-left bg-apex transition-transform duration-(--dur-base) ease-apex",
                          active ? "scale-x-100 shadow-glow-sm" : "scale-x-0 group-hover:scale-x-100",
                        )}
                      />
                    </Link>

                    {n.children && (
                      <div
                        className={cn(
                          "absolute left-1/2 top-full -translate-x-1/2 pt-2 transition-[opacity,transform,visibility] duration-(--dur-base) ease-apex",
                          showMenu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
                          "group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100",
                        )}
                      >
                        <div className="min-w-[220px] rounded-apex border border-line bg-surface/95 p-1.5 shadow-panel backdrop-blur-md">
                          <span aria-hidden className="mb-1 block h-0.5 w-10 slant bg-apex ml-3 mt-1" />
                          {n.children.map((child) => {
                            const childActive = isActive(child.href);
                            return (
                              <Link
                                key={child.title}
                                href={child.href}
                                aria-current={childActive ? "page" : undefined}
                                className={cn(
                                  "flex min-h-10 items-center rounded-apex px-3.5 text-label font-semibold uppercase no-underline transition-colors duration-(--dur-fast) ease-apex",
                                  childActive ? "bg-apex/[0.08] text-apex" : "text-fg-subtle hover:bg-white/[0.04] hover:text-fg",
                                )}
                              >
                                {child.title}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}

              <li aria-hidden className="flex items-center px-1 xl:px-2">
                <span className="slant block h-8 w-px bg-line-strong" />
              </li>
              <li className="flex">
                <Link
                  href={user ? "/account" : "/signin"}
                  className="flex items-center whitespace-nowrap px-2.5 text-fg-subtle no-underline xl:px-3.5 transition-colors duration-(--dur-fast) ease-apex hover:text-fg"
                >
                  {user ? "Account" : "Sign In"}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Join block: closes the bar on the right, full height */}
          <Link
            href="/join"
            className="group/join relative -mr-3 ml-2 hidden items-center whitespace-nowrap px-7 font-display xl:ml-3 xl:px-9 text-body-sm font-extrabold uppercase tracking-button text-ink no-underline focus-visible:outline-none lg:flex"
          >
            <span aria-hidden className="slant absolute inset-0 bg-apex transition-[background-color,box-shadow] duration-(--dur-base) ease-apex group-hover/join:bg-apex-bright group-hover/join:shadow-glow group-focus-visible/join:outline-2 group-focus-visible/join:outline-offset-2 group-focus-visible/join:outline-apex" />
            <span className="relative">Join Apex</span>
          </Link>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="relative ml-auto flex size-12 cursor-pointer items-center justify-center self-center border-none bg-transparent text-fg lg:hidden"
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
          <div className="container-page pt-9">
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
