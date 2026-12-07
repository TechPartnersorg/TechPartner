import type { Metadata } from "next";
import Link from "next/link";
import { studioConfig } from "@/config/studio";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms governing ready-made website editions and custom development commissions from ${studioConfig.name}.`,
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <article className="studio-container studio-section-y">
      <div className="mx-auto max-w-4xl">
        <Badge variant="outline">Legal</Badge>
        <h1 className="studio-page-title mt-4 font-semibold text-[var(--foreground)]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 font-mono text-xs text-[var(--muted)]">
          Last updated: {studioConfig.legal.lastUpdated} · Governing Reference:{" "}
          {studioConfig.legal.jurisdiction}
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              1. Showroom Showcase &amp; Scope
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              {studioConfig.name} presents ready-made website editions and custom web
              development services. Listed starting prices and package descriptions
              represent baseline scopes; final project deliverables, timelines, and pricing
              are confirmed in writing prior to project commencement.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              2. Licensing &amp; Source Code Ownership
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              Depending on the agreed package (Basic, Professional, Premium /
              Enterprise, Ready-Made Customization, or Custom Commission), usage rights
              and repository handoff terms are explicitly stated in your project
              agreement. Redistribution or resale of unmodified studio editions as
              competing templates is prohibited unless expressly granted in writing.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              3. Client Content &amp; Third-Party Services
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              Clients are responsible for owning or licensing the final brand copy,
              trademarks, photography, domain registrations, and third-party API accounts
              integrated into their deployed website.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              4. Maintenance &amp; Future Extensions
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              Ongoing updates, dependency upgrades, and new feature development outside the
              initial scope are offered separately under custom maintenance or sprint
              agreements.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              5. Direct Inquiries
            </h2>
            <p className="mt-2.5 text-[var(--muted)]">
              Questions about licensing or project agreements can be addressed through the{" "}
              <Link href="/contact" className="text-[var(--accent-strong)] underline">
                Contact page
              </Link>{" "}
              or by emailing{" "}
              <a
                href={`mailto:${studioConfig.contact.email}`}
                className="break-all text-[var(--accent-strong)] underline"
              >
                {studioConfig.contact.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
