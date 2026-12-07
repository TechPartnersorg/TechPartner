import { NextResponse } from "next/server";
import {
  PricingValidationError,
  type PageComplexity,
  type PriceQuoteRequest,
  type ProjectMode,
} from "@wds/shared";
import {
  createInquiry,
  ensureDatabaseReady,
  QuoteValidationError,
} from "@wds/shared/server";
import { enforcePublicRateLimit, getAuthenticatedCustomer } from "@/lib/http";

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("inquiries-submit", 12, 60);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const customer = await getAuthenticatedCustomer();
  const db = await ensureDatabaseReady();

  let quoteConfig: PriceQuoteRequest | null = null;
  if (body.quoteConfig && typeof body.quoteConfig === "object") {
    const rawQc = body.quoteConfig as Record<string, unknown>;
    const mode = rawQc.projectMode as ProjectMode;
    if (mode === "custom" || mode === "ready_made" || mode === "maintenance_only") {
      quoteConfig = {
        projectMode: mode,
        categorySlug:
          typeof rawQc.categorySlug === "string"
            ? (rawQc.categorySlug as PriceQuoteRequest["categorySlug"])
            : null,
        websiteSlug:
          typeof rawQc.websiteSlug === "string" ? rawQc.websiteSlug : null,
        packageId: typeof rawQc.packageId === "string" ? rawQc.packageId : null,
        requestedPages:
          typeof rawQc.requestedPages === "number"
            ? rawQc.requestedPages
            : undefined,
        pageComplexity:
          typeof rawQc.pageComplexity === "string"
            ? (rawQc.pageComplexity as PageComplexity)
            : undefined,
        customSectionsCount:
          typeof rawQc.customSectionsCount === "number"
            ? rawQc.customSectionsCount
            : undefined,
        selectedFeatureSlugs: Array.isArray(rawQc.selectedFeatureSlugs)
          ? rawQc.selectedFeatureSlugs.filter(
              (x): x is string => typeof x === "string"
            )
          : [],
        maintenancePlanId:
          typeof rawQc.maintenancePlanId === "string"
            ? rawQc.maintenancePlanId
            : null,
        discountCode:
          typeof rawQc.discountCode === "string" ? rawQc.discountCode : null,
      };
    }
  }

  try {
    const inquiry = await createInquiry(db, {
      customerUserId: customer?.id ?? null,
      quotationId:
        typeof body.quotationId === "string" ? body.quotationId : null,
      quoteConfig,
      name: typeof body.name === "string" ? body.name : "",
      email: typeof body.email === "string" ? body.email : "",
      phone: typeof body.phone === "string" ? body.phone : undefined,
      projectType:
        typeof body.projectType === "string" ? body.projectType : "",
      budgetRange:
        typeof body.budgetRange === "string"
          ? body.budgetRange
          : typeof body.budget === "string"
            ? body.budget
            : "",
      categoryName:
        typeof body.categoryName === "string"
          ? body.categoryName
          : typeof body.categorySlug === "string"
            ? body.categorySlug
            : undefined,
      websiteName:
        typeof body.websiteName === "string"
          ? body.websiteName
          : typeof body.websiteSlug === "string"
            ? body.websiteSlug
            : undefined,
      packageName:
        typeof body.packageName === "string" ? body.packageName : undefined,
      technologyPreferences: Array.isArray(body.technologyPreferences)
        ? body.technologyPreferences.filter(
            (x): x is string => typeof x === "string"
          )
        : [],
      message: typeof body.message === "string" ? body.message : "",
      sourcePath:
        typeof body.sourcePath === "string" ? body.sourcePath : "/contact",
    });

    return NextResponse.json(
      {
        inquiry: {
          id: inquiry.id,
          status: inquiry.status,
          quotationId: inquiry.quotationId,
          createdAt: inquiry.createdAt,
        },
        quotation: inquiry.quotation
          ? {
              id: inquiry.quotation.id,
              quoteNumber: inquiry.quotation.quoteNumber,
              oneTimeTotal: inquiry.quotation.oneTimeTotal,
              recurringMonthlyTotal: inquiry.quotation.recurringMonthlyTotal,
              recurringAnnualTotal: inquiry.quotation.recurringAnnualTotal,
            }
          : null,
      },
      { status: 201 }
    );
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
      { error: "Unable to submit inquiry right now." },
      { status: 500 }
    );
  }
}
