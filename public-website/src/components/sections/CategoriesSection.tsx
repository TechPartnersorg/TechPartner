import { ArrowUpRight } from "lucide-react";
import { WEBSITE_CATEGORIES } from "@/data/categories";
import { formatINR, getCategoryCounts } from "@/lib/catalog";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { StudioButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function CategoriesSection() {
  const counts = getCategoryCounts();

  return (
    <section className="studio-container studio-section-y">
      <SectionHeading
        eyebrow="Browse by Industry"
        title={
          <>
            Curated across{" "}
            <span className="font-semibold metallic-accent-text">
              19 disciplines.
            </span>
          </>
        }
        description="Explore all 19 supported website categories with transparent INR starting prices across Basic, Professional, and Premium packages."
        action={
          <StudioButton href="/services#category-pricing" variant="secondary" size="md">
            <span>Compare All Packages</span>
            <ArrowUpRight className="h-4 w-4" />
          </StudioButton>
        }
      />

      <GsapStaggerGrid
        className="mt-10 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 sm:mt-12 xl:grid-cols-5"
        stagger={0.04}
      >
        {WEBSITE_CATEGORIES.map((category) => {
          const count = counts[category.slug] || 0;
          return (
            <GsapInteractiveCard
              key={category.slug}
              href={`/websites?category=${category.slug}`}
              className="group flex h-full flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)]"
              tiltStrength={2.5}
              liftY={-4}
            >
              <div className="relative z-20">
                <div className="flex items-center justify-between gap-2">
                  <span
                    data-gsap-icon
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent-strong)] transition-colors group-hover:border-[var(--border-accent)] group-hover:bg-[var(--accent-soft)]"
                  >
                    <CategoryIcon name={category.iconName} className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent-strong)]">
                    From {formatINR(category.pricing.basic)}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                  {category.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
                  {category.description}
                </p>
              </div>

              <div className="relative z-20 mt-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--foreground-secondary)] transition-colors group-hover:text-[var(--accent-strong)]">
                  <span>Explore</span>
                  <span data-gsap-arrow className="inline-flex">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </span>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  {count > 0 ? `${count} edition${count > 1 ? "s" : ""}` : "3 packages"}
                </span>
              </div>
            </GsapInteractiveCard>
          );
        })}
      </GsapStaggerGrid>
    </section>
  );
}
