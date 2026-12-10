import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { buildCoreMetadata } from "@/config/seo";
import { STUDIO_SERVICES } from "@/data/catalog";
import { buildBreadcrumbJsonLd, buildServiceCatalogJsonLd } from "@/lib/seo-schema";
import { getPublicCatalogBundle } from "@/lib/server-data";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { StudioPricingCatalog } from "@/components/services/StudioPricingCatalog";
import { StudioCTA } from "@/components/sections/StudioCTA";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqSection } from "@/components/seo/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import type { FaqItem } from "@/types/studio";

export const metadata: Metadata = buildCoreMetadata("services");

const SERVICES_FAQS: FaqItem[] = [
  {
    question: "How much does a ready-made vs custom website cost at TechPartners?",
    answer:
      "Ready-made website customization starts at ₹4,999, while custom websites built from scratch start at ₹4,000 for 4 base pages (₹500 per extra page) plus any optional features or integrations you select.",
  },
  {
    question: "What ongoing website maintenance plans are available?",
    answer:
      "Monthly care plans include Starter (₹999/month), Growth (₹2,499/month), and Pro Engineering (₹4,999/month). Annual plans include Annual Essential (₹9,999/year) and Annual Priority (₹24,999/year), plus Custom SLA plans.",
  },
  {
    question: "Which frontend, backend, mobile, and database stacks do you support?",
    answer:
      "We select stacks around your goals — including React, Next.js, Angular, Vue.js, Svelte, Node.js, Python, Java, PHP, Go, C#/.NET, Flutter, React Native, Android, iOS, and SQL/NoSQL databases.",
  },
  {
    question: "Do you work with clients across Chennai, Bangalore, Mumbai, and other cities in India?",
    answer:
      "Yes. TechPartners partners with founders and companies across India including Chennai, Bangalore, Hyderabad, Mumbai, Coimbatore, Madurai, Delhi, Pune, and Kochi via direct WhatsApp, email, and video walkthroughs.",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discovery & Scope Architecture",
    description:
      "We clarify your goals, audience, required pages, and integrations first — recommending languages, frameworks, and databases tailored to your actual requirements.",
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
      "Clean, modular code across the selected frontend, backend, mobile, and database stack — built for speed, security, SEO, and maintainability.",
  },
  {
    step: "04",
    title: "Launch & Ongoing Care",
    description:
      "Production cloud or custom infrastructure deployment, route verification, and optional monthly, annual, or custom maintenance plans.",
  },
];

function LivePricingSection() {
  const bundle = getPublicCatalogBundle();
  return (
    <StudioPricingCatalog
      initialCategories={bundle.categories}
      initialFeatures={bundle.features}
      initialMaintenancePlans={bundle.maintenancePlans}
      initialRules={bundle.rules}
    />
  );
}

export default function ServicesPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={buildServiceCatalogJsonLd(STUDIO_SERVICES)} />
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-8 sm:py-10 lg:py-12">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="accent">Custom Development Studio</Badge>
          </Reveal>
          <TextReveal triggerOnScroll={false} delay={0.06}>
            <h1 className="studio-page-title mt-4 max-w-3xl font-semibold text-[var(--foreground)]">
              Websites engineered from{" "}
              <span className="font-semibold metallic-accent-text">
                first principles.
              </span>
            </h1>
          </TextReveal>
          <Reveal yOffset={16} delay={0.12}>
            <p className="studio-lead-text mt-3 max-w-2xl text-[var(--muted)]">
              Alongside our ready-made editions, TechPartners partners directly
              with brands and founders to design, engineer, and maintain bespoke digital
              products.
            </p>
          </Reveal>

          <Reveal
            yOffset={16}
            delay={0.18}
            className="mt-6 flex flex-col gap-3 min-[440px]:flex-row min-[440px]:flex-wrap"
          >
            <StudioButton
              href="/contact"
              variant="accent"
              size="md"
              className="w-full min-[440px]:w-auto"
            >
              <span>Start a Custom Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </StudioButton>
            <StudioButton
              href="/websites"
              variant="outline"
              size="md"
              className="w-full min-[440px]:w-auto"
            >
              <span>Browse Ready-Made Sites</span>
            </StudioButton>
          </Reveal>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Service Categories */}
      <section className="studio-container studio-section-y">
        <GsapStaggerGrid className="grid gap-4 sm:gap-5 sm:grid-cols-2 xl:grid-cols-3" stagger={0.055}>
          {STUDIO_SERVICES.map((service, idx) => (
            <GsapInteractiveCard
              key={service.id}
              as="article"
              id={service.slug}
              tiltStrength={2.5}
              liftY={-4}
              className="group flex h-full scroll-mt-24 flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:rounded-[1.5rem] sm:p-5.5"
            >
              <div className="relative z-20">
                <div className="flex items-center justify-between gap-2">
                  <span
                    data-gsap-icon
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  >
                    <CategoryIcon name={service.iconName} className="h-4 w-4" />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <Link href={`/services/${service.slug}`} className="block">
                  <h2 className="mt-4 text-base font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] sm:text-lg">
                    {service.title}
                  </h2>
                </Link>
                <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--accent-strong)]">
                  {service.subtitle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
                  {service.description}
                </p>

                <ul className="mt-3.5 space-y-1.5 border-t border-[var(--border)] pt-3.5">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs leading-snug text-[var(--foreground-secondary)]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-20 mt-4 border-t border-[var(--border)] pt-3.5">
                <p className="text-[11px] leading-relaxed text-[var(--muted)]">
                  <strong className="text-[var(--foreground)]">Ideal for:</strong>{" "}
                  {service.idealFor}
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <StudioButton
                    href={`/contact?projectType=${encodeURIComponent(service.title)}`}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    <span>Discuss {service.title}</span>
                    <span data-gsap-arrow className="inline-flex">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </StudioButton>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center justify-center gap-1 py-1 text-[11px] font-medium text-[var(--accent-strong)] hover:underline"
                  >
                    <span>Explore {service.title} Scope &amp; FAQs</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </GsapInteractiveCard>
          ))}
        </GsapStaggerGrid>
      </section>

      <LivePricingSection />

      {/* Studio Process */}
      <section className="border-t border-[var(--border)] bg-[var(--surface)]/45">
        <div className="studio-container studio-section-y">
          <div className="max-w-2xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="outline">Delivery Process</Badge>
            </Reveal>
            <TextReveal delay={0.05}>
              <h2 className="studio-section-title mt-4 font-semibold text-[var(--foreground)]">
                From initial conversation to{" "}
                <span className="font-semibold metallic-accent-text">
                  production launch.
                </span>
              </h2>
            </TextReveal>
          </div>

          <GsapStaggerGrid
            className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5"
            stagger={0.07}
          >
            {PROCESS_STEPS.map((item) => (
              <GsapInteractiveCard
                key={item.step}
                tiltStrength={2.5}
                liftY={-4}
                className="group h-full rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)] sm:rounded-[1.5rem]"
              >
                <div className="relative z-20">
                  <span
                    data-gsap-icon
                    className="inline-block font-mono text-xs font-semibold text-[var(--accent-strong)]"
                  >
                    {item.step}
                  </span>
                  <h3 className="mt-2.5 text-base font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
                    {item.description}
                  </p>
                </div>
              </GsapInteractiveCard>
            ))}
          </GsapStaggerGrid>
        </div>
      </section>

      <FaqSection
        heading="Common Questions on Services & Pricing"
        description="Transparent clarity on custom pricing, ready-made editions, maintenance plans, and technology recommendations."
        faqs={SERVICES_FAQS}
        className="studio-container studio-section-y"
      />

      <StudioCTA />
    </>
  );
}
