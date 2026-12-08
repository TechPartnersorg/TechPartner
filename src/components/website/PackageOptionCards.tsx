import { ArrowUpRight, Check } from "lucide-react";
import type { PackageOption } from "@/types/studio";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

type PackageOptionCardsProps = {
  packages: PackageOption[];
  buildInquiryHref: (pkg: PackageOption) => string;
  selectedPackageId?: string;
  onSelectPackage?: (pkg: PackageOption) => void;
  compact?: boolean;
};

export function PackageOptionCards({
  packages,
  buildInquiryHref,
  selectedPackageId,
  onSelectPackage,
  compact = false,
}: PackageOptionCardsProps) {
  const gridClass =
    packages.length === 1
      ? "max-w-2xl"
      : packages.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-2 xl:grid-cols-3";

  return (
    <GsapStaggerGrid
      className={`grid ${compact ? "gap-4 sm:gap-5" : "gap-6"} ${gridClass}`}
      stagger={0.07}
      refreshKey={packages.map((pkg) => pkg.id).join(",")}
    >
      {packages.map((pkg) => {
        const isSelected = selectedPackageId ? selectedPackageId === pkg.id : false;
        const isEmphasized = selectedPackageId ? isSelected : Boolean(pkg.highlighted);

        return (
          <GsapInteractiveCard
            key={pkg.id}
            tiltStrength={2.5}
            liftY={-4}
            className={`group flex flex-col justify-between border transition-all duration-300 hover:shadow-[var(--shadow-card)] ${
              compact
                ? "rounded-[1.35rem] p-4.5 sm:rounded-[1.5rem] sm:p-5"
                : "rounded-[1.5rem] p-6 sm:rounded-[1.75rem] sm:p-7"
            } ${
              isEmphasized
                ? "border-[var(--border-accent)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-[var(--background-elevated)] shadow-[var(--shadow-card)]"
                : "border-[var(--border)] bg-[var(--background-elevated)] hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)]"
            }`}
          >
            <div className="relative z-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3
                  className={`font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] ${
                    compact ? "text-base sm:text-lg" : "text-lg"
                  }`}
                >
                  {pkg.name}
                </h3>
                {pkg.badge && <Badge variant="accent">{pkg.badge}</Badge>}
              </div>

              <div
                className={`flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] ${
                  compact ? "mt-3 pb-3" : "mt-4 pb-4"
                }`}
              >
                <span
                  className={`font-semibold text-[var(--foreground)] ${
                    compact ? "text-xl" : "text-2xl"
                  }`}
                >
                  {pkg.priceLabel}
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  {pkg.deliveryEstimate}
                </span>
              </div>

              <p
                className={`leading-relaxed text-[var(--muted)] ${
                  compact ? "mt-3 text-xs sm:text-[13px]" : "mt-4 text-sm"
                }`}
              >
                {pkg.description}
              </p>

              <ul className={compact ? "mt-3.5 space-y-1.5" : "mt-5 space-y-2.5"}>
                {pkg.includes.map((line) => (
                  <li
                    key={line}
                    className={`flex items-start gap-2 text-[var(--foreground-secondary)] ${
                      compact ? "text-xs leading-snug sm:text-[13px]" : "gap-2.5 text-sm"
                    }`}
                  >
                    <Check
                      className={`mt-0.5 shrink-0 text-[var(--accent-strong)] ${
                        compact ? "h-3.5 w-3.5" : "h-4 w-4"
                      }`}
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`relative z-20 flex flex-col ${
                compact ? "mt-5 gap-2" : "mt-7 gap-2.5"
              }`}
            >
              {onSelectPackage && (
                <StudioButton
                  onClick={() => onSelectPackage(pkg)}
                  variant={isSelected ? "accent" : "secondary"}
                  size={compact ? "sm" : "md"}
                  className="w-full"
                >
                  <span>{isSelected ? "Selected in Estimate" : "Include in Estimate"}</span>
                </StudioButton>
              )}

              <StudioButton
                href={buildInquiryHref(pkg)}
                variant={isEmphasized && !onSelectPackage ? "accent" : "outline"}
                size={compact ? "sm" : "lg"}
                className="w-full"
              >
                <span>Select &amp; Inquire</span>
                <span data-gsap-arrow className="inline-flex">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </StudioButton>
            </div>
          </GsapInteractiveCard>
        );
      })}
    </GsapStaggerGrid>
  );
}
