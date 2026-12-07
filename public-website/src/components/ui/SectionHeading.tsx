"use client";

import type { ReactNode } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { Badge } from "@/components/ui/Badge";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
}: SectionHeadingProps) {
  if (align === "center") {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <Reveal direction="scale" yOffset={14}>
          <Badge variant="accent">{eyebrow}</Badge>
        </Reveal>
        <TextReveal delay={0.04}>
          <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
            {title}
          </h2>
        </TextReveal>
        {description && (
          <Reveal yOffset={16} delay={0.1}>
            <p className="studio-lead-text mt-4 text-[var(--muted)]">
              {description}
            </p>
          </Reveal>
        )}
        {action && (
          <Reveal yOffset={14} delay={0.14} className="mt-6 flex justify-center">
            {action}
          </Reveal>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div className="max-w-2xl">
        <Reveal direction="scale" yOffset={14}>
          <Badge variant="accent">{eyebrow}</Badge>
        </Reveal>
        <TextReveal delay={0.04}>
          <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
            {title}
          </h2>
        </TextReveal>
        {description && (
          <Reveal yOffset={16} delay={0.1}>
            <p className="studio-lead-text mt-4 text-[var(--muted)]">
              {description}
            </p>
          </Reveal>
        )}
      </div>
      {action && (
        <Reveal direction="right" yOffset={12} delay={0.14} className="shrink-0">
          {action}
        </Reveal>
      )}
    </div>
  );
}
