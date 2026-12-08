import { Suspense } from "react";
import type { Metadata } from "next";
import { buildCoreMetadata } from "@/config/seo";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { ContactClient } from "@/components/contact/ContactClient";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = buildCoreMetadata("contact");

function ContactFallback() {
  return (
    <div className="h-[28rem] animate-pulse rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]" />
  );
}

export default function ContactPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-5 sm:py-6 lg:py-7">
          <Breadcrumbs items={breadcrumbs} className="mb-3" />
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="accent">Start a Conversation</Badge>
          </Reveal>
          <TextReveal triggerOnScroll={false} delay={0.06}>
            <h1 className="studio-page-title mt-3 max-w-3xl font-semibold text-[var(--foreground)]">
              Let&apos;s build your next{" "}
              <span className="font-semibold metallic-accent-text">
                digital flagship.
              </span>
            </h1>
          </TextReveal>
          <Reveal yOffset={16} delay={0.12}>
            <p className="studio-lead-text mt-2 max-w-2xl text-[var(--muted)]">
              Whether you want to deploy a ready-made website edition or commission a
              custom build from scratch, reach out directly by WhatsApp, email, or project
              brief.
            </p>
          </Reveal>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      <section className="studio-container py-6 sm:py-8">
        <Suspense fallback={<ContactFallback />}>
          <ContactClient />
        </Suspense>
      </section>
    </>
  );
}
