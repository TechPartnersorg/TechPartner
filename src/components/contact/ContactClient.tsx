"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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

const REQUIREMENT_GOAL_CHIPS = [
  "Responsive mobile-first design",
  "Lead generation & WhatsApp inquiries",
  "Payment gateway (Razorpay / Stripe)",
  "User login & Admin dashboard",
  "E-commerce catalog & checkout",
  "Booking / Appointment scheduling",
  "SEO optimization & fast speed",
  "API / AI workflow integration",
  "Brand redesign / UI refresh",
  "Launch within 2–4 weeks",
  "Ongoing maintenance & support",
] as const;

const WIZARD_STEPS = [
  { id: 0, shortTitle: "Scope & Budget", title: "Project Type & Estimated Budget" },
  { id: 1, shortTitle: "Tech Stack", title: "Tech Preferences (Optional)" },
  { id: 2, shortTitle: "Requirements", title: "Project Requirements & Goals" },
  { id: 3, shortTitle: "Your Details", title: "Name, Number & Email" },
] as const;

const NO_TECH_PREF = OPTIONAL_STACK_SUGGESTIONS[0];
const STACK_CHIP_OPTIONS = OPTIONAL_STACK_SUGGESTIONS.slice(1, 17);

function SelectionChip({
  label,
  selected,
  onClick,
  role,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  role?: "radio";
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      role={role}
      aria-checked={role === "radio" ? selected : undefined}
      aria-pressed={role !== "radio" ? selected : undefined}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-left text-xs transition-all duration-200 ${
        selected
          ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-strong)] shadow-[0_0_18px_-6px_var(--glow-neon)]"
          : "border-[var(--border)] bg-[var(--surface)]/85 font-medium text-[var(--foreground-secondary)] hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--background-elevated)] hover:text-[var(--foreground)]"
      }`}
    >
      {selected && (
        <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-strong)]" strokeWidth={2.5} />
      )}
      <span>{label}</span>
    </motion.button>
  );
}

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
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedGoals, setSelectedGoals] = useState<string[]>(() =>
    initialValues.message ? [] : ["Responsive mobile-first design"]
  );
  const [showCustomNote, setShowCustomNote] = useState(false);
  const [loadedBreakdown, setLoadedBreakdown] = useState<PriceBreakdown | null>(null);
  const loadedQuoteNumber = initialValues.quotationId || "";
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactSubmissionResult | null>(null);
  const [submittedSnapshot, setSubmittedSnapshot] = useState<{
    summary: string;
    name: string;
    email: string;
    projectType: string;
    budget: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const successDialogOpen = Boolean(result?.ok);

  const closeSuccessDialog = useCallback(() => {
    setResult(null);
    setSubmittedSnapshot(null);
    setCurrentStep(0);
    setValues((prev) => ({
      ...initialValues,
      name: "",
      email: "",
      phone: "",
      technologyPreferences: prev.technologyPreferences,
    }));
  }, [initialValues]);

  useEffect(() => {
    if (!successDialogOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeSuccessDialog();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [closeSuccessDialog, successDialogOpen]);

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

  const effectiveMessage = useMemo(() => {
    const parts: string[] = [];
    if (selectedGoals.length > 0) {
      parts.push(`Goals & Requirements: ${selectedGoals.join(", ")}`);
    }
    if (values.message.trim()) {
      parts.push(values.message.trim());
    }
    return parts.join("\n\n");
  }, [selectedGoals, values.message]);

  const submissionValues: ContactFormValues = useMemo(
    () => ({
      ...values,
      message: effectiveMessage,
    }),
    [effectiveMessage, values]
  );

  const formattedSummary = formatInquirySummary(submissionValues);

  const toggleTechPref = (label: string) => {
    const current = values.technologyPreferences ?? [];
    if (label === NO_TECH_PREF) {
      const hasNoPref = current.includes(NO_TECH_PREF);
      setValues({
        ...values,
        technologyPreferences: hasNoPref ? [] : [NO_TECH_PREF],
      });
      return;
    }

    const filtered = current.filter((item) => item !== NO_TECH_PREF);
    const next = filtered.includes(label)
      ? filtered.filter((item) => item !== label)
      : [...filtered, label];
    setValues({ ...values, technologyPreferences: next });
  };

  const toggleGoal = (goal: string) => {
    setError("");
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((item) => item !== goal) : [...prev, goal]
    );
  };

  const goToStep = (nextStep: number) => {
    setError("");
    setCurrentStep(Math.max(0, Math.min(WIZARD_STEPS.length - 1, nextStep)));
  };

  const handleNextStep = () => {
    setError("");
    if (currentStep === 2 && effectiveMessage.trim().length < 5) {
      setError("Please select at least one requirement/goal chip to continue.");
      return;
    }
    setCurrentStep((prev) => Math.min(WIZARD_STEPS.length - 1, prev + 1));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setResult(null);

    if (currentStep < WIZARD_STEPS.length - 1) {
      handleNextStep();
      return;
    }

    if (!values.name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (effectiveMessage.trim().length < 10) {
      setError(
        "Please select at least one requirement/goal chip or add a brief project note in Step 3."
      );
      return;
    }

    setSubmitting(true);
    const submission = await submitStudioInquiry(submissionValues, {
      quoteConfig: quoteConfig ?? undefined,
    });
    setSubmitting(false);
    if (submission.ok) {
      setSubmittedSnapshot({
        summary: formattedSummary,
        name: submissionValues.name,
        email: submissionValues.email,
        projectType: submissionValues.projectType,
        budget: submissionValues.budget,
      });
      trackStudioConversion("generate_lead", {
        project_type: values.projectType,
      });
    }
    setResult(submission);
  };

  const handleCopyBrief = async (textToCopy = formattedSummary) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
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

  const progressPercentage = ((currentStep + 1) / WIZARD_STEPS.length) * 100;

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

      {/* Right Multi-Step Chip Inquiry Wizard */}
      <Reveal direction="right" delay={0.08} className="h-full lg:col-span-7">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative flex h-full flex-col justify-between overflow-hidden rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] sm:rounded-[1.5rem] sm:p-5"
        >
          <GsapGlowLine className="absolute left-0 right-0 top-0" />

          <div className="space-y-4">
            {/* Wizard Title + Top Step Progress Bar */}
            <div className="space-y-3 border-b border-[var(--border)] pb-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <TextReveal delay={0.04}>
                    <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                      Project Inquiry Brief
                    </h2>
                  </TextReveal>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    Tap chips to shape your project brief in quick steps.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-strong)]">
                    Step {currentStep + 1} / {WIZARD_STEPS.length}
                  </span>
                </div>
              </div>

              {/* Animated Progress Track */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface)]">
                <motion.div
                  className="h-full rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--glow-neon)]"
                  initial={false}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ type: "spring", stiffness: 260, damping: 28 }}
                />
              </div>

              {/* Top Interactive Step Pills */}
              <div
                role="tablist"
                aria-label="Project inquiry steps"
                className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
              >
                {WIZARD_STEPS.map((step, index) => {
                  const isActive = index === currentStep;
                  const isCompleted = index < currentStep;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => goToStep(index)}
                      className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-left transition-all duration-200 ${
                        isActive
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-xs"
                          : isCompleted
                            ? "border-[var(--border-accent)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--surface)]/50 text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--foreground-secondary)]"
                      }`}
                    >
                      <span
                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold ${
                          isActive
                            ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                            : isCompleted
                              ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                              : "bg-[var(--background-elevated)] text-[var(--muted)]"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="h-2.5 w-2.5" strokeWidth={2.75} />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="truncate text-[11px] font-medium">
                        {step.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {(matchedWebsite || matchedCategory || loadedQuoteNumber) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3.5 py-2 text-xs">
                <span>
                  {loadedQuoteNumber ? `Quote ${loadedQuoteNumber} · ` : ""}
                  {matchedWebsite
                    ? "Selected Project: "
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

            {/* Animated Step Content Stage */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4 py-0.5"
              >
                {currentStep === 0 && (
                  <div className="space-y-4">
                    <div>
                      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                        Project Type
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Project Type"
                        className="flex flex-wrap gap-2"
                      >
                        {projectTypeOptions.map((type) => (
                          <SelectionChip
                            key={type}
                            role="radio"
                            label={type}
                            selected={values.projectType === type}
                            onClick={() =>
                              setValues({ ...values, projectType: type })
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[var(--border)] pt-3.5">
                      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                        Estimated Budget
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Estimated Budget"
                        className="flex flex-wrap gap-2"
                      >
                        {BUDGET_OPTIONS.map((opt) => (
                          <SelectionChip
                            key={opt}
                            role="radio"
                            label={opt}
                            selected={values.budget === opt}
                            onClick={() => setValues({ ...values, budget: opt })}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                        Tech Preferences (Optional)
                      </span>
                      {(values.technologyPreferences ?? []).length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setValues({ ...values, technologyPreferences: [] })
                          }
                          className="text-[11px] font-medium text-[var(--accent-strong)] hover:underline"
                        >
                          Clear ({values.technologyPreferences?.length})
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-[var(--muted)]">
                      Select any preferred frameworks or platforms — or choose
                      recommendation based on your goals.
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <SelectionChip
                        label={NO_TECH_PREF}
                        selected={(values.technologyPreferences ?? []).includes(
                          NO_TECH_PREF
                        )}
                        onClick={() => toggleTechPref(NO_TECH_PREF)}
                      />
                      {STACK_CHIP_OPTIONS.map((tech) => (
                        <SelectionChip
                          key={tech}
                          label={tech}
                          selected={(values.technologyPreferences ?? []).includes(
                            tech
                          )}
                          onClick={() => toggleTechPref(tech)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                        Project Requirements &amp; Goals
                      </span>
                      <span className="font-mono text-[11px] text-[var(--accent-strong)]">
                        {selectedGoals.length} selected
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {REQUIREMENT_GOAL_CHIPS.map((goal) => (
                        <SelectionChip
                          key={goal}
                          label={goal}
                          selected={selectedGoals.includes(goal)}
                          onClick={() => toggleGoal(goal)}
                        />
                      ))}
                    </div>

                    <div className="border-t border-[var(--border)] pt-2.5">
                      <button
                        type="button"
                        onClick={() => setShowCustomNote((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-strong)] hover:underline"
                      >
                        <Plus
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            showCustomNote ? "rotate-45" : ""
                          }`}
                        />
                        <span>
                          {showCustomNote || values.message
                            ? "Custom project note"
                            : "Add custom note (optional)"}
                        </span>
                      </button>

                      {(showCustomNote || values.message.trim().length > 0) && (
                        <textarea
                          id="contact-message"
                          rows={2}
                          value={values.message}
                          onChange={(e) =>
                            setValues({ ...values, message: e.target.value })
                          }
                          placeholder="Any extra scope details or launch timeline note..."
                          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-xs text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none"
                        />
                      )}
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-3.5">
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
                          onChange={(e) =>
                            setValues({ ...values, name: e.target.value })
                          }
                          placeholder="Alex Rivera"
                          className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--muted)]"
                        >
                          Phone / WhatsApp Number
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={values.phone || ""}
                          onChange={(e) =>
                            setValues({ ...values, phone: e.target.value })
                          }
                          placeholder="+91 98..."
                          className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                        />
                      </div>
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
                        onChange={(e) =>
                          setValues({ ...values, email: e.target.value })
                        }
                        placeholder="alex@company.com"
                        className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-soft)] focus:outline-none sm:text-xs"
                      />
                    </div>

                    {/* Summary Review Pills */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 p-3">
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-strong)]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Selected Brief Summary</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => goToStep(0)}
                          className="rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--foreground)] hover:border-[var(--border-accent)]"
                        >
                          {values.projectType}
                        </button>
                        <button
                          type="button"
                          onClick={() => goToStep(0)}
                          className="rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--foreground)] hover:border-[var(--border-accent)]"
                        >
                          {values.budget}
                        </button>
                        <button
                          type="button"
                          onClick={() => goToStep(1)}
                          className="rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--muted)] hover:border-[var(--border-accent)] hover:text-[var(--foreground)]"
                        >
                          {(values.technologyPreferences ?? []).length > 0
                            ? `${values.technologyPreferences?.length} Tech`
                            : "Auto Tech"}
                        </button>
                        <button
                          type="button"
                          onClick={() => goToStep(2)}
                          className="rounded-full border border-[var(--border)] bg-[var(--background-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--muted)] hover:border-[var(--border-accent)] hover:text-[var(--foreground)]"
                        >
                          {selectedGoals.length > 0
                            ? `${selectedGoals.length} Goals`
                            : "Custom Brief"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {result && !result.ok && (
              <div
                role="alert"
                className="space-y-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs"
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
                    <span>Send via Email</span>
                  </a>

                  <a
                    href={buildWhatsAppHref(formattedSummary)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Send via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyBrief()}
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

          {/* Step Navigation & Final Submit Footer */}
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--border)] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {currentStep > 0 ? (
                <button
                  type="button"
                  onClick={() => goToStep(currentStep - 1)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
              ) : (
                <span className="text-[11px] text-[var(--muted)]">
                  Step 1 of {WIZARD_STEPS.length} · Tap chips to select
                </span>
              )}
            </div>

            {currentStep < WIZARD_STEPS.length - 1 ? (
              <StudioButton
                type="button"
                onClick={handleNextStep}
                variant="accent"
                size="sm"
                className="w-full shrink-0 sm:w-auto"
              >
                <span>Next: {WIZARD_STEPS[currentStep + 1].shortTitle}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </StudioButton>
            ) : (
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
            )}
          </div>
        </form>
      </Reveal>

      {/* Clean Responsive Submission Success Dialog */}
      <AnimatePresence>
        {result && result.ok && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inquiry-success-title"
            aria-describedby="inquiry-success-description"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
            onClick={closeSuccessDialog}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[var(--backdrop)] p-3 backdrop-blur-md sm:p-5"
          >
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.94, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 8 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.26,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-[1.5rem] border border-[var(--border-accent)] bg-[var(--background-elevated)]/95 p-5 shadow-[var(--shadow-elevated)] backdrop-blur-xl sm:rounded-[1.75rem] sm:p-6"
            >
              <div
                aria-hidden="true"
                className="studio-separator-glow pointer-events-none absolute left-0 right-0 top-0"
              />

              <button
                type="button"
                onClick={closeSuccessDialog}
                aria-label="Close confirmation dialog"
                className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/90 text-[var(--muted)] transition-all duration-200 hover:rotate-90 hover:border-[var(--border-accent)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-col items-center text-center">
                <motion.div
                  initial={prefersReducedMotion ? false : { scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 320,
                    damping: 22,
                    delay: prefersReducedMotion ? 0 : 0.06,
                  }}
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)] shadow-[0_0_24px_-6px_var(--glow-neon)]"
                >
                  <CheckCircle2 className="h-7 w-7" strokeWidth={2.2} />
                </motion.div>

                {result.mode === "api" && (result.quoteNumber || result.inquiryId) && (
                  <span className="mt-3.5 inline-flex items-center rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-strong)]">
                    {result.quoteNumber ?? result.inquiryId}
                  </span>
                )}

                <h3
                  id="inquiry-success-title"
                  className="mt-3 text-xl font-semibold tracking-tight text-[var(--foreground)]"
                >
                  Inquiry Brief Submitted
                </h3>

                <p
                  id="inquiry-success-description"
                  className="mt-2 text-xs leading-relaxed text-[var(--muted)] sm:text-sm"
                >
                  {result.message}
                </p>

                {submittedSnapshot && (
                  <div className="mt-4 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 p-3 text-left text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                      <span className="text-[var(--muted)]">Submitted By</span>
                      <span className="truncate font-semibold text-[var(--foreground)]">
                        {submittedSnapshot.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] py-2">
                      <span className="text-[var(--muted)]">Reply Email</span>
                      <span className="truncate font-medium text-[var(--foreground)]">
                        {submittedSnapshot.email}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2">
                      <span className="text-[var(--muted)]">Scope &amp; Budget</span>
                      <span className="truncate font-medium text-[var(--accent-strong)]">
                        {submittedSnapshot.projectType} · {submittedSnapshot.budget}
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-5 flex w-full flex-col gap-2">
                  <StudioButton
                    type="button"
                    onClick={closeSuccessDialog}
                    variant="accent"
                    size="md"
                    className="w-full"
                  >
                    <span>Done</span>
                  </StudioButton>

                  <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                    <a
                      href={buildWhatsAppHref(
                        submittedSnapshot?.summary ?? formattedSummary
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
                      <span>Chat on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopyBrief(submittedSnapshot?.summary ?? formattedSummary)
                      }
                      className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--border-accent)] hover:text-[var(--accent-strong)]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
                          <span>Brief Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Summary</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
