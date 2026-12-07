"use client";

import { ArrowLeft, Compass } from "lucide-react";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="studio-container relative flex flex-1 items-center justify-center overflow-hidden py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-[var(--glow-platinum)] opacity-35 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-lg text-center"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
          <Compass className="h-6 w-6" />
        </div>

        <div className="mt-6">
          <Badge variant="outline">404 Error</Badge>
        </div>

        <h1 className="mt-5 font-serif text-6xl font-medium tracking-tight text-[var(--foreground)] sm:text-7xl">
          404
        </h1>
        <p className="mt-3 text-xl font-medium text-[var(--foreground)]">
          This page doesn&apos;t exist.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          The showcase route you requested may have moved or does not exist. Return to
          the main studio or explore our website catalog.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 min-[440px]:flex-row min-[440px]:flex-wrap">
          <StudioButton
            href="/"
            variant="accent"
            size="lg"
            className="w-full min-[440px]:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Studio</span>
          </StudioButton>
          <StudioButton
            href="/websites"
            variant="outline"
            size="lg"
            className="w-full min-[440px]:w-auto"
          >
            <span>Explore Websites</span>
          </StudioButton>
        </div>
      </motion.div>
    </section>
  );
}
