import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import {
  TECHNOLOGY_DOMAINS,
  TECHNOLOGY_SELECTION_PRINCIPLE,
} from "@/data/technologies";
import { studioConfig } from "@/config/studio";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";

export const metadata: Metadata = {
  title: "About the Studio",
  description: `Learn about ${studioConfig.name}'s design philosophy, requirement-driven engineering standards, performance discipline, and long-term partnership approach.`,
  alternates: {
    canonical: "/about",
  },
};

const PHILOSOPHY_CHAPTERS = [
  {
    number: "01",
    title: "Design Philosophy",
    body: "Great digital products communicate authority before a visitor reads a single paragraph. Every TechPartners release starts from typography hierarchy, calm spatial proportion, and disciplined dark/light color palettes rather than noisy decorative clutter.",
  },
  {
    number: "02",
    title: "Development Philosophy",
    body: "Visual elegance means very little if the underlying codebase is fragile. We write clean, modular codebases with clear data contracts and server-side validation that stay maintainable as your business grows.",
  },
  {
    number: "03",
    title: "Requirement-Driven Technology",
    body: "You never have to choose a programming language before explaining your goals. Depending on performance needs, integrations, team handoff, and scale, we recommend suitable stacks across frontend, backend, mobile, AI/ML, APIs, and databases.",
  },
  {
    number: "04",
    title: "Customization & Long-Term Support",
    body: "Whether adapting a ready-made edition around your brand or building a custom platform with ongoing monthly or annual maintenance plans, direct communication and transparent scope keep every milestone predictable.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-12 sm:py-16 lg:py-20">
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="accent">About {studioConfig.name}</Badge>
          </Reveal>
          <TextReveal triggerOnScroll={false} delay={0.06}>
            <h1 className="studio-page-title mt-5 max-w-4xl font-semibold text-[var(--foreground)]">
              An independent studio crafting websites as{" "}
              <span className="font-semibold metallic-accent-text">
                considered digital products.
              </span>
            </h1>
          </TextReveal>
          <Reveal yOffset={16} delay={0.12}>
            <p className="studio-lead-text mt-5 max-w-2xl text-[var(--muted)]">
              {studioConfig.name} brings together a curated catalog of ready-made web
              editions and direct custom development — engineered for brands that care
              equally about aesthetic presence and technical craft.
            </p>
          </Reveal>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      <section className="studio-container studio-section-y">
        <GsapStaggerGrid className="grid gap-6 md:grid-cols-2" stagger={0.07}>
          {PHILOSOPHY_CHAPTERS.map((chapter) => (
            <GsapInteractiveCard
              key={chapter.number}
              as="article"
              tiltStrength={2.5}
              liftY={-4}
              className="group h-full rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)] sm:rounded-[1.75rem] sm:p-9"
            >
              <div className="relative z-20">
                <span
                  data-gsap-icon
                  className="inline-block font-mono text-xs font-semibold tracking-[0.16em] text-[var(--accent-strong)]"
                >
                  {chapter.number}
                </span>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                  {chapter.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  {chapter.body}
                </p>
              </div>
            </GsapInteractiveCard>
          ))}
        </GsapStaggerGrid>

        {/* Core Stack & Architecture Independence */}
        <Reveal delay={0.08}>
          <div className="relative mt-10 overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]/60 p-6 sm:mt-12 sm:rounded-[2rem] sm:p-10">
            <GsapGlowLine className="absolute left-0 right-0 top-0" />
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <TextReveal>
                  <h2 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                    Flexible Technology Architecture
                  </h2>
                </TextReveal>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                  {TECHNOLOGY_SELECTION_PRINCIPLE} These are representative examples — final
                  stack choices follow your project scope, existing systems, and deployment target.
                </p>
              </div>
              <StudioButton
                href="/websites"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                <span>Explore the Showroom</span>
                <ArrowRight className="h-4 w-4" />
              </StudioButton>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {TECHNOLOGY_DOMAINS.map((domain) => (
                <div
                  key={domain.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5"
                >
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    {domain.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                    {domain.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {domain.examples.map((tech) => (
                      <TechnologyBadge key={tech} label={tech} size="sm" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <StudioCTA />
    </>
  );
}
