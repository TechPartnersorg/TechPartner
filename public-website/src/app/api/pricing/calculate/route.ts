import { NextResponse } from "next/server";
import {
  calculateAuthoritativeQuote,
  PricingValidationError,
  type PageComplexity,
  type PriceQuoteRequest,
  type ProjectMode,
} from "@wds/shared";
import { ensureDatabaseReady, getPricingCatalogContext } from "@wds/shared/server";
import { enforcePublicRateLimit } from "@/lib/http";

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("pricing-calc", 120, 60);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const projectMode = (body.projectMode as ProjectMode) || "custom";
  if (
    projectMode !== "custom" &&
    projectMode !== "ready_made" &&
    projectMode !== "maintenance_only"
  ) {
    return NextResponse.json(
      { error: "Invalid project mode." },
      { status: 400 }
    );
  }

  const quoteReq: PriceQuoteRequest = {
    projectMode,
    categorySlug:
      typeof body.categorySlug === "string"
        ? (body.categorySlug as PriceQuoteRequest["categorySlug"])
        : null,
    websiteSlug:
      typeof body.websiteSlug === "string" ? body.websiteSlug : null,
    packageId: typeof body.packageId === "string" ? body.packageId : null,
    requestedPages:
      typeof body.requestedPages === "number" ? body.requestedPages : undefined,
    pageComplexity:
      typeof body.pageComplexity === "string"
        ? (body.pageComplexity as PageComplexity)
        : undefined,
    customSectionsCount:
      typeof body.customSectionsCount === "number"
        ? body.customSectionsCount
        : undefined,
    selectedFeatureSlugs: Array.isArray(body.selectedFeatureSlugs)
      ? body.selectedFeatureSlugs.filter((x): x is string => typeof x === "string")
      : [],
    maintenancePlanId:
      typeof body.maintenancePlanId === "string"
        ? body.maintenancePlanId
        : null,
    discountCode:
      typeof body.discountCode === "string" ? body.discountCode : null,
  };

  try {
    const db = await ensureDatabaseReady();
    const ctx = await getPricingCatalogContext(db);
    const breakdown = calculateAuthoritativeQuote(quoteReq, ctx, { strict: true });
    return NextResponse.json({ breakdown });
  } catch (err) {
    if (err instanceof PricingValidationError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Unable to calculate pricing right now." },
      { status: 500 }
    );
  }
}
