import { Suspense } from "react";
import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Badge } from "@/components/ui/Badge";
import { WebsiteCatalogClient } from "@/components/website/WebsiteCatalogClient";

export const metadata: Metadata = {
  title: "Website Marketplace & Catalog",
  description: `Browse ready-made Next.js, React, Motion, and Three.js websites designed and developed by ${studioConfig.name}. Filter by category, stack, or package tier.`,
  alternates: {
    canonical: "/websites",
  },
};

function CatalogFallback() {
  return (
    <div className="space-y-8">
      <div className="h-48 animate-pulse rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]" />
      <div className="grid gap-7 md:grid-cols-2 2xl:grid-cols-3">
        <div className="h-96 animate-pulse rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]" />
        <div className="h-96 animate-pulse rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]" />
      </div>
    </div>
  );
}

export default function WebsitesPage() {
  return (
    <>
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-12 sm:py-16 lg:py-20">
          <Badge variant="accent">Digital Showroom Catalog</Badge>
          <h1 className="studio-page-title mt-5 max-w-3xl font-semibold text-[var(--foreground)]">
            Ready-made websites built for{" "}
            <span className="font-serif italic font-medium text-[var(--accent-strong)]">
              immediate polish.
            </span>
          </h1>
          <p className="studio-lead-text mt-4 max-w-2xl text-[var(--muted)]">
            Every edition is crafted with clean TypeScript, Next.js, and responsive design
            precision. Filter by discipline, technology stack, or package tier.
          </p>
        </div>
      </section>

      <section className="studio-container py-10 sm:py-14 lg:py-16">
        <Suspense fallback={<CatalogFallback />}>
          <WebsiteCatalogClient />
        </Suspense>
      </section>

      <StudioCTA />
    </>
  );
}
