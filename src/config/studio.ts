import type { StudioConfig } from "@/types/studio";

export type { StudioConfig };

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
const rawGoogleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || "";
const rawBingVerification =
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || "";
const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";
const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "";
const rawLegalEntity =
  process.env.NEXT_PUBLIC_LEGAL_ENTITY?.trim() || "TechPartners";
const rawLegalJurisdiction =
  process.env.NEXT_PUBLIC_LEGAL_JURISDICTION?.trim() || "India";

/**
 * Central studio configuration.
 * Replace placeholder defaults via `.env.local` / Vercel environment variables
 * or update the fallback constants below when customizing your deployment.
 */
export const studioConfig: StudioConfig = {
  name: "TechPartners",
  shortName: "TP",
  tagline: "Website Design, Custom Development & Digital Showroom",
  description:
    "Website design and custom web development studio in India offering ready-made websites from ₹4,999 and bespoke full-stack development from ₹4,000 across Next.js, React, Node.js, Python, and e-commerce.",
  siteUrl: rawSiteUrl,
  contact: {
    email: rawEmail,
    whatsappNumber: rawWhatsapp,
    hasConfiguredEmail:
      !rawEmail.endsWith(".example") && !rawEmail.includes("yourdomain.com"),
    hasConfiguredWhatsapp: rawWhatsapp.length >= 7,
    responseWindow: "Within 24 hours",
    availabilityNote:
      "Accepting direct ready-made licenses and custom studio commissions across India",
    endpoint: rawEndpoint,
  },
  legal: {
    ownerEntity: rawLegalEntity,
    jurisdiction: rawLegalJurisdiction,
    lastUpdated: "December 2026",
  },
  seo: {
    country: "India",
    countryCode: "IN",
    primaryMarketLabel: "India",
    serviceCities: [
      "Chennai",
      "Bangalore",
      "Hyderabad",
      "Mumbai",
      "Coimbatore",
      "Madurai",
      "Delhi",
      "Pune",
      "Kochi",
    ],
    googleSiteVerification: rawGoogleVerification,
    bingSiteVerification: rawBingVerification,
    gaMeasurementId: /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : "",
    gtmId: /^GTM-[A-Z0-9]+$/i.test(rawGtmId) ? rawGtmId : "",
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
