import { connection, NextResponse } from "next/server";
import { ensureDatabaseReady, getQuotationById } from "@wds/shared/server";
import { getAuthenticatedCustomer } from "@/lib/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  const { id } = await context.params;
  const db = await ensureDatabaseReady();
  const quotation = await getQuotationById(db, id);

  if (!quotation) {
    return NextResponse.json({ error: "Quotation not found." }, { status: 404 });
  }

  const customer = await getAuthenticatedCustomer();
  const isOwner =
    Boolean(customer?.id) && quotation.customerUserId === customer?.id;

  // Never leak private customer PII to unauthenticated callers
  return NextResponse.json({
    quotation: {
      id: quotation.id,
      quoteNumber: quotation.quoteNumber,
      projectMode: quotation.projectMode,
      categorySlug: quotation.categorySlug,
      websiteSlug: quotation.websiteSlug,
      packageId: quotation.packageId,
      requestedPages: quotation.requestedPages,
      includedPages: quotation.includedPages,
      pageComplexity: quotation.pageComplexity,
      customSectionsCount: quotation.customSectionsCount,
      technologyPreferences: quotation.technologyPreferences,
      oneTimeSubtotal: quotation.oneTimeSubtotal,
      oneTimeDiscount: quotation.oneTimeDiscount,
      oneTimeTotal: quotation.oneTimeTotal,
      recurringMonthlyTotal: quotation.recurringMonthlyTotal,
      recurringAnnualTotal: quotation.recurringAnnualTotal,
      thirdPartyNotes: quotation.thirdPartyNotes,
      status: quotation.status,
      expiresAt: quotation.expiresAt,
      breakdown: quotation.breakdown,
      createdAt: quotation.createdAt,
      ...(isOwner
        ? {
            customerName: quotation.customerName,
            customerEmail: quotation.customerEmail,
            requirementsSummary: quotation.requirementsSummary,
          }
        : {}),
    },
  });
}
