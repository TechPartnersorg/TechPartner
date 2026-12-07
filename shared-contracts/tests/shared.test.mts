import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  calculateAuthoritativeQuote,
  normalizeSearchText,
  PricingValidationError,
  sanitizePlainText,
  tokenizeSearchQuery,
} from "../src/index.ts";
import {
  authenticateSessionToken,
  checkRateLimit,
  createAdminUser,
  createAuthoritativeQuotation,
  createDatabaseClient,
  createInquiry,
  createProjectAdmin,
  createTestDatabase,
  getAnalyticsReport,
  getPricingCatalogContext,
  getQuotationById,
  hasPermission,
  listApprovedReviews,
  loginWithCredentials,
  migrateDown,
  migrateUp,
  moderateReviewAdmin,
  recordAnalyticsEvent,
  registerCustomerAccount,
  seedDatabase,
  submitCustomerReview,
  translateSqlForSqlite,
  updatePricingRules,
  updateProjectStatusAdmin,
} from "../src/server/index.ts";

test("translateSqlForSqlite translates positional placeholders outside string literals", () => {
  const translated = translateSqlForSqlite(
    "SELECT '$1' AS literal, * FROM users WHERE email = $1 AND active = $2 OR backup_email = $1",
    ["user@example.com", true]
  );
  assert.equal(
    translated.sql,
    "SELECT '$1' AS literal, * FROM users WHERE email = ? AND active = ? OR backup_email = ?"
  );
  assert.deepEqual(translated.values, ["user@example.com", 1, "user@example.com"]);
});

import { EMBEDDED_MIGRATIONS } from "../src/server/db/embedded-migrations.ts";

test("Postgres and SQLite initial migrations define identical table sets and reverse cleanly", async () => {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const pgSql = readFileSync(
    path.resolve(here, "../migrations/postgres/001_initial_up.sql"),
    "utf8"
  );
  const pgDownSql = readFileSync(
    path.resolve(here, "../migrations/postgres/001_initial_down.sql"),
    "utf8"
  );
  const sqliteSql = readFileSync(
    path.resolve(here, "../migrations/sqlite/001_initial_up.sql"),
    "utf8"
  );
  const sqliteDownSql = readFileSync(
    path.resolve(here, "../migrations/sqlite/001_initial_down.sql"),
    "utf8"
  );

  assert.equal(EMBEDDED_MIGRATIONS.postgres[0].upSql, pgSql);
  assert.equal(EMBEDDED_MIGRATIONS.postgres[0].downSql, pgDownSql);
  assert.equal(EMBEDDED_MIGRATIONS.sqlite[0].upSql, sqliteSql);
  assert.equal(EMBEDDED_MIGRATIONS.sqlite[0].downSql, sqliteDownSql);

  const extractTables = (sql: string) =>
    Array.from(sql.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g))
      .map((m) => m[1])
      .sort();

  assert.deepEqual(extractTables(pgSql), extractTables(sqliteSql));

  const db = createDatabaseClient({ sqlitePath: ":memory:" });
  try {
    const applied = await migrateUp(db);
    assert.deepEqual(applied, ["001_initial"]);
    await seedDatabase(db);

    const rolledBack = await migrateDown(db);
    assert.deepEqual(rolledBack, ["001_initial"]);

    const reApplied = await migrateUp(db);
    assert.deepEqual(reApplied, ["001_initial"]);
  } finally {
    await db.close();
  }
});

test("Dynamic pricing engine calculates custom, page-based, and deduplicated ready-made quotes", async () => {
  const db = await createTestDatabase(":memory:");
  try {
    const ctx = await getPricingCatalogContext(db);

    // 1. Custom 4-page baseline = ₹4,000
    const base4 = calculateAuthoritativeQuote(
      {
        projectMode: "custom",
        requestedPages: 4,
        pageComplexity: "standard",
        selectedFeatureSlugs: [],
      },
      ctx
    );
    assert.equal(base4.basePrice, 4000);
    assert.equal(base4.extraPages, 0);
    assert.equal(base4.oneTimeTotal, 4000);

    // 2. Custom 6-page + Admin (3000) + WhatsApp (1500) + Payment (2500) + Content Writing (500 * 6 = 3000) + Monthly Starter (999)
    const custom6 = calculateAuthoritativeQuote(
      {
        projectMode: "custom",
        requestedPages: 6,
        pageComplexity: "standard",
        selectedFeatureSlugs: [
          "admin-dashboard",
          "whatsapp-integration",
          "payment-gateway",
          "content-writing",
        ],
        maintenancePlanId: "maint-monthly-starter",
      },
      ctx
    );
    assert.equal(custom6.extraPages, 2);
    assert.equal(custom6.additionalPagesTotal, 1000);
    // 4000 + 1000 + 3000 + 1500 + 2500 + 3000 = 15,000 one-time; 999 monthly
    assert.equal(custom6.oneTimeTotal, 15000);
    assert.equal(custom6.recurringMonthlyTotal, 999);
    assert.ok(custom6.thirdPartyCostNotes.length >= 2);

    // 3. Ready-made Maison Elan includes whatsapp-integration & product-management => ₹0 extra
    const readyMade = calculateAuthoritativeQuote(
      {
        projectMode: "ready_made",
        websiteSlug: "maison-elan",
        requestedPages: 6,
        selectedFeatureSlugs: [
          "whatsapp-integration",
          "product-management",
          "payment-gateway",
        ],
        maintenancePlanId: "maint-annual-essential",
        discountCode: "LAUNCH10",
      },
      ctx
    );
    const whatsappItem = readyMade.lineItems.find(
      (i) => i.referenceId === "whatsapp-integration"
    );
    assert.equal(whatsappItem?.includedInBase, true);
    assert.equal(whatsappItem?.totalPrice, 0);
    // Base Maison Elan (30,000) + Payment Gateway (2,500) = 32,500; 10% LAUNCH10 = 3,250 => 29,250
    assert.equal(readyMade.oneTimeSubtotal, 32500);
    assert.equal(readyMade.oneTimeDiscount, 3250);
    assert.equal(readyMade.oneTimeTotal, 29250);
    assert.equal(readyMade.recurringAnnualTotal, 9999);

    // 4. Reject invalid feature selection
    assert.throws(
      () =>
        calculateAuthoritativeQuote(
          {
            projectMode: "custom",
            selectedFeatureSlugs: ["non-existent-hack"],
          },
          ctx
        ),
      PricingValidationError
    );
  } finally {
    await db.close();
  }
});

test("Historical quotation snapshots remain immutable after admin updates pricing rules", async () => {
  const db = await createTestDatabase(":memory:");
  try {
    const admin = await createAdminUser(db, {
      email: "admin@studio.test",
      name: "Admin",
      password: "AdminPassword123",
      role: "super_admin",
    });

    const quote = await createAuthoritativeQuotation(db, {
      customerName: "Ananya Verma",
      customerEmail: "ananya@client.test",
      projectMode: "custom",
      requestedPages: 4,
      pageComplexity: "standard",
      selectedFeatureSlugs: ["whatsapp-integration"],
    });
    assert.equal(quote.oneTimeTotal, 5500); // 4000 + 1500

    // Admin changes custom base price from 4000 to 9000
    await updatePricingRules(
      db,
      {
        currency: "INR",
        customBasePrice: 9000,
        customIncludedPages: 4,
        additionalPagePrice: 800,
        customSectionPrice: 1000,
        complexityMultipliers: {
          standard: 1,
          interactive: 1.35,
          complex_webapp: 1.75,
        },
        readyMadeAdditionalPagePrice: 700,
        quoteValidityDays: 14,
      },
      admin.id
    );

    const fetched = await getQuotationById(db, quote.id);
    assert.equal(fetched?.oneTimeTotal, 5500);
    assert.equal(fetched?.breakdown.basePrice, 4000);
  } finally {
    await db.close();
  }
});

test("Auth separation, verified review gating, duplicate prevention, and moderation", async () => {
  const db = await createTestDatabase(":memory:");
  try {
    const customer = await registerCustomerAccount(db, {
      name: "Rohan Mehta",
      email: "rohan@customer.test",
      password: "Password123",
    });
    assert.equal(customer.role, "customer");
    assert.equal(customer.accountType, "customer");
    assert.equal(hasPermission(customer.role, "pricing:write"), false);

    // Customer cannot log in with admin scope
    await assert.rejects(
      () =>
        loginWithCredentials(db, {
          email: "rohan@customer.test",
          password: "Password123",
          scope: "admin",
        }),
      /Administrator privileges are required/
    );

    // Review blocked until customer has a completed project
    await assert.rejects(
      () =>
        submitCustomerReview(db, {
          customerUserId: customer.id,
          customerName: customer.name,
          websiteSlug: "aurelia-dining",
          rating: 5,
          title: "Great work",
          comment: "Attempt before any completed project.",
        }),
      /Only customers with a completed project/
    );

    const admin = await createAdminUser(db, {
      email: "owner@studio.test",
      name: "Owner",
      password: "OwnerPassword123",
      role: "admin",
    });
    assert.equal(hasPermission(admin.role, "reviews:moderate"), true);

    const projectId = await createProjectAdmin(db, {
      customerUserId: customer.id,
      title: "Aurelia Dining Custom Launch",
      projectType: "Ready-Made Website Edition",
      status: "in_progress",
    });
    await updateProjectStatusAdmin(db, projectId, "completed");

    const submitted = await submitCustomerReview(db, {
      customerUserId: customer.id,
      customerName: customer.name,
      projectId,
      websiteSlug: "aurelia-dining",
      rating: 5,
      title: "Clean execution & fast launch",
      comment: "<script>alert(1)</script>Really clean layout and responsive delivery.",
    });
    assert.equal(submitted.moderationStatus, "pending");
    assert.equal(submitted.isVerifiedCustomer, true);

    // Duplicate review for same project rejected
    await assert.rejects(
      () =>
        submitCustomerReview(db, {
          customerUserId: customer.id,
          customerName: customer.name,
          projectId,
          rating: 5,
          title: "Duplicate",
          comment: "Trying to submit a second review for the same project.",
        }),
      /already submitted a review/
    );

    // Pending reviews do not appear publicly
    assert.equal((await listApprovedReviews(db)).length, 0);

    // Approve and respond
    await moderateReviewAdmin(db, {
      reviewId: submitted.id,
      moderationStatus: "approved",
      adminResponse: "Thank you Rohan!",
      actorUserId: admin.id,
    });

    const publicReviews = await listApprovedReviews(db);
    assert.equal(publicReviews.length, 1);
    assert.equal(publicReviews[0].isVerifiedCustomer, true);
    assert.equal(publicReviews[0].adminResponse, "Thank you Rohan!");
    assert.ok(!publicReviews[0].comment.includes("<script>"));
    assert.equal("customerEmail" in publicReviews[0], false);

    // Customer session validation
    const loginRes = await loginWithCredentials(db, {
      email: "rohan@customer.test",
      password: "Password123",
      scope: "customer",
    });
    const authed = await authenticateSessionToken(
      db,
      loginRes.sessionToken,
      "customer"
    );
    assert.equal(authed?.id, customer.id);
    assert.equal(
      await authenticateSessionToken(db, loginRes.sessionToken, "admin"),
      null
    );
  } finally {
    await db.close();
  }
});

test("Analytics filters bots, tracks page/project views, and rate limiter enforces thresholds", async () => {
  const db = await createTestDatabase(":memory:");
  try {
    const humanSession = "sess-human-123456789";
    await recordAnalyticsEvent(db, {
      sessionId: humanSession,
      eventType: "page_view",
      path: "/",
      ip: "203.0.113.10",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0",
    });
    await recordAnalyticsEvent(db, {
      sessionId: humanSession,
      eventType: "project_view",
      path: "/websites/aurelia-dining",
      websiteSlug: "aurelia-dining",
      ip: "203.0.113.10",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0",
    });
    // Bot request should be ignored from human traffic overview
    const botRes = await recordAnalyticsEvent(db, {
      sessionId: "sess-bot-1",
      eventType: "page_view",
      path: "/websites",
      ip: "198.51.100.5",
      userAgent: "Googlebot/2.1 (+http://www.google.com/bot.html)",
    });
    assert.equal(botRes.filteredBot, true);

    const report = await getAnalyticsReport(db, { preset: "today" });
    assert.equal(report.overview.sessions, 1);
    assert.equal(report.overview.uniqueVisitors, 1);
    assert.equal(report.overview.totalPageViews, 2);
    assert.equal(report.pageBreakdown.homepageViews, 1);
    assert.equal(report.pageBreakdown.projectDetailViews, 1);
    const aureliaStats = report.projectAnalytics.find(
      (p) => p.websiteSlug === "aurelia-dining"
    );
    assert.equal(aureliaStats?.totalViews, 1);

    // Rate limit enforcement
    const r1 = await checkRateLimit(db, {
      bucketKey: "test:1.2.3.4",
      limit: 2,
      windowSeconds: 60,
    });
    const r2 = await checkRateLimit(db, {
      bucketKey: "test:1.2.3.4",
      limit: 2,
      windowSeconds: 60,
    });
    const r3 = await checkRateLimit(db, {
      bucketKey: "test:1.2.3.4",
      limit: 2,
      windowSeconds: 60,
    });
    assert.equal(r1.allowed, true);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);

    // Sanitization & inquiry persistence
    const inq = await createInquiry(db, {
      name: "Meera Nair",
      email: "meera@firm.in",
      projectType: "Custom Website Development",
      budgetRange: "₹15,000 – ₹45,000",
      message: "Looking for a bespoke Python and React client portal.",
      technologyPreferences: ["Python", "React"],
      quoteConfig: {
        projectMode: "custom",
        requestedPages: 5,
        selectedFeatureSlugs: ["authentication", "database-integration"],
      },
    });
    assert.ok(inq.quotationId);
    assert.equal(inq.quotation?.oneTimeTotal, 8000); // 4000 + 500 + 1500 + 2000

    assert.equal(sanitizePlainText("<b>Hello</b>\u0000"), "bHello/b");
    assert.equal(normalizeSearchText("Maison Élan Atelier"), "maison elan atelier");
    assert.deepEqual(tokenizeSearchQuery("Next.js E-commerce"), [
      "next",
      "js",
      "e",
      "commerce",
    ]);
  } finally {
    await db.close();
  }
});
