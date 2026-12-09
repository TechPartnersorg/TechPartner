import type { Metadata } from "next";
import { buildCoreMetadata } from "@/config/seo";
import { STUDIO_SERVICES } from "@/data/catalog";
import { buildServiceCatalogJsonLd } from "@/lib/seo-schema";
import { AboutPreview } from "@/components/sections/AboutPreview";
import { CategoriesSection } from "@/components/sections/CategoriesSection";
import { FeaturedWebsites } from "@/components/sections/FeaturedWebsites";
import { FirstVisitOfferDialog } from "@/components/sections/FirstVisitOfferDialog";
import { Hero } from "@/components/sections/Hero";
import { ServicesPreview } from "@/components/sections/ServicesPreview";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { StudioValues } from "@/components/sections/StudioValues";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = buildCoreMetadata("home");

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildServiceCatalogJsonLd(STUDIO_SERVICES)} />
      <FirstVisitOfferDialog />
      <Hero />
      <StudioValues />
      <FeaturedWebsites />
      <CategoriesSection />
      <ServicesPreview />
      <AboutPreview />
      <StudioCTA />
    </>
  );
}
