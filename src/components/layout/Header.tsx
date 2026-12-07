"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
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
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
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

  useEffect(() => {
    if (!searchOpen) return;

    const raf = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };

    const onPointerDown = (event: MouseEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [searchOpen]);

  const handleHeaderSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/websites?q=${encodeURIComponent(trimmed)}` : "/websites");
  };

  return (
    <>
      <header
        ref={headerRef}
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
            aria-label="TechPartners home"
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
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-expanded={searchOpen}
              aria-controls="header-website-search"
              aria-label="Search websites"
              title="Search websites"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border bg-[var(--surface)] transition-colors ${
                searchOpen
                  ? "border-[var(--border-accent)] text-[var(--accent-strong)]"
                  : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
              }`}
            >
              <Search className="h-4 w-4" strokeWidth={1.85} />
            </button>
            <ThemeToggle idPrefix="desktop" compact />
            <StudioButton href="/contact" variant="neon" size="sm" className="min-h-10 px-5">
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-strong)] transition-transform duration-300 group-hover:translate-x-0.5" />
            </StudioButton>
          </div>

          {/* Mobile & Tablet Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-expanded={searchOpen}
              aria-controls="header-website-search"
              aria-label="Search websites"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border bg-[var(--surface)] transition-colors ${
                searchOpen
                  ? "border-[var(--border-accent)] text-[var(--accent-strong)]"
                  : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
              }`}
            >
              <Search className="h-4 w-4" strokeWidth={1.85} />
            </button>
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

        {searchOpen && (
          <div
            id="header-website-search"
            className="absolute inset-x-0 top-full border-b border-[var(--border-strong)] bg-[var(--background)]/96 backdrop-blur-xl shadow-[0_18px_40px_-20px_var(--glow-neon)]"
          >
            <form
              onSubmit={handleHeaderSearchSubmit}
              className="studio-container flex items-center gap-2.5 py-3"
              role="search"
              aria-label="Quick search websites"
            >
              <div className="relative flex flex-1 items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--accent-strong)]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search websites, categories, features, or tech..."
                  className="h-11 w-full rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] pl-10 pr-9 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search query"
                    className="absolute right-3 inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--foreground)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-accent)] bg-[var(--accent)] px-5 text-xs font-semibold text-[var(--accent-foreground)] transition-opacity hover:opacity-90"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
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
