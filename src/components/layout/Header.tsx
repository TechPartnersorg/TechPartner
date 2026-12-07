"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { studioConfig } from "@/config/studio";
import { MobileMenu, type NavItem } from "@/components/layout/MobileMenu";
import { StudioButton } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/websites", label: "Websites" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? "studio-glass border-b border-[var(--border)] py-2 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.35)]"
            : "border-b border-[var(--border)]/60 bg-[var(--background)]/90 py-2.5 backdrop-blur-md"
        }`}
      >
        <div className="studio-container flex items-center justify-between gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
          {/* Studio Brand Mark */}
          <Link
            href="/"
            className="group inline-flex min-w-0 items-center gap-2.5 justify-self-start py-0.5 focus-visible:outline-none sm:gap-3"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-accent)] bg-[var(--surface)] transition-transform duration-300 group-hover:scale-105">
              <span className="font-serif text-base font-semibold tracking-wider text-[var(--accent-strong)]">
                W
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-[var(--accent-soft)] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[13px] font-semibold tracking-tight text-[var(--foreground)] min-[375px]:text-sm sm:text-[15px]">
                {studioConfig.name}
              </span>
              <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--muted)] sm:block">
                Digital Showroom
              </span>
            </div>
          </Link>

          {/* Desktop Center Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 justify-self-center rounded-full border border-[var(--border)] bg-[var(--surface)]/70 p-1 backdrop-blur-md lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative inline-flex min-h-9 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "bg-[var(--background-elevated)] text-[var(--foreground)] shadow-sm"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Controls */}
          <div className="hidden items-center gap-2.5 justify-self-end lg:flex">
            <ThemeToggle idPrefix="desktop" />
            <StudioButton href="/contact" variant="primary" size="sm" className="min-h-10 px-4">
              <span>Contact Me</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </StudioButton>
          </div>

          {/* Mobile & Tablet Navigation Controls */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <div className="sm:hidden">
              <ThemeToggle idPrefix="compact-mobile" compact />
            </div>
            <div className="hidden sm:block">
              <ThemeToggle idPrefix="tablet-header" />
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-label="Open studio navigation"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-medium uppercase tracking-[0.12em] text-[var(--foreground)] transition-colors hover:border-[var(--accent)] sm:px-4"
            >
              <span>Menu</span>
              <span className="flex flex-col gap-1" aria-hidden="true">
                <span className="h-[1.5px] w-4 rounded-full bg-[var(--accent-strong)]" />
                <span className="ml-auto h-[1.5px] w-2.5 rounded-full bg-[var(--foreground)]" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={NAV_ITEMS}
        currentPath={pathname}
      />
    </>
  );
}
