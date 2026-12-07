import { randomUUID } from "node:crypto";
import { calculateAuthoritativeQuote } from "../../pricing-engine.ts";
import type {
  InquiryRecord,
  InquiryStatus,
  PriceBreakdown,
  PriceQuoteRequest,
  QuotationRecord,
  QuotationStatus,
} from "../../types.ts";
import {
  isValidEmail,
  sanitizePlainText,
  sanitizeStringArray,
} from "../../validation.ts";
import { toBool, type DatabaseClient } from "../db/client.ts";
import { getPricingCatalogContext } from "./catalog-repo.ts";

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export class QuoteValidationError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "QuoteValidationError";
    this.code = code;
  }
}

export type CreateQuotationInput = PriceQuoteRequest & {
  customerUserId?: string | null;
  customerName: string;
  customerEmail: string;
  requirementsSummary?: string;
  status?: QuotationStatus;
};

export async function createAuthoritativeQuotation(
  db: DatabaseClient,
  input: CreateQuotationInput
): Promise<QuotationRecord> {
  const customerName = sanitizePlainText(input.customerName, 120);
  const customerEmail = sanitizePlainText(input.customerEmail, 254).toLowerCase();
  if (!customerName) {
    throw new QuoteValidationError("INVALID_NAME", "Customer name is required.");
  }
  if (!isValidEmail(customerEmail)) {
    throw new QuoteValidationError(
      "INVALID_EMAIL",
      "A valid customer email is required."
    );
  }

  const catalogCtx = await getPricingCatalogContext(db);
  const breakdown = calculateAuthoritativeQuote(input, catalogCtx, {
    strict: true,
  });

  const matchedWebsite = input.websiteSlug
    ? catalogCtx.websites.find((w) => w.slug === input.websiteSlug)
    : undefined;

  const now = new Date();
  const nowIso = now.toISOString();
  const expiresAt = new Date(
    now.getTime() + catalogCtx.rules.quoteValidityDays * 86_400_000
  ).toISOString();
  const quoteId = randomUUID();
  const quoteNumber = `WDS-Q-${now.getUTCFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const techPrefs = sanitizeStringArray(input.technologyPreferences ?? [], 15, 60);
  const reqSummary = sanitizePlainText(input.requirementsSummary ?? "", 3000);
  const status: QuotationStatus = input.status ?? "submitted";

  await db.transaction(async (tx) => {
    await tx.execute(
      `INSERT INTO quotations (
        id, quote_number, customer_user_id, customer_name, customer_email,
        project_mode, category_slug, website_id, website_slug, package_id,
        requested_pages, included_pages, page_complexity, custom_sections_count,
        technology_preferences_json, requirements_summary, maintenance_plan_id,
        discount_code, one_time_subtotal, one_time_discount, one_time_total,
        recurring_monthly_total, recurring_annual_total, third_party_notes_json,
        status, expires_at, snapshot_json, created_at, updated_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29
      )`,
      [
        quoteId,
        quoteNumber,
        input.customerUserId ?? null,
        customerName,
        customerEmail,
        breakdown.projectMode,
        input.categorySlug ?? null,
        matchedWebsite?.id ?? null,
        matchedWebsite?.slug ?? null,
        input.packageId ?? null,
        breakdown.requestedPages,
        breakdown.includedPages,
        breakdown.pageComplexity,
        breakdown.customSectionsCount,
        JSON.stringify(techPrefs),
        reqSummary,
        breakdown.maintenancePlan?.id ?? null,
        breakdown.appliedDiscountCode ?? null,
        breakdown.oneTimeSubtotal,
        breakdown.oneTimeDiscount,
        breakdown.oneTimeTotal,
        breakdown.recurringMonthlyTotal,
        breakdown.recurringAnnualTotal,
        JSON.stringify(breakdown.thirdPartyCostNotes),
        status,
        expiresAt,
        JSON.stringify(breakdown),
        nowIso,
        nowIso,
      ]
    );

    for (const item of breakdown.lineItems) {
      await tx.execute(
        `INSERT INTO quote_items (
          id, quotation_id, item_type, reference_id, label,
          billing_cycle, quantity, unit_price, total_price, included_in_base, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          randomUUID(),
          quoteId,
          item.itemType,
          item.referenceId,
          item.label,
          item.billingCycle,
          item.quantity,
          item.unitPrice,
          item.totalPrice,
          item.includedInBase,
          item.notes ?? null,
        ]
      );
    }

    if (breakdown.appliedDiscountCode) {
      await tx.execute(
        "UPDATE discounts SET usage_count = usage_count + 1 WHERE code = $1",
        [breakdown.appliedDiscountCode]
      );
    }
  });

  return {
    id: quoteId,
    quoteNumber,
    customerUserId: input.customerUserId ?? null,
    customerName,
    customerEmail,
    projectMode: breakdown.projectMode,
    categorySlug: input.categorySlug ?? null,
    websiteId: matchedWebsite?.id ?? null,
    websiteSlug: matchedWebsite?.slug ?? null,
    packageId: input.packageId ?? null,
    requestedPages: breakdown.requestedPages,
    includedPages: breakdown.includedPages,
    pageComplexity: breakdown.pageComplexity,
    customSectionsCount: breakdown.customSectionsCount,
    technologyPreferences: techPrefs,
    requirementsSummary: reqSummary,
    maintenancePlanId: breakdown.maintenancePlan?.id ?? null,
    discountCode: breakdown.appliedDiscountCode ?? null,
    oneTimeSubtotal: breakdown.oneTimeSubtotal,
    oneTimeDiscount: breakdown.oneTimeDiscount,
    oneTimeTotal: breakdown.oneTimeTotal,
    recurringMonthlyTotal: breakdown.recurringMonthlyTotal,
    recurringAnnualTotal: breakdown.recurringAnnualTotal,
    thirdPartyNotes: breakdown.thirdPartyCostNotes,
    status,
    expiresAt,
    breakdown,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

function mapQuotationRow(row: Record<string, unknown>): QuotationRecord {
  return {
    id: String(row.id),
    quoteNumber: String(row.quote_number),
    customerUserId: row.customer_user_id ? String(row.customer_user_id) : null,
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    projectMode: row.project_mode as QuotationRecord["projectMode"],
    categorySlug: row.category_slug ? String(row.category_slug) : null,
    websiteId: row.website_id ? String(row.website_id) : null,
    websiteSlug: row.website_slug ? String(row.website_slug) : null,
    packageId: row.package_id ? String(row.package_id) : null,
    requestedPages: Number(row.requested_pages),
    includedPages: Number(row.included_pages),
    pageComplexity: row.page_complexity as QuotationRecord["pageComplexity"],
    customSectionsCount: Number(row.custom_sections_count),
    technologyPreferences: parseJson<string[]>(
      row.technology_preferences_json,
      []
    ),
    requirementsSummary: String(row.requirements_summary),
    maintenancePlanId: row.maintenance_plan_id
      ? String(row.maintenance_plan_id)
      : null,
    discountCode: row.discount_code ? String(row.discount_code) : null,
    oneTimeSubtotal: Number(row.one_time_subtotal),
    oneTimeDiscount: Number(row.one_time_discount),
    oneTimeTotal: Number(row.one_time_total),
    recurringMonthlyTotal: Number(row.recurring_monthly_total),
    recurringAnnualTotal: Number(row.recurring_annual_total),
    thirdPartyNotes: parseJson<string[]>(row.third_party_notes_json, []),
    status: row.status as QuotationStatus,
    expiresAt: String(row.expires_at),
    breakdown: parseJson<PriceBreakdown>(row.snapshot_json, {
      currency: "INR",
      projectMode: "custom",
      baseLabel: "",
      basePrice: 0,
      includedPages: 4,
      requestedPages: 4,
      extraPages: 0,
      additionalPageUnitPrice: 0,
      additionalPagesTotal: 0,
      pageComplexity: "standard",
      complexityMultiplier: 1,
      complexityAdjustment: 0,
      customSectionsCount: 0,
      customSectionsTotal: 0,
      includedFeatureSlugs: [],
      lineItems: [],
      oneTimeFeaturesTotal: 0,
      integrationsTotal: 0,
      oneTimeSubtotal: 0,
      oneTimeDiscount: 0,
      oneTimeTotal: 0,
      recurringMonthlyTotal: 0,
      recurringAnnualTotal: 0,
      maintenancePlan: null,
      customQuoteRequired: false,
      customQuoteItems: [],
      thirdPartyCostNotes: [],
    }),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function getQuotationById(
  db: DatabaseClient,
  quotationId: string
): Promise<QuotationRecord | null> {
  const row = await db.queryOne<Record<string, unknown>>(
    "SELECT * FROM quotations WHERE id = $1",
    [quotationId]
  );
  return row ? mapQuotationRow(row) : null;
}

export async function listQuotationsAdmin(
  db: DatabaseClient,
  limit = 100
): Promise<QuotationRecord[]> {
  const rows = await db.query<Record<string, unknown>>(
    "SELECT * FROM quotations ORDER BY created_at DESC LIMIT $1",
    [limit]
  );
  return rows.map(mapQuotationRow);
}

export async function updateQuotationStatusAdmin(
  db: DatabaseClient,
  quotationId: string,
  status: QuotationStatus
): Promise<boolean> {
  const res = await db.execute(
    "UPDATE quotations SET status = $1, updated_at = $2 WHERE id = $3",
    [status, new Date().toISOString(), quotationId]
  );
  return res.rowCount > 0;
}

export type CreateInquiryInput = {
  customerUserId?: string | null;
  quotationId?: string | null;
  quoteConfig?: PriceQuoteRequest | null;
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  budgetRange: string;
  categoryName?: string;
  websiteName?: string;
  packageName?: string;
  technologyPreferences?: string[];
  message: string;
  sourcePath?: string;
};

export async function createInquiry(
  db: DatabaseClient,
  input: CreateInquiryInput
): Promise<InquiryRecord> {
  const name = sanitizePlainText(input.name, 120);
  const email = sanitizePlainText(input.email, 254).toLowerCase();
  const phone = sanitizePlainText(input.phone ?? "", 30) || null;
  const projectType = sanitizePlainText(input.projectType, 120) || "Custom Website Development";
  const budgetRange = sanitizePlainText(input.budgetRange, 80) || "Let's discuss scope";
  const categoryName = sanitizePlainText(input.categoryName ?? "", 100) || null;
  const websiteName = sanitizePlainText(input.websiteName ?? "", 140) || null;
  const packageName = sanitizePlainText(input.packageName ?? "", 100) || null;
  const message = sanitizePlainText(input.message, 4000);
  const sourcePath = sanitizePlainText(input.sourcePath ?? "/contact", 200) || "/contact";
  const techPrefs = sanitizeStringArray(input.technologyPreferences ?? [], 15, 60);

  if (!name) {
    throw new QuoteValidationError("INVALID_NAME", "Please enter your name.");
  }
  if (!isValidEmail(email)) {
    throw new QuoteValidationError(
      "INVALID_EMAIL",
      "Please enter a valid email address."
    );
  }
  if (message.length < 10) {
    throw new QuoteValidationError(
      "INVALID_MESSAGE",
      "Please share at least 10 characters about your project."
    );
  }

  let quotation: QuotationRecord | null = null;
  if (input.quotationId) {
    quotation = await getQuotationById(db, input.quotationId);
  } else if (input.quoteConfig) {
    quotation = await createAuthoritativeQuotation(db, {
      ...input.quoteConfig,
      customerUserId: input.customerUserId ?? null,
      customerName: name,
      customerEmail: email,
      technologyPreferences: techPrefs,
      requirementsSummary: message,
      status: "submitted",
    });
  }

  const nowIso = new Date().toISOString();
  const id = randomUUID();

  await db.execute(
    `INSERT INTO inquiries (
      id, quotation_id, customer_user_id, name, email, phone,
      project_type, budget_range, category_name, website_name, package_name,
      technology_preferences_json, message, status, internal_notes,
      follow_up_date, source_path, created_at, updated_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'new',NULL,NULL,$14,$15,$16)`,
    [
      id,
      quotation?.id ?? null,
      input.customerUserId ?? null,
      name,
      email,
      phone,
      projectType,
      budgetRange,
      categoryName,
      websiteName,
      packageName,
      JSON.stringify(techPrefs),
      message,
      sourcePath,
      nowIso,
      nowIso,
    ]
  );

  return {
    id,
    quotationId: quotation?.id ?? null,
    customerUserId: input.customerUserId ?? null,
    name,
    email,
    phone,
    projectType,
    budgetRange,
    categoryName,
    websiteName,
    packageName,
    technologyPreferences: techPrefs,
    message,
    status: "new",
    internalNotes: null,
    followUpDate: null,
    sourcePath,
    quotation,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function listInquiriesAdmin(
  db: DatabaseClient,
  options?: { status?: InquiryStatus; limit?: number }
): Promise<InquiryRecord[]> {
  const where = options?.status ? "WHERE status = $1" : "";
  const params = options?.status
    ? [options.status, options.limit ?? 100]
    : [options?.limit ?? 100];
  const limitPlaceholder = options?.status ? "$2" : "$1";

  const rows = await db.query<Record<string, unknown>>(
    `SELECT * FROM inquiries ${where} ORDER BY created_at DESC LIMIT ${limitPlaceholder}`,
    params
  );

  const quotationIds = rows
    .map((r) => (r.quotation_id ? String(r.quotation_id) : null))
    .filter((id): id is string => Boolean(id));

  const quotationMap = new Map<string, QuotationRecord>();
  if (quotationIds.length > 0) {
    const qRows = await db.query<Record<string, unknown>>(
      "SELECT * FROM quotations ORDER BY created_at DESC LIMIT 200"
    );
    for (const qr of qRows) {
      quotationMap.set(String(qr.id), mapQuotationRow(qr));
    }
  }

  return rows.map((row) => {
    const qId = row.quotation_id ? String(row.quotation_id) : null;
    return {
      id: String(row.id),
      quotationId: qId,
      customerUserId: row.customer_user_id ? String(row.customer_user_id) : null,
      name: String(row.name),
      email: String(row.email),
      phone: row.phone ? String(row.phone) : null,
      projectType: String(row.project_type),
      budgetRange: String(row.budget_range),
      categoryName: row.category_name ? String(row.category_name) : null,
      websiteName: row.website_name ? String(row.website_name) : null,
      packageName: row.package_name ? String(row.package_name) : null,
      technologyPreferences: parseJson<string[]>(
        row.technology_preferences_json,
        []
      ),
      message: String(row.message),
      status: row.status as InquiryStatus,
      internalNotes: row.internal_notes ? String(row.internal_notes) : null,
      followUpDate: row.follow_up_date ? String(row.follow_up_date) : null,
      sourcePath: String(row.source_path),
      quotation: qId ? quotationMap.get(qId) ?? null : null,
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    };
  });
}

export async function updateInquiryAdmin(
  db: DatabaseClient,
  inquiryId: string,
  updates: {
    status?: InquiryStatus;
    internalNotes?: string | null;
    followUpDate?: string | null;
  }
): Promise<boolean> {
  const nowIso = new Date().toISOString();
  const existing = await db.queryOne<Record<string, unknown>>(
    "SELECT status, internal_notes, follow_up_date FROM inquiries WHERE id = $1",
    [inquiryId]
  );
  if (!existing) return false;

  const status = updates.status ?? (existing.status as InquiryStatus);
  const internalNotes =
    updates.internalNotes !== undefined
      ? sanitizePlainText(updates.internalNotes ?? "", 2000) || null
      : (existing.internal_notes as string | null);
  const followUpDate =
    updates.followUpDate !== undefined
      ? sanitizePlainText(updates.followUpDate ?? "", 40) || null
      : (existing.follow_up_date as string | null);

  const res = await db.execute(
    `UPDATE inquiries
     SET status = $1, internal_notes = $2, follow_up_date = $3, updated_at = $4
     WHERE id = $5`,
    [status, internalNotes, followUpDate, nowIso, inquiryId]
  );
  return res.rowCount > 0;
}

export async function getAdminRevenueAndCountsSummary(
  db: DatabaseClient
): Promise<{
  totalInquiries: number;
  newInquiries: number;
  totalQuotations: number;
  approvedQuotationsValue: number;
  pendingReviews: number;
  totalWebsites: number;
  totalCustomers: number;
  activeProjects: number;
  completedProjects: number;
}> {
  const [
    inqCount,
    newInqCount,
    quoteCount,
    approvedQuotes,
    pendingRevCount,
    siteCount,
    custCount,
    activeProjCount,
    completedProjCount,
  ] = await Promise.all([
    db.queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM inquiries"),
    db.queryOne<{ cnt: number }>(
      "SELECT COUNT(*) AS cnt FROM inquiries WHERE status = 'new'"
    ),
    db.queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM quotations"),
    db.queryOne<{ total: number | null }>(
      "SELECT COALESCE(SUM(one_time_total), 0) AS total FROM quotations WHERE status = 'approved'"
    ),
    db.queryOne<{ cnt: number }>(
      "SELECT COUNT(*) AS cnt FROM reviews WHERE moderation_status = 'pending'"
    ),
    db.queryOne<{ cnt: number }>("SELECT COUNT(*) AS cnt FROM websites"),
    db.queryOne<{ cnt: number }>(
      "SELECT COUNT(*) AS cnt FROM users WHERE account_type = 'customer'"
    ),
    db.queryOne<{ cnt: number }>(
      "SELECT COUNT(*) AS cnt FROM projects WHERE status IN ('pending', 'in_progress')"
    ),
    db.queryOne<{ cnt: number }>(
      "SELECT COUNT(*) AS cnt FROM projects WHERE status = 'completed'"
    ),
  ]);

  return {
    totalInquiries: Number(inqCount?.cnt ?? 0),
    newInquiries: Number(newInqCount?.cnt ?? 0),
    totalQuotations: Number(quoteCount?.cnt ?? 0),
    approvedQuotationsValue: Number(approvedQuotes?.total ?? 0),
    pendingReviews: Number(pendingRevCount?.cnt ?? 0),
    totalWebsites: Number(siteCount?.cnt ?? 0),
    totalCustomers: Number(custCount?.cnt ?? 0),
    activeProjects: Number(activeProjCount?.cnt ?? 0),
    completedProjects: Number(completedProjCount?.cnt ?? 0),
  };
}

export { toBool };
