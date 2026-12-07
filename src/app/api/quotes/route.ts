import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { enforcePublicRateLimit } from "@/lib/http";
import {
  calculateAuthoritativeQuote,
  PricingValidationError,
} from "@/lib/pricing-engine";
import { getPricingCatalogContext } from "@/lib/server-data";
import { isValidEmail, sanitizePlainText, sanitizeStringArray } from "@/lib/validation";
import type { PageComplexity, PriceQuoteRequest, ProjectMode } from "@/types/studio";

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("quotes-create", 30, 60);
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
    return NextResponse.json({ error: "Invalid project mode." }, { status: 400 });
  }

  const customerName = sanitizePlainText(body.customerName, 120);
  const customerEmail = sanitizePlainText(body.customerEmail, 254).toLowerCase();
  if (customerEmail && !isValidEmail(customerEmail)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  const quoteReq: PriceQuoteRequest = {
    projectMode,
    categorySlug:
      typeof body.categorySlug === "string"
        ? (body.categorySlug as PriceQuoteRequest["categorySlug"])
        : null,
    websiteSlug: typeof body.websiteSlug === "string" ? body.websiteSlug : null,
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
      typeof body.maintenancePlanId === "string" ? body.maintenancePlanId : null,
    discountCode:
      typeof body.discountCode === "string" ? body.discountCode : null,
    technologyPreferences: sanitizeStringArray(body.technologyPreferences, 20, 60),
  };

  try {
    const ctx = getPricingCatalogContext();
    const breakdown = calculateAuthoritativeQuote(quoteReq, ctx, { strict: true });
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
    const quoteNumber = `TP-Q-${stamp}-${suffix}`;

    return NextResponse.json(
      {
        quotation: {
          id: quoteNumber,
          quoteNumber,
          customerName,
          projectMode,
          breakdown,
          technologyPreferences: quoteReq.technologyPreferences ?? [],
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof PricingValidationError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Unable to generate quotation right now." },
      { status: 500 }
    );
  }
}
