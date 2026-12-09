import { ArrowRight } from "lucide-react";
import { getFeaturedWebsites } from "@/lib/catalog";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { StudioButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WebsiteCard } from "@/components/website/WebsiteCard";

export function FeaturedWebsites() {
  const featured = getFeaturedWebsites();

  return (
    <section
      id="featured-projects"
      className="scroll-mt-20 border-y border-[var(--border)] bg-[var(--surface)]/45"
    >
      <div className="studio-container studio-section-y">
        <SectionHeading
          eyebrow="Selected Showroom"
          title={
            <>
              Featured{" "}
              <span className="font-semibold metallic-accent-text">
                Studio
              </span>{" "}
              Projects
            </>
          }
          description="Real-world client platforms and active builds engineered for clarity, performance, and custom adaptation."
          action={
            <StudioButton href="/websites" variant="outline" size="md">
              <span>Browse All Projects</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </StudioButton>
          }
        />

        <GsapStaggerGrid
          className={`mt-8 grid grid-cols-1 gap-5 sm:mt-10 ${
            featured.length >= 4
              ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : featured.length === 3
                ? "sm:grid-cols-2 lg:grid-cols-3"
                : featured.length === 2
                  ? "sm:grid-cols-2"
                  : "max-w-md"
          }`}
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
