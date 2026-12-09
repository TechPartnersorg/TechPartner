import {
  ADDITIONAL_SERVICES,
  DEVELOPMENT_MODELS,
  MAINTENANCE_PLANS,
  STUDIO_SERVICES,
} from "@/data/catalog";
import { WEBSITE_CATEGORIES, getCategoryBySlug } from "@/data/categories";
import { WEBSITES } from "@/data/websites";
import { studioConfig } from "@/config/studio";
import { formatINR } from "@/lib/format";
import type {
  ContactFormValues,
  Website,
  WebsiteCategory,
} from "@/types/studio";

export type ContactSubmissionResult =
  | { mode: "api"; ok: true; message: string; inquiryId?: string; quoteNumber?: string }
  | { mode: "api"; ok: false; message: string }
  | { mode: "direct-dispatch"; ok: true; message: string };

export const PROJECT_TYPES = [
  "Ready-Made Website Edition",
  "Custom Website Development",
  "Website Design (UI/UX)",
  "E-commerce Storefront",
  "Web & Mobile Applications",
  "API & Cloud Integration",
  "Ongoing Maintenance & Support",
] as const;

export const BUDGET_OPTIONS = [
  "₹4,000 – ₹15,000",
  "₹15,000 – ₹45,000",
  "₹45,000 – ₹1,00,000",
  "₹1,00,000+",
  "Let's discuss scope",
] as const;

const REQUEST_TIMEOUT_MS = 10_000;

const ALLOWED_PROJECT_TYPES = new Set<string>([
  ...PROJECT_TYPES,
  ...STUDIO_SERVICES.map((service) => service.title),
  ...DEVELOPMENT_MODELS.map((model) => model.name),
]);

const LEGACY_ADDON_ALIASES: Record<string, string> = {
  "ai-chatbot": "ai-integration",
  "ai-api-integration": "ai-integration",
  "whatsapp-api": "whatsapp-integration",
  "custom-ui-ux-design": "cms",
};

function isValidEndpoint(endpoint: string): boolean {
  if (endpoint.startsWith("/")) return true;
  try {
    const parsed = new URL(endpoint);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function pickBudgetRange(amount?: number | null): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return BUDGET_OPTIONS[1];
  }
  if (amount <= 15000) return BUDGET_OPTIONS[0];
  if (amount <= 45000) return BUDGET_OPTIONS[1];
  if (amount <= 100000) return BUDGET_OPTIONS[2];
  return BUDGET_OPTIONS[3];
}

export type InquiryQueryInput = {
  website?: string;
  category?: string;
  packageName?: string;
  projectType?: string;
  addons?: string;
  pages?: string;
  maintenance?: string;
  quotationId?: string;
};

export type ResolvedInquiryContext = {
  matchedWebsite?: Website;
  matchedCategory?: WebsiteCategory;
  initialValues: ContactFormValues;
};

export function resolveInquiryContext(
  input: InquiryQueryInput
): ResolvedInquiryContext {
  const websiteSlug = input.website?.trim();
  const categorySlug = input.category?.trim();

  const matchedWebsite = websiteSlug
    ? WEBSITES.find((site) => site.slug === websiteSlug)
    : undefined;
  const matchedCategory = categorySlug
    ? getCategoryBySlug(categorySlug)
    : undefined;

  const rawProjectType = input.projectType?.trim() || "";
  const validProjectType = ALLOWED_PROJECT_TYPES.has(rawProjectType)
    ? rawProjectType
    : "";

  const requestedPackage = input.packageName?.trim() || "";
  const matchedSitePackage = matchedWebsite?.packages.find(
    (pkg) => pkg.name === requestedPackage || pkg.id === requestedPackage
  );
  const matchedCategoryPackage = matchedCategory?.packages.find(
    (pkg) => pkg.name === requestedPackage || pkg.id === requestedPackage
  );
  const matchedMaintenancePlan =
    validProjectType === "Ongoing Maintenance & Support" || input.maintenance
      ? MAINTENANCE_PLANS.find(
          (plan) =>
            plan.name === requestedPackage ||
            plan.id === input.maintenance
        )
      : undefined;

  const verifiedPackageName =
    matchedSitePackage?.name ??
    matchedCategoryPackage?.name ??
    matchedMaintenancePlan?.name ??
    "";

  const rawAddonTokens = (input.addons || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => LEGACY_ADDON_ALIASES[item] ?? item);

  const seenAddonIds = new Set<string>();
  const rawPages = Number.parseInt(input.pages || "4", 10);
  const contentPages = Number.isNaN(rawPages)
    ? 4
    : Math.min(50, Math.max(1, rawPages));

  const verifiedAddons = rawAddonTokens
    .map((token) => ADDITIONAL_SERVICES.find((addon) => addon.id === token))
    .filter((addon): addon is NonNullable<typeof addon> => {
      if (!addon || seenAddonIds.has(addon.id)) return false;
      seenAddonIds.add(addon.id);
      return true;
    })
    .map((addon) => {
      const price =
        addon.id === "content-writing"
          ? addon.startingPrice * contentPages
          : addon.startingPrice;
      const label =
        addon.id === "content-writing"
          ? `${addon.name} (${contentPages} ${contentPages === 1 ? "page" : "pages"})`
          : addon.name;
      return { label, price };
    });

  const addonsTotal = verifiedAddons.reduce((sum, item) => sum + item.price, 0);

  const basePrice =
    matchedSitePackage?.price ??
    matchedWebsite?.price ??
    matchedCategoryPackage?.price ??
    matchedCategory?.pricing.basic ??
    matchedMaintenancePlan?.monthlyPrice ??
    null;

  const computedEstimate =
    basePrice !== null ? basePrice + addonsTotal : null;

  const isCustomAppShowcase = Boolean(
    matchedWebsite && matchedWebsite.price === null && basePrice === null
  );

  const projectType =
    validProjectType ||
    (matchedWebsite
      ? matchedWebsite.notForSale
        ? matchedWebsite.category === "ecommerce"
          ? "E-commerce Storefront"
          : "Custom Website Development"
        : matchedWebsite.applicationModules?.length
          ? "Web & Mobile Applications"
          : "Ready-Made Website Edition"
      : matchedCategory
        ? "Custom Website Development"
        : PROJECT_TYPES[1]);

  let message = "";
  if (matchedWebsite) {
    if (matchedWebsite.notForSale) {
      if (matchedWebsite.saleStatus === "sold") {
        message = `Hello, I viewed the delivered "${matchedWebsite.name}" client case study and would like to commission a similar custom ${matchedWebsite.category === "portfolio" ? "portfolio " : ""}website. Please share next steps.`;
      } else {
        message = `Hello, I reviewed the "${matchedWebsite.name}" live progress showcase and would like to discuss building a similar custom ${matchedWebsite.category === "ecommerce" ? "e-commerce" : "web"} platform for my brand. Please share next steps.`;
      }
    } else {
      message = `Hello, I'm interested in "${matchedWebsite.name}"${
        verifiedPackageName ? ` (${verifiedPackageName})` : ""
      }${
        verifiedAddons.length > 0
          ? ` with add-ons (${verifiedAddons.map((a) => a.label).join(", ")})`
          : ""
      }. Please share next steps.`;
    }
  } else if (matchedCategory) {
    const addonNote =
      verifiedAddons.length > 0
        ? ` with add-ons (${verifiedAddons.map((a) => a.label).join(", ")})`
        : "";
    const estimateNote =
      computedEstimate !== null
        ? ` — Estimated total: ${formatINR(computedEstimate)}`
        : "";
    message = `Hello, I'm interested in the ${matchedCategory.name} category${
      verifiedPackageName ? ` (${verifiedPackageName} package)` : ""
    }${addonNote}${estimateNote}. Please share next steps.`;
  } else if (matchedMaintenancePlan) {
    message = `Hello, I'd like to discuss the ${matchedMaintenancePlan.name} maintenance plan (${matchedMaintenancePlan.priceLabel}/month).`;
  }

  return {
    matchedWebsite,
    matchedCategory,
    initialValues: {
      name: "",
      email: "",
      phone: "",
      projectType,
      budget: isCustomAppShowcase
        ? BUDGET_OPTIONS[4]
        : pickBudgetRange(computedEstimate),
      categorySlug: matchedCategory?.name || "",
      websiteSlug: matchedWebsite?.name || "",
      packageName: verifiedPackageName,
      estimatedTotal:
        computedEstimate !== null && (matchedCategory || matchedWebsite)
          ? formatINR(computedEstimate)
          : undefined,
      technologyPreferences: [],
      quotationId: input.quotationId?.trim() || undefined,
      message,
    },
  };
}

export function formatInquirySummary(values: ContactFormValues): string {
  const lines = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
  ];
  if (values.phone) {
    lines.push(`Phone / WhatsApp: ${values.phone}`);
  }
  lines.push(
    `Project Type: ${values.projectType}`,
    `Budget Range: ${values.budget}`
  );
  if (values.categorySlug) {
    lines.push(`Selected Category: ${values.categorySlug}`);
  }
  if (values.websiteSlug) {
    lines.push(`Selected Website: ${values.websiteSlug}`);
  }
  if (values.packageName) {
    lines.push(`Selected Package: ${values.packageName}`);
  }
  if (values.estimatedTotal) {
    lines.push(`Estimated Development Scope: ${values.estimatedTotal}`);
  }
  if (values.technologyPreferences && values.technologyPreferences.length > 0) {
    lines.push(
      `Technology Preferences: ${values.technologyPreferences.join(", ")}`
    );
  }
  if (values.quotationId) {
    lines.push(`Reference Quotation ID: ${values.quotationId}`);
  }
  lines.push("", "Project Brief:", values.message);
  return lines.join("\n");
}

export async function submitStudioInquiry(
  values: ContactFormValues,
  extra?: { quoteConfig?: unknown }
): Promise<ContactSubmissionResult> {
  const endpoint = studioConfig.contact.endpoint || "/api/inquiries";

  if (!isValidEndpoint(endpoint)) {
    return {
      mode: "api",
      ok: false,
      message:
        "The configured inquiry endpoint URL is invalid. Please use WhatsApp or Email directly.",
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...values,
        budgetRange: values.budget,
        categoryName: values.categorySlug,
        websiteName: values.websiteSlug,
        quoteConfig: extra?.quoteConfig ?? undefined,
        sourcePath:
          typeof window !== "undefined" ? window.location.pathname : "/contact",
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as {
      error?: string;
      inquiry?: { id?: string; emailDelivered?: boolean };
      quotation?: { quoteNumber?: string };
    } | null;

    if (!response.ok) {
      return {
        mode: "api",
        ok: false,
        message:
          data?.error ||
          "The inquiry service returned an error. Please use WhatsApp or Email directly.",
      };
    }

    const deliveryNote = data?.inquiry?.emailDelivered
      ? "emailed directly to TechPartners"
      : "received and delivered to the studio";

    return {
      mode: "api",
      ok: true,
      inquiryId: data?.inquiry?.id,
      quoteNumber: data?.quotation?.quoteNumber,
      message: data?.quotation?.quoteNumber
        ? `Your inquiry and quotation (${data.quotation.quoteNumber}) have been ${deliveryNote}. Expect a reply within 24 hours.`
        : `Your inquiry brief has been ${deliveryNote}. Expect a personal reply within 24 hours.`,
    };
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === "AbortError";
    return {
      mode: "api",
      ok: false,
      message: isTimeout
        ? "The request timed out. Please use WhatsApp or Email directly."
        : "Network issue while sending inquiry. Please use WhatsApp or Email directly.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export { WEBSITE_CATEGORIES };
