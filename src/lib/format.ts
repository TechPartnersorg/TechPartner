import type { PricingTier } from "@/types/studio";

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString("en-IN")}`;
}

export function getPricingTierForPrice(price: number | null): PricingTier {
  if (price === null) return "custom";
  if (price < 15000) return "under-15k";
  if (price <= 25000) return "15k-25k";
  return "above-25k";
}

/**
 * Normalizes search text across diacritics (e.g. Élan -> elan),
 * hyphens/punctuation (e.g. e-commerce -> ecommerce, next.js -> nextjs),
 * and extra whitespace so multi-word queries match consistently.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[._/\\-]+/g, " ")
    .replace(/[^a-z0-9\s+₹]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeSearchQuery(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return Array.from(new Set(normalized.split(" ").filter(Boolean)));
}
