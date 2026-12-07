import { Suspense } from "react";
import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { ContactClient } from "@/components/contact/ContactClient";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Contact Studio",
  description: `Reach ${studioConfig.name} directly via WhatsApp, email, or a structured project inquiry brief.`,
  alternates: {
    canonical: "/contact",
  },
};

function ContactFallback() {
  return (
    <div className="h-[28rem] animate-pulse rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]" />
  );
}

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-12 sm:py-16 lg:py-20">
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="accent">Start a Conversation</Badge>
          </Reveal>
          <TextReveal triggerOnScroll={false} delay={0.06}>
            <h1 className="studio-page-title mt-5 max-w-3xl font-semibold text-[var(--foreground)]">
              Let&apos;s build your next{" "}
              <span className="font-semibold metallic-accent-text">
                digital flagship.
              </span>
            </h1>
          </TextReveal>
          <Reveal yOffset={16} delay={0.12}>
            <p className="studio-lead-text mt-4 max-w-2xl text-[var(--muted)]">
              Whether you want to deploy a ready-made website edition or commission a
              custom build from scratch, reach out directly by WhatsApp, email, or project
              brief.
            </p>
          </Reveal>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      <section className="studio-container py-10 sm:py-16 lg:py-20">
        <Suspense fallback={<ContactFallback />}>
          <ContactClient />
        </Suspense>
      </section>
    </>
  );
}
