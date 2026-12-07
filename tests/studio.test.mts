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
import {
  calculateAuthoritativeQuote,
  PricingValidationError,
} from "@/lib/pricing-engine";
import { getPricingCatalogContext } from "@/lib/server-data";
import type { CategorySlug } from "@/types/studio";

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

test("websites catalog derives pricing from central category definitions", () => {
  assert.equal(WEBSITES.length, 10);
  for (const site of WEBSITES) {
    const cat = CATEGORY_MAP[site.category];
    assert.equal(site.price, cat.pricing.basic);
    assert.equal(site.pricingTier, getPricingTierForPrice(site.price));
    assert.equal(site.packages.length, 3);
    assert.equal(site.packages[0].price, cat.pricing.basic);
    assert.equal(site.packages[1].price, cat.pricing.professional);
    assert.equal(site.packages[2].price, cat.pricing.premium);
  }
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
  assert.equal(saasResults[0].slug, "vespera-cloud");

  // Accent-insensitive & punctuation-insensitive search
  const elanResults = filterAndSortWebsites(WEBSITES, {
    query: "maison elan",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(elanResults.length, 1);
  assert.equal(elanResults[0].slug, "maison-elan");

  // Multi-word non-contiguous query across title + category
  const multiWord = filterAndSortWebsites(WEBSITES, {
    query: "aurelia   restaurant",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(multiWord.length, 1);
  assert.equal(multiWord[0].slug, "aurelia-dining");

  // Special characters safely handled
  const specialChars = filterAndSortWebsites(WEBSITES, {
    query: "next.js / tailwind!?",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(specialChars.length, 10);

  // Empty results cleanly returned
  const noMatch = filterAndSortWebsites(WEBSITES, {
    query: "nonexistentxyz123",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "featured",
  });
  assert.equal(noMatch.length, 0);

  const priceAsc = filterAndSortWebsites(WEBSITES, {
    query: "",
    category: "all",
    technology: "all",
    pricing: "all",
    sort: "price-asc",
  });
  assert.equal(priceAsc[0].price, 5000);
  assert.equal(priceAsc[priceAsc.length - 1].price, 30000);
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
  assert.equal(spoofedContext.initialValues.message, "");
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
  assert.equal(studioConfig.contact.email, "techpartners.support@gmail.com");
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
          projectMode: "custom",
          selectedFeatureSlugs: ["non-existent-hack"],
        },
        ctx
      ),
    PricingValidationError
  );
});
