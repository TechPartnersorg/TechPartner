import { Suspense } from "react";
import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
import { AboutPreview } from "@/components/sections/AboutPreview";
import { CategoriesSection } from "@/components/sections/CategoriesSection";
import { FeaturedWebsites } from "@/components/sections/FeaturedWebsites";
import { Hero } from "@/components/sections/Hero";
import { ServicesPreview } from "@/components/sections/ServicesPreview";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { StudioValues } from "@/components/sections/StudioValues";

export const metadata: Metadata = {
  title: `${studioConfig.name} — Premium Website Marketplace & Custom Development`,
  description:
    "Discover ready-made websites crafted like digital products, or commission bespoke software engineering tailored to your requirements from Web Design Studio.",
  alternates: {
    canonical: "/",
  },
};

function FeaturedFallback() {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface)]/45">
      <div className="studio-container studio-section-y">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className="h-80 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)]" />
          <div className="h-80 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)]" />
          <div className="hidden h-80 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] lg:block" />
          <div className="hidden h-80 animate-pulse rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] xl:block" />
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <StudioValues />
      <Suspense fallback={<FeaturedFallback />}>
        <FeaturedWebsites />
      </Suspense>
      <CategoriesSection />
      <ServicesPreview />
      <AboutPreview />
      <StudioCTA />
    </>
  );
}
