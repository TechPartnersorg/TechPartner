"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { Badge } from "@/components/ui/Badge";

const STUDIO_ETHOS = [
  "Direct collaboration from visual architecture through live launch",
  "Modular TypeScript codebases built cleanly for future expansion",
  "Intentional dark and light visual design tokens",
  "Optimized for Vercel edge delivery and custom infrastructure",
];

export function AboutPreview() {
  return (
    <section className="studio-container pt-14 sm:pt-20 lg:pt-24">
      <Reveal>
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-card)] sm:rounded-[2rem] sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-14">
          <GsapGlowLine className="absolute left-0 right-0 top-0" />
          <div className="lg:col-span-7">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="outline">About the Studio</Badge>
            </Reveal>
            <TextReveal delay={0.05}>
              <h2 className="studio-section-title mt-5 font-semibold text-[var(--foreground)]">
                Crafted with{" "}
                <span className="font-semibold metallic-accent-text">
                  engineering rigor
                </span>{" "}
                and design restraint.
              </h2>
            </TextReveal>
            <Reveal yOffset={16} delay={0.1}>
              <p className="studio-lead-text mt-4 max-w-2xl text-[var(--muted)]">
                TechPartners operates as an independent digital engineering studio and
                showroom. Every ready-made edition and custom build is crafted personally —
                prioritizing visual clarity, smooth interaction, and clean maintainable code.
              </p>
            </Reveal>
            <Reveal direction="left" delay={0.14}>
              <Link
                href="/about"
                className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--accent-strong)]"
              >
                <span>Read Studio Philosophy</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <GsapStaggerGrid className="space-y-3" stagger={0.07}>
              {STUDIO_ETHOS.map((item) => (
                <GsapInteractiveCard
                  key={item}
                  tiltStrength={2.5}
                  liftY={-3}
                  glowRadius={220}
                  className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 p-4 text-sm text-[var(--foreground-secondary)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)]"
                >
                  <span
                    data-gsap-icon
                    className="relative z-20 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <span className="relative z-20">{item}</span>
                </GsapInteractiveCard>
              ))}
            </GsapStaggerGrid>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
