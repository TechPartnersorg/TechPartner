import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { studioConfig } from "@/config/studio";
import { Reveal } from "@/components/animations/Reveal";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";

export const metadata: Metadata = {
  title: "About the Studio",
  description: `Learn about ${studioConfig.name}'s design philosophy, Next.js engineering standards, performance discipline, and long-term partnership approach.`,
  alternates: {
    canonical: "/about",
  },
};

const PHILOSOPHY_CHAPTERS = [
  {
    number: "01",
    title: "Design Philosophy",
    body: "Great digital products communicate authority before a visitor reads a single paragraph. Every Website Design Studio release starts from typography hierarchy, calm spatial proportion, and disciplined light/dark color palettes rather than noisy decorative clutter.",
  },
  {
    number: "02",
    title: "Development Philosophy",
    body: "Visual elegance means very little if the underlying codebase is fragile. We write strict TypeScript, modular reusable components, and data-driven architectures that remain intuitive to expand whether you license a ready-made website or commission a bespoke build.",
  },
  {
    number: "03",
    title: "Technology & Performance",
    body: "Built around Next.js, React, Tailwind CSS, Motion, and GSAP where choreography adds genuine clarity. Heavy modules are cleanly split, respecting reduced-motion preferences and mobile performance budgets.",
  },
  {
    number: "04",
    title: "Customization & Long-Term Support",
    body: "You deal directly with the person designing and engineering your website. Whether adapting a ready-made edition around your brand or adding new workflows months after launch, direct WhatsApp and email communication keeps progress fast and clear.",
  },
];

const CORE_STACK = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Motion / Framer Motion",
  "GSAP",
  "Three.js",
  "Lucide React",
  "Vercel Edge Architecture",
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-12 sm:py-16 lg:py-20">
          <Badge variant="accent">About {studioConfig.name}</Badge>
          <h1 className="studio-page-title mt-5 max-w-4xl font-semibold text-[var(--foreground)]">
            An independent studio crafting websites as{" "}
            <span className="font-serif italic font-medium text-[var(--accent-strong)]">
              considered digital products.
            </span>
          </h1>
          <p className="studio-lead-text mt-5 max-w-2xl text-[var(--muted)]">
            {studioConfig.name} brings together a curated catalog of ready-made web
            editions and direct custom development — engineered for brands that care
            equally about aesthetic presence and technical craft.
          </p>
        </div>
      </section>

      <section className="studio-container studio-section-y">
        <div className="grid gap-6 md:grid-cols-2">
          {PHILOSOPHY_CHAPTERS.map((chapter, idx) => (
            <Reveal key={chapter.number} delay={idx * 0.06}>
              <article className="h-full rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 sm:rounded-[1.75rem] sm:p-9">
                <span className="font-mono text-xs font-semibold tracking-[0.16em] text-[var(--accent-strong)]">
                  {chapter.number}
                </span>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                  {chapter.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  {chapter.body}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Core Stack & Architecture Independence */}
        <Reveal delay={0.12}>
          <div className="mt-10 rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]/60 p-6 sm:mt-12 sm:rounded-[2rem] sm:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                  Production Technology Foundation
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                  Every project is optimized for Vercel deployment out of the box while
                  remaining cleanly portable to your own infrastructure whenever needed.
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

            <div className="mt-6 flex flex-wrap gap-2">
              {CORE_STACK.map((item) => (
                <TechnologyBadge key={item} label={item} size="md" />
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <StudioCTA />
    </>
  );
}
