import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import { STUDIO_SERVICES } from "@/data/services";
import { Reveal } from "@/components/animations/Reveal";
import { StudioPricingCatalog } from "@/components/services/StudioPricingCatalog";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

export const metadata: Metadata = {
  title: "Custom Website Development Services",
  description:
    "Bespoke website design, React and Next.js engineering, e-commerce architecture, 3D interactive Three.js builds, API integrations, and long-term maintenance.",
  alternates: {
    canonical: "/services",
  },
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discovery & Scope Architecture",
    description:
      "We clarify your goals, audience, required pages, and technical integrations so every design and code decision aligns with real business outcomes.",
  },
  {
    step: "02",
    title: "Visual Direction & Prototype",
    description:
      "Custom typography, color tokens across light and dark modes, responsive layout systems, and intentional motion hierarchy.",
  },
  {
    step: "03",
    title: "Production Engineering",
    description:
      "Clean TypeScript, Next.js, Tailwind CSS, Motion, GSAP, and Three.js development engineered for speed, SEO, and accessibility.",
  },
  {
    step: "04",
    title: "Launch & Ongoing Care",
    description:
      "Production Vercel or custom infrastructure deployment, route verification, and optional ongoing maintenance.",
  },
];

export default function ServicesPage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="studio-container py-12 sm:py-16 lg:py-20">
          <Badge variant="accent">Custom Development Studio</Badge>
          <h1 className="studio-page-title mt-5 max-w-3xl font-semibold text-[var(--foreground)]">
            Websites engineered from{" "}
            <span className="font-serif italic font-medium text-[var(--accent-strong)]">
              first principles.
            </span>
          </h1>
          <p className="studio-lead-text mt-4 max-w-2xl text-[var(--muted)]">
            Alongside our ready-made editions, Website Design Studio partners directly
            with brands and founders to design, engineer, and maintain bespoke digital
            products.
          </p>

          <div className="mt-8 flex flex-col gap-3 min-[440px]:flex-row min-[440px]:flex-wrap">
            <StudioButton
              href="/contact"
              variant="accent"
              size="lg"
              className="w-full min-[440px]:w-auto"
            >
              <span>Start a Custom Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </StudioButton>
            <StudioButton
              href="/websites"
              variant="outline"
              size="lg"
              className="w-full min-[440px]:w-auto"
            >
              <span>Browse Ready-Made Sites</span>
            </StudioButton>
          </div>
        </div>
      </section>

      {/* 9 Service Categories */}
      <section className="studio-container studio-section-y">
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {STUDIO_SERVICES.map((service, idx) => (
            <Reveal key={service.id} delay={idx * 0.04}>
              <article
                id={service.slug}
                className="flex h-full scroll-mt-24 flex-col justify-between rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--border-accent)] sm:rounded-[1.75rem] sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]">
                      <CategoryIcon name={service.iconName} className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                      0{idx + 1}
                    </span>
                  </div>

                  <h2 className="mt-5 text-xl font-semibold tracking-tight text-[var(--foreground)]">
                    {service.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                    {service.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {service.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[var(--border)] pt-5">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--foreground-secondary)]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-[var(--border)] pt-4">
                  <p className="text-[11px] leading-relaxed text-[var(--muted)]">
                    <strong className="text-[var(--foreground)]">Ideal for:</strong>{" "}
                    {service.idealFor}
                  </p>
                  <StudioButton
                    href={`/contact?projectType=${encodeURIComponent(service.title)}`}
                    variant="outline"
                    size="md"
                    className="mt-4 w-full"
                  >
                    <span>Discuss {service.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </StudioButton>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <StudioPricingCatalog />

      {/* Studio Process */}
      <section className="border-t border-[var(--border)] bg-[var(--surface)]/45">
        <div className="studio-container studio-section-y">
          <div className="max-w-2xl">
            <Badge variant="outline">Delivery Process</Badge>
            <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
              From initial conversation to{" "}
              <span className="font-serif italic font-medium text-[var(--accent-strong)]">
                production launch.
              </span>
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item, idx) => (
              <Reveal key={item.step} delay={idx * 0.06}>
                <div className="h-full rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-6">
                  <span className="font-mono text-sm font-semibold text-[var(--accent-strong)]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <StudioCTA />
    </>
  );
}
