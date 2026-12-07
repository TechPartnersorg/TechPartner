"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { GsapScrollProgress } from "@/components/animations/GsapScrollProgress";
import { BrandLogo } from "@/components/branding/BrandLogo";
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
      setScrolled(window.scrollY > 20);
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
            ? "studio-glass border-b border-[var(--border-strong)] py-2 shadow-[0_12px_36px_-18px_var(--glow-neon)]"
            : "border-b border-[var(--border)] bg-[var(--background)]/92 py-2.5 backdrop-blur-md shadow-[0_8px_28px_-18px_var(--glow-neon)]"
        }`}
      >
        <div className="studio-container flex items-center justify-between gap-2.5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
          {/* Brand Lockup on Left */}
          <Link
            href="/"
            aria-label="Web Design Studio home"
            className="group inline-flex min-w-0 items-center justify-self-start py-0.5 transition-opacity hover:opacity-95 focus-visible:outline-none"
          >
            <BrandLogo variant="lockup" size="md" priority />
          </Link>

          {/* Horizontal Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 justify-self-center lg:flex"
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
                  className={`relative inline-flex min-h-9 items-center rounded-full px-3.5 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
                    isActive
                      ? "bg-[var(--accent-soft)]/55 text-[var(--accent-strong)]"
                      : "text-[var(--foreground-secondary)] hover:bg-[var(--surface)]/80 hover:text-[var(--foreground)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 bottom-1 h-[2px] rounded-full bg-[var(--accent-strong)] shadow-[0_0_10px_var(--glow-cyan)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right: Search Icon, Theme Control, Glowing Get Started */}
          <div className="hidden items-center gap-2.5 justify-self-end lg:flex">
            <Link
              href="/websites#catalog-search"
              aria-label="Search websites"
              title="Search websites"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
            >
              <Search className="h-4 w-4" strokeWidth={1.85} />
            </Link>
            <ThemeToggle idPrefix="desktop" compact />
            <StudioButton href="/contact" variant="neon" size="sm" className="min-h-10 px-5">
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-strong)] transition-transform duration-300 group-hover:translate-x-0.5" />
            </StudioButton>
          </div>

          {/* Mobile & Tablet Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <Link
              href="/websites#catalog-search"
              aria-label="Search websites"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
            >
              <Search className="h-4 w-4" strokeWidth={1.85} />
            </Link>
            <ThemeToggle idPrefix="mobile-header" compact />
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-label="Open studio navigation"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-xs font-medium uppercase tracking-[0.12em] text-[var(--foreground)] transition-colors hover:border-[var(--accent)] sm:px-4"
            >
              <span className="hidden sm:inline">Menu</span>
              <span className="flex flex-col gap-1" aria-hidden="true">
                <span className="h-[1.5px] w-4 rounded-full bg-[var(--accent-strong)]" />
                <span className="ml-auto h-[1.5px] w-2.5 rounded-full bg-[var(--foreground)]" />
              </span>
            </button>
          </div>
        </div>
        <GsapScrollProgress />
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
