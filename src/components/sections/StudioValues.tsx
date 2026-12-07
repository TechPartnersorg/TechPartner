"use client";

import {
  Cpu,
  Gauge,
  Gem,
  LifeBuoy,
  MonitorSmartphone,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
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
    title: "Modern Technology",
    description:
      "Built cleanly on React, Next.js, TypeScript, Tailwind CSS, Motion, GSAP, and Three.js for effortless maintainability.",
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
            <span className="font-serif italic font-medium text-[var(--accent-strong)]">
              flagship product.
            </span>
          </>
        }
        description="Whether you license a ready-made edition or commission a custom build, the engineering and visual discipline remain identical."
      />

      <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 xl:grid-cols-3">
        {STUDIO_PILLARS.map(({ title, description, Icon }, idx) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.55,
              delay: idx * 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="group rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 transition-all duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)] sm:p-7"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)] transition-transform duration-300 group-hover:scale-105">
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <h3 className="mt-5 text-lg font-semibold tracking-tight text-[var(--foreground)]">
              {title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
              {description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
