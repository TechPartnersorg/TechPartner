import { NextResponse } from "next/server";
import {
  PricingValidationError,
  type PageComplexity,
  type PriceQuoteRequest,
  type ProjectMode,
} from "@wds/shared";
import {
  createAuthoritativeQuotation,
  ensureDatabaseReady,
  QuoteValidationError,
} from "@wds/shared/server";
import { enforcePublicRateLimit, getAuthenticatedCustomer } from "@/lib/http";

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("quotes-create", 20, 60);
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

  const customer = await getAuthenticatedCustomer();
  const db = await ensureDatabaseReady();

  try {
    const quotation = await createAuthoritativeQuotation(db, {
      customerUserId: customer?.id ?? null,
      customerName: typeof body.customerName === "string" ? body.customerName : "",
      customerEmail:
        typeof body.customerEmail === "string" ? body.customerEmail : "",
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
        ? body.selectedFeatureSlugs.filter(
            (x): x is string => typeof x === "string"
          )
        : [],
      maintenancePlanId:
        typeof body.maintenancePlanId === "string"
          ? body.maintenancePlanId
          : null,
      discountCode:
        typeof body.discountCode === "string" ? body.discountCode : null,
      technologyPreferences: Array.isArray(body.technologyPreferences)
        ? body.technologyPreferences.filter(
            (x): x is string => typeof x === "string"
          )
        : [],
      requirementsSummary:
        typeof body.requirementsSummary === "string"
          ? body.requirementsSummary
          : "",
      status: "submitted",
    });

    return NextResponse.json({ quotation }, { status: 201 });
  } catch (err) {
    if (
      err instanceof PricingValidationError ||
      err instanceof QuoteValidationError
    ) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Failed to save quotation." },
      { status: 500 }
    );
  }
}
