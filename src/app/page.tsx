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
    "Discover ready-made Next.js websites crafted like digital products, or commission bespoke web design and engineering from Website Design Studio.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <>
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
