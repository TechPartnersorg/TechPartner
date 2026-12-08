import type { Metadata } from "next";
import Link from "next/link";
import { buildCoreMetadata } from "@/config/seo";
import { studioConfig } from "@/config/studio";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = buildCoreMetadata("terms");

const BREADCRUMBS = [
  { label: "Home", href: "/" },
  { label: "Terms & Conditions", href: "/terms" },
];

export default function TermsPage() {
  return (
    <article className="studio-container py-8 sm:py-10 lg:py-12">
      <JsonLd data={buildBreadcrumbJsonLd(BREADCRUMBS)} />
      <div className="mx-auto max-w-4xl">
        <Breadcrumbs items={BREADCRUMBS} className="mb-4" />
        <Badge variant="outline">Legal, Licensing &amp; Intellectual Property</Badge>
        <h1 className="studio-page-title mt-3 font-semibold text-[var(--foreground)]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 font-mono text-xs text-[var(--muted)]">
          Last updated: {studioConfig.legal.lastUpdated} · Owner:{" "}
          {studioConfig.legal.ownerEntity} · Governing Law:{" "}
          {studioConfig.legal.jurisdiction}
        </p>

        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <a
            href="#scope"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            1. Scope
          </a>
          <a
            href="#copyright"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            2. Copyright Notice
          </a>
          <a
            href="#licensing"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            3. IP &amp; Licensing
          </a>
          <a
            href="#refunds"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            4. Refunds &amp; Milestones
          </a>
          <a
            href="#trademarks"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            5. Trademarks
          </a>
          <a
            href="#opensource"
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
          >
            6. Open-Source
          </a>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-[15px]">
          <section
            id="scope"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              1. Showroom Overview &amp; Baseline Quotations
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              By accessing{" "}
              <span className="font-mono text-xs text-[var(--foreground)]">
                {studioConfig.siteUrl}
              </span>
              , you agree to these Terms &amp; Conditions.{" "}
              <strong className="text-[var(--foreground)]">
                {studioConfig.legal.ownerEntity}
              </strong>{" "}
              (&ldquo;{studioConfig.name}&rdquo;) showcases ready-made website editions,
              maintenance care plans, and custom web/software engineering services.
              Listed starting prices and interactive configurator estimates represent
              baseline INR scopes; final project deliverables, timelines, payment
              schedules, and pricing become binding only upon written confirmation in a
              signed Statement of Work (SOW) or quotation agreement.
            </p>
          </section>

          <section
            id="copyright"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              2. Copyright Notice &amp; Studio Intellectual Property
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              <strong className="text-[var(--foreground)]">
                © 2026 {studioConfig.legal.ownerEntity}. All rights reserved.
              </strong>{" "}
              Except for third-party open-source packages and fonts attributed below, all
              website source code, pricing engine logic, original copy, technical guides,
              custom SVG preview compositions, visual brand marks, logos, and icons
              displayed on this site are proprietary works protected under the Indian
              Copyright Act, 1957 and international treaties. Unauthorized automated
              scraping, mirroring, derivative commercial redistribution, or use of the
              TechPartners name or logo without prior written permission is prohibited.
            </p>
          </section>

          <section
            id="licensing"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              3. Ready-Made Licensing &amp; Custom Source Code Ownership
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[var(--muted)]">
              <li>
                <strong className="text-[var(--foreground)]">
                  Ready-Made Website Editions:
                </strong>{" "}
                Unless expressly agreed in writing, licensing a ready-made package grants
                a non-exclusive deployment right for your single commercial business
                entity/brand after customization. You may not resell, sublicense, or
                distribute unmodified studio editions as competing templates or themes.
              </li>
              <li>
                <strong className="text-[var(--foreground)]">
                  Custom Commissioned Builds:
                </strong>{" "}
                In accordance with Section 19 of the Indian Copyright Act, 1957, ownership
                rights and repository handoff terms for bespoke work are transferred only
                upon full settlement of agreed milestone invoices under a written project
                agreement, excluding pre-existing studio tooling libraries and third-party
                open-source dependencies.
              </li>
            </ul>
          </section>

          <section
            id="refunds"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              4. Payment Milestones, Cancellations &amp; Refund Policy
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              Commissions are billed directly via written invoice milestones agreed prior
              to project kick-off (no automated card checkout occurs on this showroom
              site). Once work begins:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[var(--muted)]">
              <li>
                Third-party expenses paid on your behalf (domain registrations, cloud
                compute, SSL, paid APIs, SMS/WhatsApp credits, or stock/font licenses) are
                non-refundable once provisioned.
              </li>
              <li>
                Approved design/engineering milestones already completed are billed pro
                rata and are non-refundable upon handover. If a project is paused or
                cancelled by written notice before an upcoming unstarted milestone, that
                unstarted milestone is not charged (or refunded within 10 business days if
                prepaid).
              </li>
            </ul>
          </section>

          <section
            id="trademarks"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              5. Client Materials &amp; Third-Party Trademark Disclaimer
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              Clients are solely responsible for ensuring ownership or valid commercial
              licenses for all logos, photography, copy, product assets, domain names,
              and third-party service accounts (payment gateways, analytics, cloud hosts)
              supplied for integration.
            </p>
            <p className="mt-2 text-[var(--muted)]">
              All third-party product names, frameworks, gateways, and platforms
              referenced descriptively on this site (including Next.js, React, Vue,
              Angular, Python, Node.js, Flutter, Razorpay, Stripe, WhatsApp, and Google
              Maps) are trademarks or registered trademarks of their respective owners.
              Mention indicates engineering integration capability only and does not imply
              endorsement or partnership.
            </p>
          </section>

          <section
            id="opensource"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              6. Open-Source Software, Icons &amp; Font Attributions
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              This showroom application and client codebases preserve required
              open-source license notices, including:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[var(--muted)]">
              <li>
                <strong className="text-[var(--foreground)]">Core Frameworks:</strong>{" "}
                Next.js (MIT, Copyright Vercel, Inc.), React &amp; React DOM (MIT,
                Copyright Meta Platforms, Inc.), Tailwind CSS (MIT, Copyright Tailwind
                Labs, Inc.), Motion (MIT, Copyright Motion B.V.), and TypeScript
                (Apache-2.0, Microsoft Corp.).
              </li>
              <li>
                <strong className="text-[var(--foreground)]">Icons &amp; Fonts:</strong>{" "}
                Lucide Icons (ISC License, Copyright Lucide Icons and Contributors), plus
                Plus Jakarta Sans and JetBrains Mono loaded via Google Fonts under the SIL
                Open Font License 1.1 (OFL-1.1).
              </li>
              <li>
                <strong className="text-[var(--foreground)]">
                  Animation &amp; Runtime Tooling:
                </strong>{" "}
                GSAP is included under the{" "}
                <a
                  href="https://gsap.com/standard-license"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-strong)] underline"
                >
                  GreenSock / Webflow Standard &ldquo;No Charge&rdquo; License
                </a>
                ; image optimization and browser compatibility metadata rely on{" "}
                <code>sharp</code> (Apache-2.0 / optional dynamic{" "}
                <code>libvips</code> under LGPL-3.0-or-later) and{" "}
                <code>caniuse-lite</code> (CC-BY-4.0). Client deliverables preserve full{" "}
                <code>THIRD-PARTY-NOTICES</code> files where applicable.
              </li>
            </ul>
          </section>

          <section
            id="liability"
            className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--background-elevated)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              7. Acceptable Use, Maintenance &amp; Limitation of Liability
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              Ongoing feature development, dependency security upgrades, and uptime
              monitoring after handover are provided only under separate active
              maintenance agreements. While we engineer with strict type safety and clean
              architecture, the public showroom and illustrative calculators are provided
              &ldquo;as is,&rdquo; and our aggregate liability for any website interaction
              shall not exceed the fees paid directly to {studioConfig.name} for the
              applicable milestone under your written agreement.
            </p>
          </section>

          <section
            id="governing-law"
            className="scroll-mt-24 rounded-2xl border border-[var(--border-accent)]/40 bg-[var(--surface)] p-5 sm:p-6"
          >
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-lg">
              8. Governing Law, Jurisdiction &amp; Direct Contact
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              These Terms &amp; Conditions are governed by and construed in accordance
              with the laws of{" "}
              <strong className="text-[var(--foreground)]">
                {studioConfig.legal.jurisdiction}
              </strong>
              , without regard to conflict-of-law principles. For questions about licensing,
              IP notices, or project agreements, contact{" "}
              <a
                href={`mailto:${studioConfig.contact.email}`}
                className="break-all font-semibold text-[var(--accent-strong)] underline"
              >
                {studioConfig.contact.email}
              </a>
              , visit our{" "}
              <Link href="/contact" className="text-[var(--accent-strong)] underline">
                Contact page
              </Link>
              , or read our{" "}
              <Link href="/privacy" className="text-[var(--accent-strong)] underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
