import type { Metadata } from "next";
import Link from "next/link";
import { buildCoreMetadata } from "@/config/seo";
import { studioConfig } from "@/config/studio";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = buildCoreMetadata("privacy");

const BREADCRUMBS = [
  { label: "Home", href: "/" },
  { label: "Privacy Policy", href: "/privacy" },
];

export default function PrivacyPage() {
  return (
    <article className="studio-container py-8 sm:py-10 lg:py-12">
      <JsonLd data={buildBreadcrumbJsonLd(BREADCRUMBS)} />
      <div className="mx-auto max-w-4xl">
        <Breadcrumbs items={BREADCRUMBS} className="mb-4" />
        <Badge variant="outline">Legal &amp; Data Protection (India IT Act &amp; DPDP Act)</Badge>
        <h1 className="studio-page-title mt-3 font-semibold text-[var(--foreground)]">
          Privacy Policy
        </h1>
        <p className="mt-2 font-mono text-xs text-[var(--muted)]">
          Last updated: {studioConfig.legal.lastUpdated} · Data Fiduciary:{" "}
          {studioConfig.legal.ownerEntity} · Jurisdiction: {studioConfig.legal.jurisdiction}
        </p>

        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <a
            href="#overview"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            1. Overview
          </a>
          <a
            href="#data-collected"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            2. Data Collected
          </a>
          <a
            href="#cookies"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            3. Cookies &amp; Storage
          </a>
          <a
            href="#rights"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            4. DPDP Rights
          </a>
          <a
            href="#grievance"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            5. Grievance Redressal
          </a>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-[15px]">
          <section
            id="overview"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              1. Data Fiduciary Identity &amp; Scope
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              This Privacy Policy explains how{" "}
              <strong className="text-[var(--foreground)]">
                {studioConfig.legal.ownerEntity}
              </strong>{" "}
              (&ldquo;{studioConfig.name}&rdquo;, operating in{" "}
              {studioConfig.legal.jurisdiction}) collects, uses, and safeguards
              personal data on{" "}
              <span className="font-mono text-xs text-[var(--foreground)]">
                {studioConfig.siteUrl}
              </span>{" "}
              in alignment with India&apos;s Information Technology Act, 2000 (SPDI
              Rules) and the Digital Personal Data Protection (DPDP) Act, 2023. You may
              browse all ready-made showroom pages, guides, and pricing tools without
              creating an account.
            </p>
          </section>

          <section
            id="data-collected"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              2. Personal Data Collected &amp; Specific Purpose
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              We follow data minimization and collect only the details you voluntarily
              submit:
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[var(--muted)]">
              <li>
                <strong className="text-[var(--foreground)]">Project Inquiry Brief:</strong>{" "}
                Name, email address, optional phone/WhatsApp number, project type,
                estimated budget, optional technology preferences, and requirements summary
                sent through our contact form (<code>/api/inquiries</code>). Used strictly
                to prepare your estimate and respond to your inquiry.
              </li>
              <li>
                <strong className="text-[var(--foreground)]">
                  Quotation Configurator Requests:
                </strong>{" "}
                Selected pages, features, maintenance plan, and optional name/email
                submitted via <code>/api/quotes</code> to generate a quotation reference
                ID (for example, <code>TP-Q-...</code>).
              </li>
              <li>
                <strong className="text-[var(--foreground)]">
                  Security &amp; Abuse Protection:
                </strong>{" "}
                API endpoints apply transient request rate limiting to protect forms from
                automated abuse.
              </li>
            </ul>
          </section>

          <section
            id="cookies"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              3. Cookies, Local Storage &amp; Optional Analytics
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[var(--muted)]">
              <li>
                <strong className="text-[var(--foreground)]">
                  Essential Visual Preference:
                </strong>{" "}
                We store your Dark/Light theme choice locally in your browser via{" "}
                <code>localStorage</code> under key <code>wds-theme</code> so the site
                remembers your display preference across visits.
              </li>
              <li>
                <strong className="text-[var(--foreground)]">
                  Optional Web Analytics:
                </strong>{" "}
                Third-party analytics (Google Analytics 4 / Google Tag Manager) remain
                disabled unless explicitly enabled via deployment environment variables.
                When enabled, aggregated traffic telemetry is governed by Google&apos;s
                privacy notices and may be blocked anytime via browser settings or extensions.
              </li>
            </ul>
          </section>

          <section
            id="rights"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              4. Consent, Data Retention &amp; Your DPDP Act Rights
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              Submitting an inquiry brief constitutes specific, voluntary consent to
              contact you regarding that request. We do not sell, rent, or trade your
              personal information to third-party data brokers. Inquiry records are
              retained only as long as reasonably required to evaluate commissions,
              maintain client project history, or comply with statutory obligations.
            </p>
            <p className="mt-2 text-[var(--muted)]">
              As a Data Principal, you have the right to request: (a) a summary of your
              personal data held from inquiries, (b) correction or updating of inaccurate
              details, (c) erasure of inquiry data no longer required by law, and (d)
              withdrawal of consent for follow-up communication.
            </p>
          </section>

          <section
            id="external"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              5. Third-Party Services &amp; External Links
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              Clicking external channels such as WhatsApp, your email client, GitHub/Vercel
              previews, or external client sites leaves this application and transitions
              to services governed by their independent privacy terms. If we forward an
              inquiry internally through a configured studio notification webhook or cloud
              host, data is transmitted over encrypted HTTPS connections.
            </p>
          </section>

          <section
            id="grievance"
            className="scroll-mt-24 rounded-2xl border border-[var(--border-accent)]/40 bg-[var(--surface)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              6. Grievance Redressal &amp; Privacy Contact
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              For privacy questions, consent withdrawal, data correction, or erasure
              requests under the IT Act / DPDP Act, please contact our Grievance Contact:
            </p>
            <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[var(--muted)]">Entity / Studio</dt>
                <dd className="font-semibold text-[var(--foreground)]">
                  {studioConfig.legal.ownerEntity} ({studioConfig.legal.jurisdiction})
                </dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">Grievance Email</dt>
                <dd>
                  <a
                    href={`mailto:${studioConfig.contact.email}?subject=${encodeURIComponent("Privacy / Data Request — TechPartners")}`}
                    className="break-all font-semibold text-[var(--accent-strong)] underline"
                  >
                    {studioConfig.contact.email}
                  </a>
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-[var(--muted)]">
              You can also reach us via the{" "}
              <Link href="/contact" className="text-[var(--accent-strong)] underline">
                Contact page
              </Link>{" "}
              or review our{" "}
              <Link href="/terms" className="text-[var(--accent-strong)] underline">
                Terms &amp; Conditions
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
