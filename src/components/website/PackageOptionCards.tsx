import { ArrowUpRight, Check } from "lucide-react";
import type { PackageOption } from "@/types/studio";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

type PackageOptionCardsProps = {
  packages: PackageOption[];
  buildInquiryHref: (pkg: PackageOption) => string;
  selectedPackageId?: string;
  onSelectPackage?: (pkg: PackageOption) => void;
};

export function PackageOptionCards({
  packages,
  buildInquiryHref,
  selectedPackageId,
  onSelectPackage,
}: PackageOptionCardsProps) {
  const gridClass =
    packages.length === 1
      ? "max-w-2xl"
      : packages.length === 2
        ? "md:grid-cols-2"
        : "md:grid-cols-2 xl:grid-cols-3";

  return (
    <div className={`grid gap-6 ${gridClass}`}>
      {packages.map((pkg) => {
        const isSelected = selectedPackageId ? selectedPackageId === pkg.id : false;
        const isEmphasized = selectedPackageId ? isSelected : Boolean(pkg.highlighted);

        return (
          <div
            key={pkg.id}
            className={`flex flex-col justify-between rounded-[1.5rem] border p-6 transition-all sm:rounded-[1.75rem] sm:p-7 ${
              isEmphasized
                ? "border-[var(--border-accent)] bg-gradient-to-b from-[var(--accent-soft)]/50 to-[var(--background-elevated)] shadow-[var(--shadow-card)]"
                : "border-[var(--border)] bg-[var(--background-elevated)]"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                  {pkg.name}
                </h3>
                {pkg.badge && <Badge variant="accent">{pkg.badge}</Badge>}
              </div>

              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-4">
                <span className="text-2xl font-semibold text-[var(--foreground)]">
                  {pkg.priceLabel}
                </span>
                <span className="font-mono text-xs text-[var(--muted)]">
                  {pkg.deliveryEstimate}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
                {pkg.description}
              </p>

              <ul className="mt-5 space-y-2.5">
                {pkg.includes.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2.5 text-sm text-[var(--foreground-secondary)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-strong)]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-col gap-2.5">
              {onSelectPackage && (
                <StudioButton
                  onClick={() => onSelectPackage(pkg)}
                  variant={isSelected ? "accent" : "secondary"}
                  size="md"
                  className="w-full"
                >
                  <span>{isSelected ? "Selected in Estimate" : "Include in Estimate"}</span>
                </StudioButton>
              )}

              <StudioButton
                href={buildInquiryHref(pkg)}
                variant={isEmphasized && !onSelectPackage ? "accent" : "outline"}
                size="lg"
                className="w-full"
              >
                <span>Select &amp; Inquire</span>
                <ArrowUpRight className="h-4 w-4" />
              </StudioButton>
            </div>
          </div>
        );
      })}
    </div>
  );
}
