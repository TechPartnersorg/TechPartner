"use client";

import {
  Cpu,
  Gauge,
  Gem,
  LifeBuoy,
  MonitorSmartphone,
  SlidersHorizontal,
} from "lucide-react";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STUDIO_PILLARS = [
  {
    title: "Premium Design",
    description:
      "Intentional typography, generous whitespace, and tailored light and dark visual systems — never generic templates.",
    Icon: Gem,
  },
  {
    title: "Responsive Development",
    description:
      "Thoughtfully adapted from 320px handhelds to ultrawide studio displays without overlapping layouts or awkward scaling.",
    Icon: MonitorSmartphone,
  },
  {
    title: "Requirement-Driven Stack",
    description:
      "Frontend, backend, mobile, database, and cloud technologies (from React, Vue, or Angular to Node.js, Python, Java, Go, PHP, or Flutter) chosen to fit your project goals.",
    Icon: Cpu,
  },
  {
    title: "Performance Focused",
    description:
      "Optimized images, dynamic code splitting, clean semantic HTML, and Core Web Vitals awareness out of the box.",
    Icon: Gauge,
  },
  {
    title: "Custom Development",
    description:
      "Every ready-made edition can be adapted around your brand identity, or built completely from first principles.",
    Icon: SlidersHorizontal,
  },
  {
    title: "Long-Term Support",
    description:
      "Direct communication via WhatsApp and email for ongoing updates, refinements, and future feature expansion.",
    Icon: LifeBuoy,
  },
];

export function StudioValues() {
  return (
    <section className="studio-container studio-section-y">
      <SectionHeading
        eyebrow="Studio Standards"
        title={
          <>
            Every website treated like a{" "}
            <span className="font-semibold metallic-accent-text">
              flagship product.
            </span>
          </>
        }
        description="Whether you license a ready-made edition or commission a custom build, the engineering and visual discipline remain identical."
      />

      <GsapStaggerGrid
        className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 xl:grid-cols-3"
        stagger={0.06}
      >
        {STUDIO_PILLARS.map(({ title, description, Icon }) => (
          <GsapInteractiveCard
            key={title}
            className="group h-full rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)] sm:p-7"
          >
            <div
              data-gsap-icon
              className="relative z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="relative z-20 mt-5 text-lg font-semibold tracking-tight text-[var(--foreground)] transition-colors duration-200 group-hover:text-[var(--accent-strong)]">
              {title}
            </h3>
            <p className="relative z-20 mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
              {description}
            </p>
          </GsapInteractiveCard>
        ))}
      </GsapStaggerGrid>
    </section>
  );
}
