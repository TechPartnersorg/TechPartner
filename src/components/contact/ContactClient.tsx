"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { OPTIONAL_STACK_SUGGESTIONS } from "@/data/technologies";
import {
  buildMailtoHref,
  buildWhatsAppHref,
  studioConfig,
} from "@/config/studio";
import { trackStudioConversion } from "@/lib/analytics";
import {
  BUDGET_OPTIONS,
  formatInquirySummary,
  PROJECT_TYPES,
  resolveInquiryContext,
  submitStudioInquiry,
  type ContactSubmissionResult,
  type ResolvedInquiryContext,
} from "@/lib/contact";
import type {
  CategorySlug,
  ContactFormValues,
  PageComplexity,
  PriceBreakdown,
  PriceQuoteRequest,
  ProjectMode,
} from "@/types/studio";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { DynamicQuoteBreakdown } from "@/components/pricing/DynamicQuoteBreakdown";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

export function ContactClient() {
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  const context = useMemo(
    () =>
      resolveInquiryContext({
        website: searchParams.get("website") || undefined,
        category: searchParams.get("category") || undefined,
        packageName: searchParams.get("package") || undefined,
        projectType: searchParams.get("projectType") || undefined,
        addons: searchParams.get("addons") || undefined,
        pages: searchParams.get("pages") || undefined,
        maintenance: searchParams.get("maintenance") || undefined,
        quotationId: searchParams.get("quotationId") || undefined,
      }),
    [searchParams]
  );

  const initialTechPrefs = useMemo(() => {
    const rawTech = searchParams.get("tech") || "";
    return rawTech
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }, [searchParams]);

  const quoteConfig = useMemo<PriceQuoteRequest | null>(() => {
    const websiteSlug = searchParams.get("website") || undefined;
    const categorySlug = searchParams.get("category") || undefined;
    const modeParam = searchParams.get("mode");
    const hasPricingParams = Boolean(
      modeParam ||
        (websiteSlug && context.matchedWebsite?.price !== null) ||
        searchParams.get("addons") ||
        searchParams.get("pages") ||
        searchParams.get("complexity") ||
        searchParams.get("sections") ||
        searchParams.get("maintenance") ||
        searchParams.get("discount")
    );
    if (!hasPricingParams) return null;

    const projectMode: ProjectMode =
      modeParam === "ready_made" || websiteSlug
        ? "ready_made"
        : modeParam === "maintenance_only"
          ? "maintenance_only"
          : "custom";

    const rawPages = Number.parseInt(searchParams.get("pages") || "", 10);
    const rawSections = Number.parseInt(searchParams.get("sections") || "", 10);
    const rawComplexity = searchParams.get("complexity");
    const pageComplexity: PageComplexity | undefined =
      rawComplexity === "standard" ||
      rawComplexity === "interactive" ||
      rawComplexity === "complex_webapp"
        ? rawComplexity
        : undefined;

    return {
      projectMode,
      categorySlug: categorySlug ? (categorySlug as CategorySlug) : null,
      websiteSlug: websiteSlug || null,
      packageId: searchParams.get("packageId") || null,
      requestedPages: Number.isFinite(rawPages) ? rawPages : undefined,
      pageComplexity,
      customSectionsCount: Number.isFinite(rawSections) ? rawSections : undefined,
      selectedFeatureSlugs: (searchParams.get("addons") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      maintenancePlanId: searchParams.get("maintenance") || null,
      discountCode: searchParams.get("discount") || null,
    };
  }, [context.matchedWebsite?.price, searchParams]);

  return (
    <ContactForm
      key={searchKey}
      context={context}
      quoteConfig={quoteConfig}
      initialTechPrefs={initialTechPrefs}
    />
  );
}

function ContactForm({
  context,
  quoteConfig,
  initialTechPrefs,
}: {
  context: ResolvedInquiryContext;
  quoteConfig: PriceQuoteRequest | null;
  initialTechPrefs: string[];
}) {
  const { matchedWebsite, matchedCategory, initialValues } = context;

  const [values, setValues] = useState<ContactFormValues>(() => ({
    ...initialValues,
    technologyPreferences:
      initialTechPrefs.length > 0
        ? initialTechPrefs
        : initialValues.technologyPreferences ?? [],
  }));
  const [loadedBreakdown, setLoadedBreakdown] = useState<PriceBreakdown | null>(
    null
  );
  const loadedQuoteNumber = initialValues.quotationId || "";
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactSubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [showTechPrefs, setShowTechPrefs] = useState(initialTechPrefs.length > 0);

  useEffect(() => {
    if (!quoteConfig) return;
    let cancelled = false;

    fetch("/api/pricing/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(quoteConfig),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { breakdown?: PriceBreakdown } | null) => {
        if (cancelled || !data?.breakdown) return;
        setLoadedBreakdown(data.breakdown);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [quoteConfig]);

  const formattedSummary = formatInquirySummary(values);

  const toggleTechPref = (label: string) => {
    const current = values.technologyPreferences ?? [];
    const next = current.includes(label)
      ? current.filter((item) => item !== label)
      : [...current, label];
    setValues({ ...values, technologyPreferences: next });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setResult(null);

    if (!values.name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (values.message.trim().length < 10) {
      setError(
        "Please share a brief overview of your website goals (at least 10 characters)."
      );
      return;
    }

    setSubmitting(true);
    const submission = await submitStudioInquiry(values, {
      quoteConfig: quoteConfig ?? undefined,
    });
    setSubmitting(false);
    setResult(submission);
    if (submission.ok) {
      trackStudioConversion("generate_lead", {
        project_type: values.projectType,
      });
    }
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formattedSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback unsupported
    }
  };

  const projectTypeOptions: string[] = PROJECT_TYPES.includes(
    values.projectType as (typeof PROJECT_TYPES)[number]
  )
    ? [...PROJECT_TYPES]
    : [values.projectType, ...PROJECT_TYPES];

  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
      {/* Left Direct Channels Column */}
      <Reveal direction="left" className="flex h-full flex-col gap-4 lg:col-span-5">
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-5">
          <GsapGlowLine className="absolute left-0 right-0 top-0" />
          <div>
            <Reveal direction="scale" yOffset={10}>
              <Badge variant="accent">Direct Communication</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="mt-3 text-lg font-semibold tracking-tight text-[var(--foreground)]">
                Reach the studio directly
              </h2>
            </TextReveal>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
              Submit your inquiry directly or message via WhatsApp or email to discuss
              ready-made editions, customization, or bespoke builds.
            </p>

            <div className="mt-3.5 space-y-2.5">
              <a
                href={buildWhatsAppHref(
                  matchedWebsite
                    ? `Hello TechPartners, I'm interested in "${matchedWebsite.name}".`
                    : "Hello TechPartners, I'd like to discuss a website project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-13 items-center justify-between gap-3 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] p-3 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] hover:shadow-[0_0_24px_-6px_var(--glow-neon)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)] transition-transform duration-300 group-hover:scale-110">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold">WhatsApp Direct</span>
                    <span className="block truncate text-xs opacity-80">
                      {studioConfig.contact.hasConfiguredWhatsapp
                        ? "Instant studio chat · Opens WhatsApp"
                        : "Opens WhatsApp inquiry composer"}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wider">
                  Open
                </span>
              </a>

              <a
                href={buildMailtoHref({
                  subject: matchedWebsite
                    ? `Website Inquiry: ${matchedWebsite.name}`
                    : "New Project Inquiry — TechPartners",
                  body: formattedSummary,
                })}
                className="group flex min-h-13 items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--border-accent)] hover:shadow-[var(--shadow-card)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--background-elevated)] text-[var(--accent-strong)] transition-transform duration-300 group-hover:scale-110">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-[var(--foreground)]">
                      Email Studio
                    </span>
                    <span className="block truncate text-xs text-[var(--muted)]">
                      {studioConfig.contact.hasConfiguredEmail
                        ? studioConfig.contact.email
                        : "Opens email composer (configure NEXT_PUBLIC_CONTACT_EMAIL)"}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-[var(--accent-strong)]">
                  Mail
                </span>
              </a>
            </div>
          </div>

          <div className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/60 p-3 text-xs text-[var(--muted)]">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-strong)]" />
            <div>
              <p className="font-semibold text-[var(--foreground)]">
                Typical reply: {studioConfig.contact.responseWindow}
              </p>
              <p className="mt-0.5">{studioConfig.contact.availabilityNote}</p>
            </div>
          </div>
        </div>

        {loadedBreakdown && (
          <DynamicQuoteBreakdown breakdown={loadedBreakdown} compact />
        )}
      </Reveal>

      {/* Right Structured Project Inquiry Form */}
      <Reveal direction="right" delay={0.08} className="h-full lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative flex h-full flex-col justify-between space-y-3.5 overflow-hidden rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-5"
        >
          <GsapGlowLine className="absolute left-0 right-0 top-0" />
          <div className="space-y-3">
            <div>
              <TextReveal delay={0.04}>
                <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                  Project Inquiry Brief
                </h2>
              </TextReveal>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Share your business goals first — technology recommendations adapt to your
                requirements.
              </p>
            </div>

            {(matchedWebsite || matchedCategory || loadedQuoteNumber) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs">
                <span>
                  {loadedQuoteNumber ? `Quote ${loadedQuoteNumber} · ` : ""}
                  {matchedWebsite
                    ? "Selected Edition: "
                    : matchedCategory
                      ? "Selected Category: "
                      : ""}
                  <strong className="text-[var(--foreground)]">
                    {matchedWebsite ? matchedWebsite.name : matchedCategory?.name}
                  </strong>
                  {values.packageName ? ` · ${values.packageName}` : ""}
                  {values.estimatedTotal ? ` · Est. ${values.estimatedTotal}` : ""}
                </span>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={values.name}
                  onChange={(e) => setValues({ ...values, name: e.target.value })}
                  placeholder="Alex Rivera"
                  className="h-9.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={values.email}
                  onChange={(e) => setValues({ ...values, email: e.target.value })}
                  placeholder="alex@company.com"
                  className="h-9.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-phone"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={values.phone || ""}
                  onChange={(e) => setValues({ ...values, phone: e.target.value })}
                  placeholder="+91 98..."
                  className="h-9.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-budget"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  Estimated Budget
                </label>
                <select
                  id="contact-budget"
                  value={values.budget}
                  onChange={(e) => setValues({ ...values, budget: e.target.value })}
                  className="h-9.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-type"
                  className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  Project Type
                </label>
                <select
                  id="contact-type"
                  value={values.projectType}
                  onChange={(e) =>
                    setValues({ ...values, projectType: e.target.value })
                  }
                  className="h-9.5 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                >
                  {projectTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                  Tech Preferences (Optional)
                </span>
                <button
                  type="button"
                  aria-expanded={showTechPrefs}
                  onClick={() => setShowTechPrefs((prev) => !prev)}
                  className="flex h-9.5 w-full items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-left text-xs text-[var(--foreground-secondary)] transition-colors hover:border-[var(--border-accent)]"
                >
                  <span className="truncate">
                    {(values.technologyPreferences ?? []).length > 0
                      ? `${values.technologyPreferences?.length} selected`
                      : "Leave unselected if unsure"}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)] transition-transform duration-200 ${
                      showTechPrefs ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>
            </div>

            {showTechPrefs && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/55 p-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {OPTIONAL_STACK_SUGGESTIONS.slice(0, 12).map((tech) => {
                    const selected = (values.technologyPreferences ?? []).includes(tech);
                    return (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => toggleTechPref(tech)}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                          selected
                            ? "border-[var(--border-accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                            : "border-[var(--border)] bg-[var(--background-elevated)] text-[var(--foreground-secondary)]"
                        }`}
                      >
                        {tech}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
              >
                Project Requirements &amp; Goals
              </label>
              <textarea
                id="contact-message"
                rows={3}
                required
                value={values.message}
                onChange={(e) => setValues({ ...values, message: e.target.value })}
                placeholder="Share your business goals, desired features, timeline, or which ready-made edition caught your eye..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {result && (
              <div
                role="status"
                className={`space-y-3 rounded-xl border p-4 text-xs ${
                  result.ok
                    ? "border-[var(--border-accent)] bg-[var(--accent-soft)]"
                    : "border-red-500/40 bg-red-500/10"
                }`}
              >
                <p className="font-medium text-[var(--foreground)]">{result.message}</p>

                <div className="flex flex-col gap-2 min-[460px]:flex-row min-[460px]:flex-wrap">
                  <a
                    href={buildMailtoHref({
                      subject: `Project Brief: ${values.projectType} — ${values.name}`,
                      body: formattedSummary,
                    })}
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary-foreground)]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Also Send via Email</span>
                  </a>

                  <a
                    href={buildWhatsAppHref(formattedSummary)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Also Send via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
                        <span>Brief Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Brief</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[11px] text-[var(--muted)]">
              Validated by TechPartners with instant Email &amp; WhatsApp copy options.
            </span>

            <StudioButton
              type="submit"
              disabled={submitting}
              variant="accent"
              size="sm"
              className="w-full shrink-0 sm:w-auto"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? "Submitting..." : "Submit Inquiry Brief"}</span>
            </StudioButton>
          </div>
        </form>
      </Reveal>
    </div>
  );
}
