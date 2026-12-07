export type StudioConfig = {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  siteUrl: string;
  contact: {
    email: string;
    whatsappNumber: string;
    hasConfiguredEmail: boolean;
    hasConfiguredWhatsapp: boolean;
    responseWindow: string;
    availabilityNote: string;
    endpoint: string;
  };
  legal: {
    ownerEntity: string;
    jurisdiction: string;
    lastUpdated: string;
  };
};

const DEFAULT_SITE_URL = "https://techpartners.vercel.app";

export function normalizeSiteUrl(
  rawUrl: string | undefined,
  fallback = DEFAULT_SITE_URL
): string {
  const candidate = rawUrl?.trim();
  if (!candidate) return fallback;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return fallback;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, "");
  } catch {
    return fallback;
  }
}

const rawEmail =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
  "techpartners.support@gmail.com";
const rawWhatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917092264160").replace(
  /\D/g,
  ""
);
const rawSiteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
const rawEndpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim() || "";

/**
 * Central studio configuration.
 * Replace placeholder defaults via `.env.local` / Vercel environment variables
 * or update the fallback constants below when customizing your deployment.
 */
export const studioConfig: StudioConfig = {
  name: "TechPartners",
  shortName: "TP",
  tagline: "Futuristic Digital Showroom & Bespoke Web Architecture",
  description:
    "A digital design studio offering ready-made websites and bespoke full-stack development — selecting the right frontend, backend, mobile, and database stack around your project requirements.",
  siteUrl: rawSiteUrl,
  contact: {
    email: rawEmail,
    whatsappNumber: rawWhatsapp,
    hasConfiguredEmail:
      !rawEmail.endsWith(".example") && !rawEmail.includes("yourdomain.com"),
    hasConfiguredWhatsapp: rawWhatsapp.length >= 7,
    responseWindow: "Within 24 hours",
    availabilityNote:
      "Accepting direct ready-made licenses and custom studio commissions",
    endpoint: rawEndpoint,
  },
  legal: {
    // TODO: Replace with your registered studio or sole proprietor legal name and jurisdiction
    ownerEntity: "TechPartners (Owner Entity Placeholder)",
    jurisdiction: "Your Applicable Jurisdiction",
    lastUpdated: "December 2026",
  },
};

export function buildMailtoHref(options?: {
  subject?: string;
  body?: string;
}): string {
  const queryParts: string[] = [];
  if (options?.subject) {
    queryParts.push(`subject=${encodeURIComponent(options.subject)}`);
  }
  if (options?.body) {
    queryParts.push(`body=${encodeURIComponent(options.body)}`);
  }
  const query = queryParts.join("&");
  return `mailto:${studioConfig.contact.email}${query ? `?${query}` : ""}`;
}

export function formatWhatsAppDisplay(
  digits = studioConfig.contact.whatsappNumber
): string {
  const clean = digits.replace(/\D/g, "");
  const local =
    clean.length === 12 && clean.startsWith("91") ? clean.slice(2) : clean;
  if (local.length === 10) {
    const grouped = `${local.slice(0, 4)} ${local.slice(4, 6)} ${local.slice(6)}`;
    return clean.startsWith("91") && clean.length === 12
      ? `+91 ${grouped}`
      : grouped;
  }
  return clean;
}

export function buildWhatsAppHref(message?: string): string {
  const encodedText = message ? encodeURIComponent(message) : "";
  if (studioConfig.contact.whatsappNumber) {
    return `https://wa.me/${studioConfig.contact.whatsappNumber}${encodedText ? `?text=${encodedText}` : ""}`;
  }
  return `https://api.whatsapp.com/send${encodedText ? `?text=${encodedText}` : ""}`;
}
