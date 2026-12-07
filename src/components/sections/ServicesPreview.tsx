import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { STUDIO_SERVICES } from "@/data/services";
import { Reveal } from "@/components/animations/Reveal";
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
              <span className="font-serif italic font-medium text-[var(--accent-strong)]">
                design &amp; engineering.
              </span>
            </>
          }
          description="Need a tailored digital experience built around your exact goals, custom integrations, or interactive motion visuals? Work directly with the studio from concept through launch."
          action={
            <StudioButton href="/services" variant="primary" size="md">
              <span>All Custom Services</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </StudioButton>
          }
        />

        <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 xl:grid-cols-3">
          {previewServices.map((service, idx) => (
            <Reveal key={service.id} delay={idx * 0.05}>
              <Link
                href={`/services#${service.slug}`}
                className="group flex h-full flex-col justify-between rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--border-accent)] hover:shadow-[var(--shadow-card)] sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                      <CategoryIcon name={service.iconName} className="h-4 w-4" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-strong)]" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)]">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                    {service.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {service.description}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
