import { Suspense } from "react";
import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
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
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-12 sm:py-16 lg:py-20">
          <Badge variant="accent">Start a Conversation</Badge>
          <h1 className="studio-page-title mt-5 max-w-3xl font-semibold text-[var(--foreground)]">
            Let&apos;s build your next{" "}
            <span className="font-serif italic font-medium text-[var(--accent-strong)]">
              digital flagship.
            </span>
          </h1>
          <p className="studio-lead-text mt-4 max-w-2xl text-[var(--muted)]">
            Whether you want to deploy a ready-made website edition or commission a
            custom build from scratch, reach out directly by WhatsApp, email, or project
            brief.
          </p>
        </div>
      </section>

      <section className="studio-container py-10 sm:py-16 lg:py-20">
        <Suspense fallback={<ContactFallback />}>
          <ContactClient />
        </Suspense>
      </section>
    </>
  );
}
