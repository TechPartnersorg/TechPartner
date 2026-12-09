"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Globe, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Badge } from "@/components/ui/Badge";

const OFFER_SEEN_STORAGE_KEY = "tp_first_visit_offer_v1_seen";
const OFFER_SHOW_DELAY_MS = 1500;

const OFFER_HIGHLIGHTS = [
  "Your own custom domain included",
  "Premium responsive desktop & mobile design",
  "Built for businesses, startups & personal brands",
] as const;

export function FirstVisitOfferDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const markOfferSeen = useCallback(() => {
    try {
      window.localStorage.setItem(OFFER_SEEN_STORAGE_KEY, "true");
    } catch {
      // Ignore storage access restrictions (e.g., strict private browsing)
    }
  }, []);

  const closeDialog = useCallback(() => {
    markOfferSeen();
    setIsOpen(false);
  }, [markOfferSeen]);

  const handleExploreProjects = useCallback(() => {
    markOfferSeen();
    setIsOpen(false);

    window.setTimeout(() => {
      const section = document.getElementById("featured-projects");
      if (section) {
        section.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }, 120);
  }, [markOfferSeen, prefersReducedMotion]);

  // Show once after ~1.5s only for first-time homepage visitors
  useEffect(() => {
    let alreadySeen = false;
    try {
      alreadySeen = window.localStorage.getItem(OFFER_SEEN_STORAGE_KEY) === "true";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) return;

    const timer = window.setTimeout(() => {
      markOfferSeen();
      setIsOpen(true);
    }, OFFER_SHOW_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [markOfferSeen]);

  // Escape key dismissal and temporary body scroll lock while open
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDialog();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeDialog, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="first-visit-offer-title"
          aria-describedby="first-visit-offer-description"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
          onClick={closeDialog}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--backdrop)] p-3 backdrop-blur-md sm:p-5"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 14 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 10 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-[33rem] overflow-y-auto rounded-[1.5rem] border border-[var(--border-accent)] bg-[var(--background-elevated)]/95 shadow-[var(--shadow-elevated)] backdrop-blur-xl sm:max-w-2xl sm:rounded-[1.75rem]"
          >
            {/* Subtle top glow accent hairline matching theme */}
            <div
              aria-hidden="true"
              className="studio-separator-glow pointer-events-none absolute left-0 right-0 top-0"
            />

            {/* Accessible Close Icon */}
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close offer dialog"
              className="absolute right-3.5 top-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/90 text-[var(--muted)] transition-all duration-200 hover:rotate-90 hover:border-[var(--border-accent)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid gap-4 p-5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:p-7">
              {/* Left Abstract Website & Domain Mockup Preview */}
              <div className="sm:col-span-5">
                <motion.div
                  animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 4.4,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                  className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-3.5 shadow-[var(--shadow-card)]"
                >
                  {/* Mock Browser Header with Custom Domain Pill */}
                  <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2.5">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-[var(--muted-subtle)]" />
                      <span className="h-2 w-2 rounded-full bg-[var(--muted-subtle)]" />
                      <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                    </div>
                    <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--background-elevated)] px-2.5 py-1 text-[10px] font-medium text-[var(--foreground)]">
                      <Globe className="h-3 w-3 shrink-0 text-[var(--accent-strong)]" />
                      <span className="truncate font-mono">yourbrand.in</span>
                    </div>
                  </div>

                  {/* Abstract Website Composition */}
                  <div className="mt-3 space-y-2.5">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--background-elevated)] p-2.5">
                      <span className="inline-block h-1.5 w-12 rounded-full bg-[var(--accent)]" />
                      <div className="mt-2 h-2.5 w-4/5 rounded bg-[var(--foreground)]/80" />
                      <div className="mt-1.5 h-2 w-3/5 rounded bg-[var(--muted)]/40" />
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <span className="h-4 w-14 rounded-full bg-[var(--accent)]" />
                        <span className="h-4 w-10 rounded-full border border-[var(--border-strong)]" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--background-elevated)] p-2">
                        <div className="h-2 w-8 rounded bg-[var(--accent)]/60" />
                        <div className="mt-1.5 h-1.5 w-full rounded bg-[var(--muted)]/30" />
                        <div className="mt-1 h-1.5 w-2/3 rounded bg-[var(--muted)]/30" />
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--background-elevated)] p-2">
                        <div className="h-2 w-8 rounded bg-[var(--accent)]/60" />
                        <div className="mt-1.5 h-1.5 w-full rounded bg-[var(--muted)]/30" />
                        <div className="mt-1 h-1.5 w-3/4 rounded bg-[var(--muted)]/30" />
                      </div>
                    </div>
                  </div>

                  {/* Mockup Status Strip */}
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--background-elevated)] px-3 py-2 text-[10px]">
                    <span className="font-mono uppercase tracking-[0.08em] text-[var(--muted)]">
                      Mobile + Desktop Ready
                    </span>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono font-semibold text-[var(--accent-strong)]">
                      SSL + Domain
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Right Offer Details & Actions */}
              <div className="flex flex-col sm:col-span-7">
                <div className="pr-8">
                  <Badge variant="accent">
                    <Sparkles className="h-3 w-3" />
                    <span>Launch Offer · Domain Included</span>
                  </Badge>

                  <h2
                    id="first-visit-offer-title"
                    className="mt-3 text-xl font-semibold leading-tight tracking-tight text-[var(--foreground)] sm:text-2xl"
                  >
                    Your Business Deserves Its Own Website.
                  </h2>

                  <p
                    id="first-visit-offer-description"
                    className="mt-2 text-xs leading-relaxed text-[var(--muted)] sm:text-sm"
                  >
                    Launch your online presence with a professionally designed website and
                    your own domain — all starting at just{" "}
                    <strong className="font-semibold text-[var(--foreground)]">
                      ₹3,999
                    </strong>
                    .
                  </p>
                </div>

                {/* Price Highlight Row */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.3,
                    delay: prefersReducedMotion ? 0 : 0.1,
                  }}
                  className="mt-3.5 flex flex-wrap items-baseline gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/75 px-3.5 py-2.5"
                >
                  <span className="font-mono text-xs font-medium text-[var(--muted)] line-through">
                    ₹4,999
                  </span>
                  <span className="font-mono text-xl font-bold tracking-tight text-[var(--accent-strong)] sm:text-2xl">
                    ₹3,999 ONLY
                  </span>
                  <span className="text-[11px] font-medium text-[var(--foreground-secondary)]">
                    · Custom Domain Included
                  </span>
                </motion.div>

                {/* Key Offer Bullets */}
                <ul className="mt-3.5 space-y-1.5">
                  {OFFER_HIGHLIGHTS.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-xs text-[var(--foreground-secondary)]"
                    >
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Primary & Secondary CTAs */}
                <div className="mt-4 flex flex-col gap-2 min-[400px]:flex-row min-[400px]:items-center">
                  <Link
                    href="/contact?projectType=Ready-Made%20Website%20Edition"
                    onClick={closeDialog}
                    className="group inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-foreground)] shadow-[0_0_24px_-6px_var(--glow-neon)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:scale-95 sm:text-sm"
                  >
                    <span>Get Your Website</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleExploreProjects}
                    className="inline-flex min-h-10 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)] sm:text-sm"
                  >
                    Explore Our Projects
                  </button>
                </div>

                <p className="mt-3 text-[11px] text-[var(--muted)]">
                  Limited promotional offer.{" "}
                  <Link
                    href="/terms"
                    onClick={closeDialog}
                    className="underline decoration-[var(--border-strong)] underline-offset-2 transition-colors hover:text-[var(--accent-strong)]"
                  >
                    Terms and conditions
                  </Link>{" "}
                  apply.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
