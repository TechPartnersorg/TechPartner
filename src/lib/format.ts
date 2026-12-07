import type { PricingTier } from "@/types/studio";

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function getPricingTierForPrice(price: number | null): PricingTier {
  if (price === null) return "custom";
  if (price < 15000) return "under-15k";
  if (price <= 25000) return "15k-25k";
  return "above-25k";
}
