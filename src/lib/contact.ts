import { studioConfig } from "@/config/studio";
import { getCategoryBySlug } from "@/data/categories";
import {
  ADDITIONAL_SERVICES,
  MAINTENANCE_PLANS,
  STUDIO_SERVICES,
} from "@/data/services";
import { WEBSITES } from "@/data/websites";
import { formatINR } from "@/lib/format";
import type {
  ContactFormValues,
  Website,
  WebsiteCategory,
} from "@/types/studio";

export type ContactSubmissionResult =
  | { mode: "api"; ok: true; message: string }
  | { mode: "api"; ok: false; message: string }
  | { mode: "direct-dispatch"; ok: true; message: string };

export const PROJECT_TYPES = [
  "Ready-Made Website Edition",
  "Custom Website Development",
  "Website Design (UI/UX)",
  "E-commerce Storefront",
  "3D / Interactive Website",
  "API Integration & Web App",
  "Ongoing Maintenance & Support",
] as const;

export const BUDGET_OPTIONS = [
  "₹4,999 – ₹15,000",
  "₹15,000 – ₹45,000",
  "₹45,000 – ₹1,00,000",
  "₹1,00,000+",
  "Let's discuss scope",
] as const;

const REQUEST_TIMEOUT_MS = 10_000;

const ALLOWED_PROJECT_TYPES = new Set<string>([
  ...PROJECT_TYPES,
  ...STUDIO_SERVICES.map((service) => service.title),
]);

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
    (pkg) => pkg.name === requestedPackage
  );
  const matchedCategoryPackage = matchedCategory?.packages.find(
    (pkg) => pkg.name === requestedPackage
  );
  const matchedMaintenancePlan =
    validProjectType === "Ongoing Maintenance & Support"
      ? MAINTENANCE_PLANS.find((plan) => plan.name === requestedPackage)
      : undefined;

  const verifiedPackageName =
    matchedSitePackage?.name ??
    matchedCategoryPackage?.name ??
    matchedMaintenancePlan?.name ??
    "";

  const rawAddonTokens = (input.addons || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const seenAddonIds = new Set<string>();
  const rawPages = Number.parseInt(input.pages || "5", 10);
  const contentPages = Number.isNaN(rawPages)
    ? 5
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

  const projectType =
    validProjectType ||
    (matchedWebsite
      ? "Ready-Made Website Edition"
      : matchedCategory
        ? "Custom Website Development"
        : PROJECT_TYPES[1]);

  let message = "";
  if (matchedWebsite) {
    message = `Hello, I'm interested in "${matchedWebsite.name}"${
      verifiedPackageName ? ` (${verifiedPackageName})` : ""
    }. Please share next steps.`;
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
    message = `Hello, I'd like to discuss the ${matchedMaintenancePlan.name} monthly maintenance plan (${matchedMaintenancePlan.priceLabel}/month).`;
  }

  return {
    matchedWebsite,
    matchedCategory,
    initialValues: {
      name: "",
      email: "",
      projectType,
      budget: pickBudgetRange(computedEstimate),
      categorySlug: matchedCategory?.name || "",
      websiteSlug: matchedWebsite?.name || "",
      packageName: verifiedPackageName,
      estimatedTotal:
        computedEstimate !== null && matchedCategory && !matchedWebsite
          ? formatINR(computedEstimate)
          : undefined,
      message,
    },
  };
}

export function formatInquirySummary(values: ContactFormValues): string {
  const lines = [
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Project Type: ${values.projectType}`,
    `Budget Range: ${values.budget}`,
  ];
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
  lines.push("", "Project Brief:", values.message);
  return lines.join("\n");
}

/**
 * Clean contact submission adapter.
 * - If NEXT_PUBLIC_CONTACT_ENDPOINT is configured, dispatches a JSON POST request with timeout.
 * - Otherwise returns a transparent 'direct-dispatch' state so the UI presents
 *   truthful Email / WhatsApp / Copy Brief handoff without faking a backend response.
 */
export async function submitStudioInquiry(
  values: ContactFormValues
): Promise<ContactSubmissionResult> {
  const endpoint = studioConfig.contact.endpoint;

  if (!endpoint) {
    return {
      mode: "direct-dispatch",
      ok: true,
      message:
        "Your structured inquiry brief is prepared. Choose Email or WhatsApp below to send it directly to the studio.",
    };
  }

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
        submittedAt: new Date().toISOString(),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        mode: "api",
        ok: false,
        message:
          "The inquiry endpoint returned an error. Please use WhatsApp or Email directly.",
      };
    }

    return {
      mode: "api",
      ok: true,
      message:
        "Your inquiry has been delivered. Expect a personal reply within 24 hours.",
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
