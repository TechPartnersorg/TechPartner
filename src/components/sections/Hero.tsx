"use client";

import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { TextReveal } from "@/components/animations/TextReveal";
import { HeroVisual } from "@/components/hero/HeroVisual";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)]">
      {/* Subtle architectural grid & ambient glow */}
      <div
        aria-hidden="true"
        className="studio-grid-bg pointer-events-none absolute inset-0 opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[var(--glow-platinum)] opacity-45 blur-3xl"
      />

      <div className="studio-container relative pb-14 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-18 xl:pb-28 xl:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <Badge variant="accent">
                <Sparkles className="h-3 w-3" />
                <span>Digital Showroom &amp; Bespoke Engineering</span>
              </Badge>
            </motion.div>

            <TextReveal delay={0.08}>
              <h1 className="studio-hero-title mt-5 font-semibold text-[var(--foreground)] sm:mt-6">
                Build Something{" "}
                <span className="font-serif italic font-medium platinum-shimmer-text">
                  Exceptional.
                </span>
              </h1>
            </TextReveal>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="studio-lead-text mt-5 max-w-xl text-[var(--muted)] sm:mt-6"
            >
              A curated showroom of ready-made websites and custom web development —
              crafted with Next.js, Motion, and architectural restraint for brands,
              founders, and ambitious ideas.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-col gap-3 min-[460px]:flex-row min-[460px]:flex-wrap min-[460px]:items-center sm:mt-8 sm:gap-3.5"
            >
              <StudioButton
                href="/websites"
                variant="accent"
                size="lg"
                className="w-full min-[460px]:w-auto"
              >
                <span>Explore Websites</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </StudioButton>

              <StudioButton
                href="/services"
                variant="primary"
                size="lg"
                className="w-full min-[460px]:w-auto"
              >
                <span>Build Your Website</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </StudioButton>

              <StudioButton
                href="/contact"
                variant="outline"
                size="lg"
                className="w-full min-[460px]:w-auto"
              >
                <span>Contact Me</span>
              </StudioButton>
            </motion.div>

            {/* Studio Craft Anchors */}
            <motion.dl
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-6 min-[420px]:grid-cols-3 sm:mt-10 sm:gap-6 sm:pt-7"
            >
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                  Architecture
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                  Next.js &amp; React
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                  Craft
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                  Motion &amp; GSAP
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
                  Delivery
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[var(--foreground)]">
                  Ready or Custom
                </dd>
              </div>
            </motion.dl>
          </div>

          {/* Right Interactive Digital Showroom Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <HeroVisual />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
