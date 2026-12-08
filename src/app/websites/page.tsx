import { Suspense } from "react";
import type { Metadata } from "next";
import { buildCoreMetadata, CORE_PAGE_SEO } from "@/config/seo";
import { WEBSITES } from "@/data/websites";
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
} from "@/lib/seo-schema";
import { getPublicCatalogBundle } from "@/lib/server-data";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { WebsiteCatalogClient } from "@/components/website/WebsiteCatalogClient";

export const metadata: Metadata = buildCoreMetadata("websites");

function CatalogFallback() {
  return (
    <>
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-5 sm:py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div className="max-w-2xl flex-1 space-y-2.5">
              <div className="h-5 w-48 animate-pulse rounded-full bg-[var(--surface)]" />
              <div className="h-9 w-80 max-w-full animate-pulse rounded-xl bg-[var(--surface)]" />
              <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-[var(--surface)]" />
            </div>
            <div className="h-11 w-full animate-pulse rounded-full bg-[var(--surface)] lg:max-w-[26rem] xl:max-w-[28rem]" />
          </div>
        </div>
      </section>
      <section className="studio-container pb-10 pt-5 sm:pb-12 sm:pt-6 lg:pb-14">
        <div className="space-y-5">
          <div className="h-24 animate-pulse rounded-[1.25rem] border border-[var(--border)] bg-[var(--surface)]" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            <div className="h-96 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
            <div className="h-96 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]" />
            <div className="hidden h-96 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)] lg:block" />
          </div>
        </div>
      </section>
    </>
  );
}

function LiveCatalogLoader() {
  const bundle = getPublicCatalogBundle();
  return (
    <WebsiteCatalogClient
      initialWebsites={bundle.websites}
      initialCategories={bundle.categories}
    />
  );
}

export default function WebsitesPage() {
  const websitesSeo = CORE_PAGE_SEO.websites;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { label: "Home", href: "/" },
          { label: "Websites", href: "/websites" },
        ])}
      />
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: websitesSeo.title,
          description: websitesSeo.description,
          path: "/websites",
          items: WEBSITES.filter((site) => site.isActive !== false).map((site) => ({
            name: site.name,
            url: `/websites/${site.slug}`,
          })),
        })}
      />
      <Suspense fallback={<CatalogFallback />}>
        <LiveCatalogLoader />
      </Suspense>

      <StudioCTA />
    </>
  );
}
