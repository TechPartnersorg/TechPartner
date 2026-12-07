"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { buildMailtoHref, buildWhatsAppHref, studioConfig } from "@/config/studio";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export type NavItem = {
  href: string;
  label: string;
};

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  navItems: NavItem[];
  currentPath: string;
};

export function MobileMenu({
  open,
  onClose,
  navItems,
  currentPath,
}: MobileMenuProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    desktopQuery.addEventListener("change", handleBreakpoint);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleBreakpoint);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 lg:hidden"
        >
          {/* Ambient backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-md"
          />

          {/* Architectural studio drawer */}
          <motion.nav
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="safe-pb relative ml-auto flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[var(--border)] bg-[var(--background)] px-5 pt-[max(1.25rem,env(safe-area-inset-top))] shadow-2xl sm:px-8"
          >
            <div>
              {/* Drawer top bar */}
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--surface)] font-serif text-base font-semibold tracking-wider text-[var(--accent-strong)]">
                    W
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold tracking-tight text-[var(--foreground)]">
                      {studioConfig.name}
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                      Navigation
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:border-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Staggered editorial navigation links */}
              <ul className="mt-6 space-y-2">
                {navItems.map((item, idx) => {
                  const isActive =
                    item.href === "/"
                      ? currentPath === "/"
                      : currentPath.startsWith(item.href);

                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.05 + idx * 0.04,
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={`group flex min-h-12 items-center justify-between rounded-2xl border px-4 py-3 transition-all ${
                          isActive
                            ? "border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--foreground)]"
                            : "border-transparent hover:border-[var(--border)] hover:bg-[var(--surface)]"
                        }`}
                      >
                        <div className="flex items-baseline gap-4">
                          <span className="font-mono text-xs text-[var(--accent-strong)]">
                            0{idx + 1}
                          </span>
                          <span className="text-lg font-medium tracking-tight text-[var(--foreground)] sm:text-xl">
                            {item.label}
                          </span>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-[var(--muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-strong)]" />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            {/* Bottom controls: Theme + Direct Contact */}
            <div className="mt-8 space-y-5 border-t border-[var(--border)] pt-6">
              <div className="flex flex-col gap-2.5">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                  Appearance
                </span>
                <ThemeToggle idPrefix="mobile" showLabels />
              </div>

              <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
                <a
                  href={buildWhatsAppHref(
                    "Hello Website Design Studio, I'd like to discuss a website project."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent)] px-4 py-3 text-xs font-semibold text-[var(--accent-foreground)] transition-transform active:scale-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={buildMailtoHref({
                    subject: "Website Inquiry — Website Design Studio",
                  })}
                  onClick={onClose}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 text-xs font-semibold text-[var(--foreground)] transition-transform active:scale-95"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </motion.nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
