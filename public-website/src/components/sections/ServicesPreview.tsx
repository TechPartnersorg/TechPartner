import { ArrowRight, ArrowUpRight } from "lucide-react";
import { STUDIO_SERVICES } from "@/data/services";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { StudioButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ServicesPreview() {
  const previewServices = STUDIO_SERVICES.slice(0, 6);

  return (
    <section className="border-t border-[var(--border)] bg-[var(--surface)]/45">
      <div className="studio-container studio-section-y">
        <SectionHeading
          eyebrow="Bespoke Studio"
          title={
            <>
              Custom website{" "}
              <span className="font-semibold metallic-accent-text">
                design &amp; engineering.
              </span>
            </>
          }
          description="Need a tailored digital experience built around your exact goals, custom integrations, or preferred backend and database stack? Explain your requirements first — technology recommendations adapt to your project."
          action={
            <StudioButton href="/services" variant="primary" size="md">
              <span>All Custom Services</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </StudioButton>
          }
        />

        <GsapStaggerGrid
          className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 xl:grid-cols-3"
          stagger={0.06}
        >
          {previewServices.map((service) => (
            <GsapInteractiveCard
              key={service.id}
              href={`/services#${service.slug}`}
              className="group flex h-full flex-col justify-between rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)] sm:p-7"
            >
              <div className="relative z-20">
                <div className="flex items-center justify-between">
                  <span
                    data-gsap-icon
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  >
                    <CategoryIcon name={service.iconName} className="h-4 w-4" />
                  </span>
                  <span data-gsap-arrow className="inline-flex">
                    <ArrowUpRight className="h-4 w-4 text-[var(--muted)] transition-colors group-hover:text-[var(--accent-strong)]" />
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                  {service.title}
                </h3>
                <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                  {service.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  {service.description}
                </p>
              </div>
            </GsapInteractiveCard>
          ))}
        </GsapStaggerGrid>
      </div>
    </section>
  );
}
