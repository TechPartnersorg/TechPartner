import { ArrowRight } from "lucide-react";
import { getFeaturedWebsites } from "@/lib/catalog";
import { Reveal } from "@/components/animations/Reveal";
import { StudioButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WebsiteCard } from "@/components/website/WebsiteCard";

export function FeaturedWebsites() {
  const featured = getFeaturedWebsites();

  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface)]/45">
      <div className="studio-container studio-section-y">
        <SectionHeading
          eyebrow="Selected Showroom"
          title={
            <>
              Featured{" "}
              <span className="font-serif italic font-medium text-[var(--accent-strong)]">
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

        <div className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-2 lg:gap-7">
          {featured.map((website, idx) => (
            <Reveal key={website.id} delay={idx * 0.06}>
              <WebsiteCard website={website} featuredLayout />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
