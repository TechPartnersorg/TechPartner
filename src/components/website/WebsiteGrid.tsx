import { SearchX } from "lucide-react";
import type { Website } from "@/types/studio";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { StudioButton } from "@/components/ui/Button";
import { WebsiteCard } from "@/components/website/WebsiteCard";

type WebsiteGridProps = {
  websites: Website[];
  onResetFilters?: () => void;
  hasActiveFilters?: boolean;
};

export function WebsiteGrid({
  websites,
  onResetFilters,
  hasActiveFilters = false,
}: WebsiteGridProps) {
  if (websites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[1.75rem] border border-[var(--border)] bg-[var(--background-elevated)] px-5 py-16 text-center sm:rounded-[2rem] sm:px-6 sm:py-20">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
          <SearchX className="h-6 w-6" />
        </span>
        <h3 className="mt-5 text-xl font-semibold text-[var(--foreground)]">
          {hasActiveFilters
            ? "We couldn't find a website matching your search."
            : "No websites found."}
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          {hasActiveFilters
            ? "Try adjusting your search keywords, technology stack, or category filter—or tell us what industry you need built."
            : "Catalog listings are currently being curated. Request a custom build anytime."}
        </p>

        <div className="mt-7 flex w-full max-w-md flex-col justify-center gap-3 min-[440px]:w-auto min-[440px]:flex-row">
          {onResetFilters && hasActiveFilters && (
            <StudioButton
              onClick={onResetFilters}
              variant="outline"
              size="md"
              className="w-full min-[440px]:w-auto"
            >
              Reset Filters
            </StudioButton>
          )}
          <StudioButton
            href="/contact"
            variant="accent"
            size="md"
            className="w-full min-[440px]:w-auto"
          >
            Request a Custom Website
          </StudioButton>
        </div>
      </div>
    );
  }

  return (
    <GsapStaggerGrid
      className={`grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7 ${
        websites.length === 2 ? "" : "lg:grid-cols-3"
      }`}
      stagger={0.05}
      once
    >
      {websites.map((website) => (
        <WebsiteCard key={website.id} website={website} />
      ))}
    </GsapStaggerGrid>
  );
}
