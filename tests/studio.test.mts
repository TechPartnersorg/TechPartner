import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { BRANDING_ASSETS } from "@/config/branding";
import {
  buildMailtoHref,
  buildWhatsAppHref,
  formatWhatsAppDisplay,
  normalizeSiteUrl,
  studioConfig,
} from "@/config/studio";
import { CATEGORY_MAP, WEBSITE_CATEGORIES } from "@/data/categories";
import {
  ADDITIONAL_SERVICES,
  DEVELOPMENT_MODELS,
  MAINTENANCE_PLANS,
} from "@/data/services";
import { WEBSITES } from "@/data/websites";
import {
  filterAndSortWebsites,
  formatINR,
  formatWebsitePrice,
  getPricingTierForPrice,
} from "@/lib/catalog";
import { formatInquirySummary, resolveInquiryContext } from "@/lib/contact";
import { buildInquiryEmailContent, sendInquiryEmail } from "@/lib/email";
import {
  calculateAuthoritativeQuote,
  PricingValidationError,
} from "@/lib/pricing-engine";
import { getPricingCatalogContext } from "@/lib/server-data";
import type { CategorySlug, Website } from "@/types/studio";

const EXPECTED_CATEGORY_PRICING: Record<
  CategorySlug,
  [number, number, number]
> = {
  business: [12000, 25000, 45000],
  corporate: [20000, 45000, 85000],
  portfolio: [8000, 18000, 35000],
  agency: [15000, 35000, 65000],
  ecommerce: [30000, 65000, 150000],
  restaurant: [12000, 25000, 50000],
  hotel: [25000, 55000, 120000],
  "real-estate": [25000, 60000, 150000],
  saas: [30000, 75000, 200000],
  startup: [12000, 30000, 65000],
  education: [20000, 45000, 100000],
  healthcare: [15000, 35000, 75000],
  finance: [25000, 60000, 150000],
  "landing-page": [5000, 12000, 25000],
  event: [10000, 25000, 55000],
  personal: [5000, 12000, 25000],
  "blog-magazine": [12000, 30000, 70000],
  creative: [25000, 60000, 150000],
  other: [15000, 40000, 100000],
};

test("formatINR and formatWebsitePrice use Indian numbering and ₹", () => {
  assert.equal(formatINR(999), "₹999");
  assert.equal(formatINR(4999), "₹4,999");
  assert.equal(formatINR(12000), "₹12,000");
  assert.equal(formatINR(150000), "₹1,50,000");
  assert.equal(formatINR(200000), "₹2,00,000");
  assert.equal(formatWebsitePrice(null), "Contact for pricing");
  assert.equal(formatWebsitePrice(25000), "₹25,000");
});

test("getPricingTierForPrice maps INR ranges consistently", () => {
  assert.equal(getPricingTierForPrice(null), "custom");
  assert.equal(getPricingTierForPrice(5000), "under-15k");
  assert.equal(getPricingTierForPrice(14999), "under-15k");
  assert.equal(getPricingTierForPrice(15000), "15k-25k");
  assert.equal(getPricingTierForPrice(25000), "15k-25k");
  assert.equal(getPricingTierForPrice(30000), "above-25k");
});

test("all 19 categories and 57 package prices match specification", () => {
  assert.equal(WEBSITE_CATEGORIES.length, 19);

  for (const category of WEBSITE_CATEGORIES) {
    const expected = EXPECTED_CATEGORY_PRICING[category.slug];
    assert.ok(expected, `Missing expected pricing for ${category.slug}`);
    assert.equal(category.packages.length, 3);
    assert.ok(category.services.length >= 3);

    assert.equal(category.pricing.basic, expected[0]);
    assert.equal(category.pricing.professional, expected[1]);
    assert.equal(category.pricing.premium, expected[2]);

    assert.equal(category.packages[0].price, expected[0]);
    assert.equal(category.packages[1].price, expected[1]);
    assert.equal(category.packages[2].price, expected[2]);

    assert.equal(category.packages[0].priceLabel, formatINR(expected[0]));
    assert.equal(category.packages[1].priceLabel, formatINR(expected[1]));
    assert.equal(category.packages[2].priceLabel, formatINR(expected[2]));
  }
});

test("websites catalog includes only user projects and supports custom app showcases", () => {
  assert.equal(WEBSITES.length, 3);

  const pricedWebsites = WEBSITES.filter((site) => site.price !== null);
  assert.equal(pricedWebsites.length, 0);

  const advocateApp = WEBSITES.find(
    (site) => site.slug === "advocates-management-application"
  );
  assert.ok(advocateApp, "Advocates Management Application should exist in WEBSITES");
  assert.equal(advocateApp.categoryLabel, "Legal Technology / Advocate Management");
  assert.equal(advocateApp.price, null);
  assert.equal(advocateApp.notForSale, undefined);
  assert.equal(advocateApp.pricingTier, "custom");
  assert.equal(advocateApp.packages.length, 0);
  assert.equal(advocateApp.demoUrl, "https://legal24-kvw8.vercel.app/");
  assert.equal(advocateApp.featured, true);
  assert.equal(advocateApp.gallery.length, 15);
  assert.ok((advocateApp.applicationModules?.length ?? 0) >= 6);
  assert.ok((advocateApp.keyBenefits?.length ?? 0) >= 4);

  const pjEssence = WEBSITES.find((site) => site.slug === "pj-essence");
  assert.ok(pjEssence, "PJ Essence progress showcase should exist in WEBSITES");
  assert.equal(pjEssence.notForSale, true);
  assert.equal(pjEssence.saleStatus, "in_progress");
  assert.equal(pjEssence.featured, true);
  assert.equal(pjEssence.availability, "Active Client Build · In Progress");
  assert.equal(pjEssence.price, null);
  assert.equal(pjEssence.packages.length, 0);
  assert.equal(pjEssence.demoUrl, "https://pj-essence.vercel.app/");
  assert.equal(pjEssence.gallery.length, 6);
  assert.ok((pjEssence.applicationModules?.length ?? 0) >= 4);
  assert.ok((pjEssence.keyBenefits?.length ?? 0) >= 4);

  const vigneshPortfolio = WEBSITES.find(
    (site) => site.slug === "vignesh-career-portfolio"
  );
  assert.ok(
    vigneshPortfolio,
    "Vignesh S Engineering Portfolio should exist in WEBSITES"
  );
  assert.equal(vigneshPortfolio.category, "portfolio");
  assert.equal(vigneshPortfolio.notForSale, true);
  assert.equal(vigneshPortfolio.saleStatus, "sold");
  assert.equal(vigneshPortfolio.featured, true);
  assert.equal(vigneshPortfolio.availability, "Sold · Delivered Portfolio");
  assert.equal(vigneshPortfolio.price, null);
  assert.equal(vigneshPortfolio.packages.length, 0);
  assert.equal(
    vigneshPortfolio.demoUrl,
    "https://vigneshsl.github.io/vigneshcareer/"
  );
  assert.equal(vigneshPortfolio.gallery.length, 4);
  assert.ok((vigneshPortfolio.applicationModules?.length ?? 0) >= 4);
  assert.ok((vigneshPortfolio.keyBenefits?.length ?? 0) >= 4);
});

test("add-ons, maintenance plans, and development models match INR specs", () => {
  assert.equal(DEVELOPMENT_MODELS.length, 2);
  assert.equal(DEVELOPMENT_MODELS[0].startingPrice, 4999);
  assert.equal(DEVELOPMENT_MODELS[1].startingPrice, 4000);

  const contentWriting = ADDITIONAL_SERVICES.find(
    (item) => item.id === "content-writing"
  );
  assert.equal(contentWriting?.startingPrice, 500);
  assert.equal(contentWriting?.unit, "per page");

  assert.ok(MAINTENANCE_PLANS.length >= 3);
  assert.equal(MAINTENANCE_PLANS[0].monthlyPrice, 999);
});

test("filterAndSortWebsites handles spaces, accents, multi-word queries, special chars, and empty states", () => {
  const saasResults = filterAndSortWebsites(WEBSITES, {
    query: "saas",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(saasResults.length, 1);
  assert.equal(saasResults[0].slug, "advocates-management-application");

  // Spacing & case-insensitive search
  const pjResults = filterAndSortWebsites(WEBSITES, {
    query: "  pj   essence ",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(pjResults.length, 1);
  assert.equal(pjResults[0].slug, "pj-essence");

  // Multi-word non-contiguous query across title + category
  const multiWord = filterAndSortWebsites(WEBSITES, {
    query: "pj   perfumery",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(multiWord.length, 1);
  assert.equal(multiWord[0].slug, "pj-essence");

  // Special characters safely handled
  const specialChars = filterAndSortWebsites(WEBSITES, {
    query: "client / portal!?",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(specialChars.length, 1);
  assert.equal(specialChars[0].slug, "advocates-management-application");

  // Empty results cleanly returned
  const noMatch = filterAndSortWebsites(WEBSITES, {
    query: "nonexistentxyz123",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(noMatch.length, 0);

  const priceAsc = filterAndSortWebsites(
    [
      ...WEBSITES,
      {
        ...WEBSITES[0],
        id: "sample-priced",
        slug: "sample-priced",
        price: 5000,
        pricingTier: "under-15k",
      },
    ],
    {
      query: "",
      category: "all",
      technology: "all",
      pricing: "all",
      sort: "price-asc",
    }
  );
  assert.equal(priceAsc[0].price, 5000);
  assert.equal(priceAsc[priceAsc.length - 1].price, null);

  const advocateSearch = filterAndSortWebsites(WEBSITES, {
    query: "legal advocate",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(advocateSearch.length, 1);
  assert.equal(advocateSearch[0].slug, "advocates-management-application");

  const vigneshSearch = filterAndSortWebsites(WEBSITES, {
    query: "vignesh portfolio",
    category: "portfolio",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(vigneshSearch.length, 1);
  assert.equal(vigneshSearch[0].slug, "vignesh-career-portfolio");
});

test("resolveInquiryContext validates inputs and prevents arbitrary query spoofing", () => {
  const validContext = resolveInquiryContext({
    category: "business",
    packageName: "Professional",
    addons: "ai-integration,content-writing,non-existent-addon",
    pages: "4",
  });
  assert.equal(validContext.initialValues.categorySlug, "Business");
  assert.equal(validContext.initialValues.packageName, "Professional");
  // Business Professional (25,000) + AI Integration (4,500) + 4 pages * 500 (2,000) = 31,500
  assert.equal(validContext.initialValues.estimatedTotal, "₹31,500");
  assert.equal(validContext.initialValues.budget, "₹15,000 – ₹45,000");

  const legacyAliasContext = resolveInquiryContext({
    category: "business",
    packageName: "Professional",
    addons: "ai-chatbot,content-writing",
    pages: "4",
  });
  assert.equal(legacyAliasContext.initialValues.estimatedTotal, "₹31,500");

  const spoofedContext = resolveInquiryContext({
    website: "fake-injected-website",
    category: "non-existent",
    packageName: "Custom Free Hack",
    projectType: "Malicious Type",
  });
  assert.equal(spoofedContext.initialValues.websiteSlug, "");
  assert.equal(spoofedContext.initialValues.categorySlug, "");
  assert.equal(spoofedContext.initialValues.packageName, "");
  assert.equal(spoofedContext.initialValues.projectType, "Custom Website Development");
  assert.equal(spoofedContext.initialValues.budget, "₹15,000 – ₹45,000");
  assert.equal(spoofedContext.initialValues.message, "");

  const advocateContext = resolveInquiryContext({
    website: "advocates-management-application",
  });
  assert.equal(
    advocateContext.initialValues.websiteSlug,
    "Advocates Management Application"
  );
  assert.equal(advocateContext.initialValues.projectType, "Web & Mobile Applications");
  assert.equal(advocateContext.initialValues.budget, "Let's discuss scope");
  assert.equal(advocateContext.initialValues.estimatedTotal, undefined);

  const pjEssenceContext = resolveInquiryContext({
    website: "pj-essence",
  });
  assert.equal(pjEssenceContext.initialValues.websiteSlug, "PJ Essence");
  assert.equal(pjEssenceContext.initialValues.projectType, "E-commerce Storefront");
  assert.equal(pjEssenceContext.initialValues.budget, "Let's discuss scope");
  assert.equal(pjEssenceContext.initialValues.estimatedTotal, undefined);
  assert.ok(pjEssenceContext.initialValues.message.includes("progress showcase"));

  const vigneshContext = resolveInquiryContext({
    website: "vignesh-career-portfolio",
  });
  assert.equal(
    vigneshContext.initialValues.websiteSlug,
    "Vignesh S — Engineering Portfolio"
  );
  assert.equal(
    vigneshContext.initialValues.projectType,
    "Custom Website Development"
  );
  assert.equal(vigneshContext.initialValues.budget, "Let's discuss scope");
  assert.equal(vigneshContext.initialValues.estimatedTotal, undefined);
  assert.ok(vigneshContext.initialValues.message.includes("case study"));
});

test("URL, mailto, WhatsApp, and inquiry summary helpers format safely", () => {
  assert.equal(
    normalizeSiteUrl("https://studio.example.com/"),
    "https://studio.example.com"
  );
  assert.equal(
    normalizeSiteUrl("not-a-valid-url"),
    "https://techpartners.vercel.app"
  );
  assert.equal(
    normalizeSiteUrl("javascript:alert(1)"),
    "https://techpartners.vercel.app"
  );

  const mailto = buildMailtoHref({
    subject: "Hello World",
    body: "Line one\nLine two",
  });
  assert.ok(mailto.includes("subject=Hello%20World"));
  assert.ok(!mailto.includes("+"));

  const wa = buildWhatsAppHref("Test inquiry");
  assert.ok(wa.includes("text=Test%20inquiry"));
  assert.equal(formatWhatsAppDisplay("917092264160"), "+91 7092 26 4160");
  assert.equal(formatWhatsAppDisplay("7092264160"), "7092 26 4160");
  assert.equal(studioConfig.contact.email, "techpartner.support@gmail.com");
  assert.equal(studioConfig.contact.whatsappNumber, "917092264160");

  const summary = formatInquirySummary({
    name: "Priya",
    email: "priya@example.com",
    projectType: "Custom Website Development",
    budget: "₹15,000 – ₹45,000",
    categorySlug: "Business",
    packageName: "Professional",
    estimatedTotal: "₹25,000",
    message: "Need a corporate site.",
  });
  assert.ok(summary.includes("Selected Category: Business"));
  assert.ok(summary.includes("Estimated Development Scope: ₹25,000"));
});

test("buildInquiryEmailContent escapes HTML safely and sendInquiryEmail skips when unconfigured", async () => {
  const rendered = buildInquiryEmailContent({
    inquiryId: "TP-INQ-TEST01",
    createdAt: "2026-12-09T09:30:00.000Z",
    name: "Asha <script>alert(1)</script>",
    email: "asha@example.com",
    phone: "+91 9876543210",
    projectType: "Custom Website Development",
    budgetRange: "₹15,000 – ₹45,000",
    technologyPreferences: ["Next.js", "PostgreSQL"],
    message: "Goals: Lead capture & <b>fast speed</b>",
  });

  assert.ok(rendered.subject.includes("TP-INQ-TEST01"));
  assert.ok(!rendered.html.includes("<script>"));
  assert.ok(rendered.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(rendered.text.includes("Asha <script>alert(1)</script>"));

  const skippedResult = await sendInquiryEmail(
    {
      inquiryId: "TP-INQ-SKIP",
      createdAt: "2026-12-09T09:30:00.000Z",
      name: "Test User",
      email: "test@example.com",
      projectType: "Custom Website Development",
      budgetRange: "₹4,000 – ₹15,000",
      message: "Test skipped send without key",
    },
    { apiKey: "" }
  );
  assert.equal(skippedResult.sent, false);
  assert.equal(skippedResult.skipped, true);
});

test("branding assets exist on disk and match TechPartners identity", () => {
  assert.equal(studioConfig.name, "TechPartners");

  const assetPaths = [
    ...Object.values(BRANDING_ASSETS.logo),
    ...Object.values(BRANDING_ASSETS.icons),
    ...Object.values(BRANDING_ASSETS.metadata),
  ];

  for (const relUrl of assetPaths) {
    const filePath = path.join(process.cwd(), "public", relUrl.replace(/^\//, ""));
    assert.ok(existsSync(filePath), `Missing branding asset: ${filePath}`);
  }
});

test("dynamic pricing engine calculates custom, page-based, and deduplicated ready-made quotes", () => {
  const ctx = getPricingCatalogContext();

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
  assert.equal(custom6.oneTimeTotal, 15000);
  assert.equal(custom6.recurringMonthlyTotal, 999);

  const sampleReadyMadeSite: Website = {
    ...WEBSITES[0],
    id: "test-ready-made-store",
    slug: "test-ready-made-store",
    name: "Test Ready-Made Store",
    category: "ecommerce",
    categoryLabel: "E-commerce",
    price: CATEGORY_MAP.ecommerce.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.ecommerce.pricing.basic),
    packages: CATEGORY_MAP.ecommerce.packages,
    technicalInventory: {
      includedPages: 6,
      frontendStack: ["Next.js", "React", "TypeScript"],
      backendStack: ["Node.js"],
      database: "PostgreSQL",
      authentication: false,
      adminFunctionality: false,
      paymentIntegration: false,
      whatsappIntegration: true,
      apiIntegrations: [],
      deploymentRequirements: "Node.js 20+",
      includedServices: [],
      optionalUpgrades: [],
    },
    featureInventory: [
      { featureSlug: "product-management", status: "included" },
      { featureSlug: "whatsapp-integration", status: "included" },
      { featureSlug: "payment-gateway", status: "optional_upgrade" },
    ],
  };

  const readyMade = calculateAuthoritativeQuote(
    {
      projectMode: "ready_made",
      websiteSlug: "test-ready-made-store",
      requestedPages: 6,
      selectedFeatureSlugs: [
        "whatsapp-integration",
        "product-management",
        "payment-gateway",
      ],
      maintenancePlanId: "maint-annual-essential",
      discountCode: "LAUNCH10",
    },
    {
      ...ctx,
      websites: [sampleReadyMadeSite],
    }
  );
  const whatsappItem = readyMade.lineItems.find(
    (item) => item.referenceId === "whatsapp-integration"
  );
  assert.equal(whatsappItem?.includedInBase, true);
  assert.equal(whatsappItem?.totalPrice, 0);
  assert.equal(readyMade.oneTimeSubtotal, 32500);
  assert.equal(readyMade.oneTimeDiscount, 3250);
  assert.equal(readyMade.oneTimeTotal, 29250);
  assert.equal(readyMade.recurringAnnualTotal, 9999);

  assert.throws(
    () =>
      calculateAuthoritativeQuote(
        {
          projectMode: "ready_made",
          websiteSlug: "maison-elan",
        },
        ctx
      ),
    PricingValidationError
  );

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
});
