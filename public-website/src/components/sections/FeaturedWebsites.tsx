import { ArrowRight } from "lucide-react";
import { getFeaturedWebsites } from "@/lib/catalog";
import { loadFeaturedWebsitesFromDb } from "@/lib/server-data";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { StudioButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WebsiteCard } from "@/components/website/WebsiteCard";

export async function FeaturedWebsites() {
  let featured = await loadFeaturedWebsitesFromDb().catch(() => []);
  if (featured.length === 0) {
    featured = getFeaturedWebsites();
  }

  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface)]/45">
      <div className="studio-container studio-section-y">
        <SectionHeading
          eyebrow="Selected Showroom"
          title={
            <>
              Featured{" "}
              <span className="font-semibold metallic-accent-text">
                Ready-Made
              </span>{" "}
              Websites
            </>
          }
          description="Production-engineered digital products designed for immediate deployment or custom brand adaptation."
          action={
            <StudioButton href="/websites" variant="outline" size="md">
              <span>Browse All Websites</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </StudioButton>
          }
        />

        <GsapStaggerGrid
          className="mt-8 grid gap-5 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          stagger={0.07}
        >
          {featured.map((website) => (
            <WebsiteCard key={website.id} website={website} compact />
          ))}
        </GsapStaggerGrid>
      </div>
    </section>
  );
}
