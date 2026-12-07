import { Suspense } from "react";
import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
import { loadPublicCatalogBundle } from "@/lib/server-data";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { WebsiteCatalogClient } from "@/components/website/WebsiteCatalogClient";

export const metadata: Metadata = {
  title: "Website Marketplace & Catalog",
  description: `Browse ready-made websites and custom solutions designed and developed by ${studioConfig.name}. Filter by category, stack, or package tier.`,
  alternates: {
    canonical: "/websites",
  },
};

function CatalogFallback() {
  return (
    <>
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-10 sm:py-12">
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="mx-auto h-6 w-44 animate-pulse rounded-full bg-[var(--surface)]" />
            <div className="h-12 animate-pulse rounded-2xl bg-[var(--surface)]" />
            <div className="h-12 animate-pulse rounded-full bg-[var(--surface)]" />
          </div>
        </div>
      </section>
      <section className="studio-container py-8 sm:py-10 lg:py-12">
        <div className="space-y-6">
          <div className="h-28 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="h-96 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
            <div className="h-96 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
            <div className="hidden h-96 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)] lg:block" />
          </div>
        </div>
      </section>
    </>
  );
}

async function LiveCatalogLoader() {
  const bundle = await loadPublicCatalogBundle();
  return (
    <WebsiteCatalogClient
      initialWebsites={bundle.websites}
      initialCategories={bundle.categories}
    />
  );
}

export default function WebsitesPage() {
  return (
    <>
      <Suspense fallback={<CatalogFallback />}>
        <LiveCatalogLoader />
      </Suspense>

      <StudioCTA />
    </>
  );
}
