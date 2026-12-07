"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Clock,
  Copy,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import {
  buildMailtoHref,
  buildWhatsAppHref,
  studioConfig,
} from "@/config/studio";
import { WEBSITES } from "@/data/websites";
import {
  formatInquirySummary,
  submitStudioInquiry,
  type ContactSubmissionResult,
} from "@/lib/contact";
import type { ContactFormValues } from "@/types/studio";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";

const PROJECT_TYPES = [
  "Ready-Made Website Edition",
  "Custom Website Development",
  "Website Design (UI/UX)",
  "E-commerce Storefront",
  "3D / Interactive Website",
  "API Integration & Web App",
  "Ongoing Maintenance & Support",
];

const BUDGET_OPTIONS = [
  "Under $500",
  "$500 – $1,200",
  "$1,200 – $3,000",
  "$3,000+",
  "Let's discuss scope",
];

export function ContactClient() {
  const searchParams = useSearchParams();
  const initialWebsiteSlug = searchParams.get("website") || "";
  const initialPackage = searchParams.get("package") || "";
  const initialProjectType = searchParams.get("projectType") || "";

  const matchedWebsite = WEBSITES.find((w) => w.slug === initialWebsiteSlug);

  const [values, setValues] = useState<ContactFormValues>({
    name: "",
    email: "",
    projectType:
      initialProjectType ||
      (matchedWebsite ? "Ready-Made Website Edition" : PROJECT_TYPES[1]),
    budget: BUDGET_OPTIONS[1],
    websiteSlug: matchedWebsite ? matchedWebsite.name : initialWebsiteSlug,
    packageName: initialPackage,
    message: matchedWebsite
      ? `Hello, I'm interested in "${matchedWebsite.name}"${
          initialPackage ? ` (${initialPackage})` : ""
        }. Please share next steps.`
      : "",
  });

  useEffect(() => {
    if (!initialWebsiteSlug && !initialProjectType && !initialPackage) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues((prev) => ({
      ...prev,
      projectType:
        initialProjectType ||
        (matchedWebsite ? "Ready-Made Website Edition" : prev.projectType),
      websiteSlug: matchedWebsite ? matchedWebsite.name : initialWebsiteSlug,
      packageName: initialPackage || prev.packageName,
      message:
        prev.message ||
        (matchedWebsite
          ? `Hello, I'm interested in "${matchedWebsite.name}"${
              initialPackage ? ` (${initialPackage})` : ""
            }. Please share next steps.`
          : ""),
    }));
  }, [initialPackage, initialProjectType, initialWebsiteSlug, matchedWebsite]);

  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactSubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const formattedSummary = formatInquirySummary(values);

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
      setError("Please share a brief overview of your website goals (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    const submission = await submitStudioInquiry(values);
    setSubmitting(false);
    setResult(submission);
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

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left Direct Channels Column */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.75rem] sm:p-7">
          <Badge variant="accent">Direct Communication</Badge>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Reach the studio directly
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
            No account portals or ticket queues. Message directly via WhatsApp or email
            to discuss ready-made editions, customization, or custom builds.
          </p>

          <div className="mt-6 space-y-3.5">
            <a
              href={buildWhatsAppHref(
                matchedWebsite
                  ? `Hello Website Design Studio, I'm interested in "${matchedWebsite.name}".`
                  : "Hello Website Design Studio, I'd like to discuss a website project."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] p-4 transition-all hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <span className="block text-sm font-semibold">WhatsApp Direct</span>
                  <span className="block truncate text-xs opacity-80">
                    {studioConfig.contact.hasConfiguredWhatsapp
                      ? "Instant studio chat"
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
                  : "New Project Inquiry — Website Design Studio",
                body: formattedSummary,
              })}
              className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--border-accent)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background-elevated)] text-[var(--accent-strong)]">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-[var(--foreground)]">
                    Email Studio
                  </span>
                  <span className="block truncate text-xs text-[var(--muted)]">
                    {studioConfig.contact.email}
                  </span>
                </div>
              </div>
              <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-[var(--accent-strong)]">
                Mail
              </span>
            </a>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-4 text-xs text-[var(--muted)]">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-strong)]" />
            <div>
              <p className="font-semibold text-[var(--foreground)]">
                Typical reply: {studioConfig.contact.responseWindow}
              </p>
              <p className="mt-0.5">{studioConfig.contact.availabilityNote}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Structured Project Inquiry Form */}
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.75rem] sm:p-8 lg:p-9"
        >
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
              Project Inquiry Brief
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Share your goals below to prepare a structured brief for direct studio review.
            </p>
          </div>

          {matchedWebsite && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] px-4 py-3 text-xs">
              <span>
                Selected Edition:{" "}
                <strong className="text-[var(--foreground)]">{matchedWebsite.name}</strong>
                {values.packageName ? ` · ${values.packageName}` : ""}
              </span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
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
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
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
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-type"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
              >
                Project Type
              </label>
              <select
                id="contact-type"
                value={values.projectType}
                onChange={(e) => setValues({ ...values, projectType: e.target.value })}
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-base text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              >
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-budget"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
              >
                Estimated Budget
              </label>
              <select
                id="contact-budget"
                value={values.budget}
                onChange={(e) => setValues({ ...values, budget: e.target.value })}
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-base text-[var(--foreground)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
            >
              Project Details
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              value={values.message}
              onChange={(e) => setValues({ ...values, message: e.target.value })}
              placeholder="Share your business, timeline, desired pages, or which ready-made edition caught your eye..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:outline-none sm:text-sm"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-600 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {result && (
            <div
              role="status"
              className={`space-y-4 rounded-2xl border p-5 text-sm ${
                result.ok
                  ? "border-[var(--border-accent)] bg-[var(--accent-soft)]"
                  : "border-red-500/40 bg-red-500/10"
              }`}
            >
              <p className="font-medium text-[var(--foreground)]">{result.message}</p>

              {result.mode === "direct-dispatch" && (
                <div className="flex flex-col gap-2.5 min-[460px]:flex-row min-[460px]:flex-wrap">
                  <a
                    href={buildMailtoHref({
                      subject: `Project Brief: ${values.projectType} — ${values.name}`,
                      body: formattedSummary,
                    })}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Send via Email Client</span>
                  </a>

                  <a
                    href={buildWhatsAppHref(formattedSummary)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Send via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--background-elevated)] px-4 py-2 text-xs font-semibold text-[var(--foreground)]"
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
              )}
            </div>
          )}

          <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-[var(--muted)]">
              {studioConfig.contact.endpoint
                ? "Submits directly to configured studio endpoint."
                : "Prepares your brief for direct Email or WhatsApp delivery."}
            </span>

            <StudioButton
              type="submit"
              disabled={submitting}
              variant="accent"
              size="lg"
              className="w-full sm:w-auto"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Preparing..." : "Prepare & Send Inquiry"}</span>
            </StudioButton>
          </div>
        </form>
      </div>
    </div>
  );
}
