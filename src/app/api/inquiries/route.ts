import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { sendInquiryEmail } from "@/lib/email";
import { enforcePublicRateLimit } from "@/lib/http";
import {
  calculateAuthoritativeQuote,
  PricingValidationError,
} from "@/lib/pricing-engine";
import { getPricingCatalogContext } from "@/lib/server-data";
import { isValidEmail, sanitizePlainText, sanitizeStringArray } from "@/lib/validation";
import type { PageComplexity, PriceQuoteRequest, ProjectMode } from "@/types/studio";

export async function POST(request: Request) {
  const limited = await enforcePublicRateLimit("inquiries-submit", 12, 60);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = sanitizePlainText(body.name, 120);
  const email = sanitizePlainText(body.email, 254).toLowerCase();
  const phone = sanitizePlainText(body.phone, 40);
  const projectType = sanitizePlainText(body.projectType, 120);
  const budgetRange = sanitizePlainText(
    body.budgetRange || body.budget,
    120
  );
  const categoryName = sanitizePlainText(
    body.categoryName || body.categorySlug,
    120
  );
  const websiteName = sanitizePlainText(
    body.websiteName || body.websiteSlug,
    120
  );
  const packageName = sanitizePlainText(body.packageName, 120);
  const message = sanitizePlainText(body.message, 5000);
  const technologyPreferences = sanitizeStringArray(body.technologyPreferences, 25, 60);

  if (!name) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }
  if (!message) {
    return NextResponse.json(
      { error: "Please provide a brief project description." },
      { status: 400 }
    );
  }

  let quoteSummary: {
    quoteNumber: string;
    oneTimeTotal: number;
    recurringMonthlyTotal: number;
    recurringAnnualTotal: number;
  } | null = null;

  if (body.quoteConfig && typeof body.quoteConfig === "object") {
    const rawQc = body.quoteConfig as Record<string, unknown>;
    const mode = rawQc.projectMode as ProjectMode;
    if (mode === "custom" || mode === "ready_made" || mode === "maintenance_only") {
      const quoteConfig: PriceQuoteRequest = {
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

      try {
        const breakdown = calculateAuthoritativeQuote(
          quoteConfig,
          getPricingCatalogContext(),
          { strict: true }
        );
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
        const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
        quoteSummary = {
          quoteNumber: `TP-Q-${stamp}-${suffix}`,
          oneTimeTotal: breakdown.oneTimeTotal,
          recurringMonthlyTotal: breakdown.recurringMonthlyTotal,
          recurringAnnualTotal: breakdown.recurringAnnualTotal,
        };
      } catch (err) {
        if (err instanceof PricingValidationError) {
          return NextResponse.json(
            { error: err.message, code: err.code },
            { status: 400 }
          );
        }
        throw err;
      }
    }
  }

  const sourcePath = sanitizePlainText(body.sourcePath, 160);
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  const createdAt = new Date().toISOString();
  const inquiryId = `TP-INQ-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const emailResult = await sendInquiryEmail({
    inquiryId,
    createdAt,
    name,
    email,
    phone,
    projectType,
    budgetRange,
    categoryName,
    websiteName,
    packageName,
    technologyPreferences,
    message,
    sourcePath: sourcePath || undefined,
    quotation: quoteSummary,
  });

  if (emailResult.error) {
    console.warn("[techpartners] Resend inquiry email failed:", emailResult.error);
  }

  let webhookDelivered = false;
  if (webhookUrl) {
    try {
      const hookRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryId,
          createdAt,
          name,
          email,
          phone,
          projectType,
          budgetRange,
          categoryName,
          websiteName,
          packageName,
          technologyPreferences,
          message,
          sourcePath: sourcePath || undefined,
          quotation: quoteSummary,
        }),
      });
      webhookDelivered = hookRes.ok;
    } catch (err) {
      console.warn("[techpartners] Optional inquiry webhook dispatch failed:", err);
    }
  }

  // If Resend is configured cleanly but delivery failed (and no webhook backup succeeded), notify client visibly
  if (!emailResult.skipped && !emailResult.sent && !webhookDelivered) {
    return NextResponse.json(
      {
        error:
          "Email notification could not be delivered right now. Please use WhatsApp or direct Email below.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      inquiry: {
        id: inquiryId,
        status: "received",
        createdAt,
        emailDelivered: emailResult.sent,
      },
      quotation: quoteSummary,
    },
    { status: 201 }
  );
}
