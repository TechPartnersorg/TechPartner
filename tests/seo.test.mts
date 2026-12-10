import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import {
  buildBlogPostMetadata,
  buildCoreMetadata,
  buildServiceMetadata,
  buildWebsiteDetailMetadata,
  CORE_PAGE_SEO,
  getAllSeoEntries,
} from "@/config/seo";
import { studioConfig } from "@/config/studio";
import { BLOG_POSTS } from "@/data/blog";
import { STUDIO_SERVICES } from "@/data/catalog";
import { SERVICE_SEO_DETAILS } from "@/data/service-seo";
import { WEBSITES } from "@/data/websites";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildOrganizationJsonLd,
  buildServiceCatalogJsonLd,
  buildServiceJsonLd,
  buildWebsiteJsonLd,
  buildWebsiteShowcaseJsonLd,
} from "@/lib/seo-schema";

test("all 15 studio services have matching SEO detail pages and all 10 blog posts exist", () => {
  assert.equal(SERVICE_SEO_DETAILS.length, 15);
  assert.equal(BLOG_POSTS.length, 10);

  const serviceSlugs = new Set(STUDIO_SERVICES.map((s) => s.slug));
  for (const detail of SERVICE_SEO_DETAILS) {
    assert.ok(
      serviceSlugs.has(detail.slug),
      `Unexpected service SEO slug: ${detail.slug}`
    );
    assert.ok(detail.faqs.length >= 2, `Missing FAQs for service: ${detail.slug}`);
    assert.ok(detail.problemsSolved.length >= 2);
    assert.ok(detail.benefits.length >= 2);
    assert.ok(detail.workflow.length >= 3);
  }
});

test("every route has unique SEO title, unique description, valid canonical, and H1", () => {
  const entries = getAllSeoEntries();
  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();
  const seenCanonicals = new Set<string>();

  for (const entry of entries) {
    assert.ok(entry.title.trim().length >= 10, `Title too short: ${entry.routeKey}`);
    assert.ok(
      entry.description.trim().length >= 50,
      `Description too short: ${entry.routeKey}`
    );
    assert.ok(entry.h1.trim().length >= 5, `Missing H1: ${entry.routeKey}`);
    assert.ok(
      entry.primaryKeyword.trim().length >= 3,
      `Missing primary keyword: ${entry.routeKey}`
    );
    assert.ok(
      entry.secondaryKeywords.length >= 1,
      `Missing secondary keywords: ${entry.routeKey}`
    );
    assert.ok(
      entry.canonicalPath.startsWith("/"),
      `Invalid canonical path: ${entry.canonicalPath}`
    );

    const normalizedTitle = entry.title.toLowerCase();
    const normalizedDesc = entry.description.toLowerCase();
    assert.ok(
      !seenTitles.has(normalizedTitle),
      `Duplicate SEO title detected: ${entry.title}`
    );
    assert.ok(
      !seenDescriptions.has(normalizedDesc),
      `Duplicate meta description detected: ${entry.routeKey}`
    );
    assert.ok(
      !seenCanonicals.has(entry.canonicalPath),
      `Duplicate canonical path detected: ${entry.canonicalPath}`
    );

    seenTitles.add(normalizedTitle);
    seenDescriptions.add(normalizedDesc);
    seenCanonicals.add(entry.canonicalPath);
  }

  for (const website of WEBSITES) {
    const meta = buildWebsiteDetailMetadata(website);
    const titleStr = typeof meta.title === "string" ? meta.title : "";
    const descStr = meta.description ?? "";
    assert.ok(titleStr.length >= 10);
    assert.ok(descStr.length >= 40);
    assert.ok(!seenTitles.has(titleStr.toLowerCase()));
    assert.ok(!seenDescriptions.has(descStr.toLowerCase()));
    seenTitles.add(titleStr.toLowerCase());
    seenDescriptions.add(descStr.toLowerCase());
  }
});

test("metadata builders omit deprecated meta keywords and provide valid canonicals", () => {
  const homeMeta = buildCoreMetadata("home");
  assert.equal("keywords" in homeMeta, false);
  assert.equal(homeMeta.alternates?.canonical, "/");

  const serviceMeta = buildServiceMetadata(SERVICE_SEO_DETAILS[0]);
  assert.equal("keywords" in serviceMeta, false);
  assert.equal(
    serviceMeta.alternates?.canonical,
    `/services/${SERVICE_SEO_DETAILS[0].slug}`
  );

  const blogMeta = buildBlogPostMetadata(BLOG_POSTS[0]);
  assert.equal("keywords" in blogMeta, false);
  assert.equal(blogMeta.alternates?.canonical, `/blog/${BLOG_POSTS[0].slug}`);

  assert.equal(homeMeta.openGraph?.siteName, "TechPartners");
  assert.equal(homeMeta.openGraph?.url, "https://www.techpartners.in");
  assert.equal(
    (homeMeta.openGraph as { type?: string } | undefined)?.type,
    "website"
  );
  assert.equal(
    (homeMeta.twitter as { card?: string } | undefined)?.card,
    "summary_large_image"
  );
  const aboutMeta = buildCoreMetadata("about");
  assert.equal("images" in (homeMeta.openGraph ?? {}), false);
  assert.ok(Array.isArray(aboutMeta.openGraph?.images));
  assert.ok(Array.isArray(serviceMeta.openGraph?.images));
});

test("internal links across SEO entries, services, and blog posts resolve to valid routes", () => {
  const validPaths = new Set<string>([
    ...Object.values(CORE_PAGE_SEO).map((e) => e.canonicalPath),
    ...SERVICE_SEO_DETAILS.map((s) => `/services/${s.slug}`),
    ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
    ...WEBSITES.map((w) => `/websites/${w.slug}`),
  ]);

  for (const entry of getAllSeoEntries()) {
    for (const link of entry.internalLinks) {
      const basePath = link.href.split("#")[0].split("?")[0] || "/";
      assert.ok(
        validPaths.has(basePath),
        `Broken internal SEO link "${link.href}" in ${entry.routeKey}`
      );
    }
  }
});

test("all website preview images and gallery assets exist and have descriptive ALT text", () => {
  for (const site of WEBSITES) {
    const mainImgPath = path.join(process.cwd(), "public", site.image.replace(/^\//, ""));
    assert.ok(existsSync(mainImgPath), `Missing website image: ${mainImgPath}`);

    for (const shot of site.gallery) {
      assert.ok(
        shot.alt.trim().length >= 15,
        `Gallery image ALT too short for ${site.slug}/${shot.id}`
      );
      const shotPath = path.join(process.cwd(), "public", shot.src.replace(/^\//, ""));
      assert.ok(existsSync(shotPath), `Missing gallery image: ${shotPath}`);
    }
  }
});

test("robots.txt and sitemap.xml cover all public routes and block private APIs", () => {
  const robotsConfig = robots();
  assert.equal(robotsConfig.sitemap, "https://www.techpartners.in/sitemap.xml");
  const rules = Array.isArray(robotsConfig.rules)
    ? robotsConfig.rules
    : [robotsConfig.rules];
  assert.ok(rules.some((r) => String(r.allow).includes("/")));
  assert.ok(rules.some((r) => String(r.userAgent).includes("OAI-SearchBot")));
  assert.ok(rules.some((r) => String(r.userAgent).includes("Googlebot")));
  assert.ok(rules.some((r) => String(r.userAgent).includes("Bingbot")));
  for (const blocked of ["/api/", "/admin/", "/dashboard/", "/auth/", "/login/"]) {
    assert.ok(
      rules.some((r) => String(r.disallow).includes(blocked)),
      `Expected robots.txt to disallow ${blocked}`
    );
  }

  const sitemapEntries = sitemap();
  const urls = sitemapEntries.map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length, "Sitemap contains duplicate URLs");

  // 8 core + 15 services + 3 active projects + 10 blog posts = 36 URLs
  assert.equal(
    urls.length,
    8 + SERVICE_SEO_DETAILS.length + WEBSITES.length + BLOG_POSTS.length
  );
  assert.equal(studioConfig.siteUrl, "https://www.techpartners.in");
  for (const entry of sitemapEntries) {
    assert.ok(
      entry.url === "https://www.techpartners.in" ||
        entry.url.startsWith("https://www.techpartners.in/"),
      `Unexpected sitemap domain/protocol: ${entry.url}`
    );
    assert.ok(
      entry.lastModified instanceof Date && !Number.isNaN(entry.lastModified.getTime()),
      `Invalid lastModified date for ${entry.url}`
    );
    assert.ok(
      !entry.url.includes("/api/") &&
        !entry.url.includes("/admin") &&
        !entry.url.includes("/login") &&
        !entry.url.includes("/auth") &&
        !entry.url.includes("/dashboard") &&
        !entry.url.endsWith("/portfolio"),
      `Excluded route leaked into sitemap: ${entry.url}`
    );
  }
  assert.ok(urls.includes(`${studioConfig.siteUrl}/services/website-design`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/services/mobile-app-development`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/services/website-redesign`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/services/clothing-fashion-websites`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/services/boutique-websites`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/services/affordable-small-business-websites`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/services/startup-websites`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/blog/website-development-cost-in-india`));
  assert.ok(urls.includes(`${studioConfig.siteUrl}/websites/advocates-management-application`));
});

test("JSON-LD builders output valid schema without fabricated LocalBusiness addresses", () => {
  const org = buildOrganizationJsonLd();
  assert.equal(org["@type"], "Organization");
  assert.equal("streetAddress" in org, false);

  const site = buildWebsiteJsonLd();
  assert.equal(site["@type"], "WebSite");

  const breadcrumbs = buildBreadcrumbJsonLd([
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
  ]);
  assert.equal(breadcrumbs["@type"], "BreadcrumbList");

  const serviceCatalog = buildServiceCatalogJsonLd(STUDIO_SERVICES);
  assert.equal(serviceCatalog["@type"], "Service");

  const serviceDetail = buildServiceJsonLd(
    SERVICE_SEO_DETAILS[0],
    STUDIO_SERVICES[0].title
  );
  assert.equal(serviceDetail["@type"], "Service");

  // Unpriced customizable showcase uses Service (no invalid Product without offers)
  const customShowcase = buildWebsiteShowcaseJsonLd(WEBSITES[0]);
  assert.equal(customShowcase["@type"], "Service");
  assert.equal("offers" in customShowcase, false);

  // Not-for-sale client showcases use CreativeWork
  for (const site of WEBSITES.filter((w) => w.notForSale)) {
    const work = buildWebsiteShowcaseJsonLd(site);
    assert.equal(work["@type"], "CreativeWork");
  }

  // Genuine priced product includes Product + valid INR offers
  const pricedProduct = buildWebsiteShowcaseJsonLd({
    ...WEBSITES[0],
    price: 25000,
    notForSale: false,
  });
  assert.equal(pricedProduct["@type"], "Product");
  assert.ok("offers" in pricedProduct && pricedProduct.offers);

  const faq = buildFaqJsonLd(SERVICE_SEO_DETAILS[0].faqs);
  assert.equal(faq?.["@type"], "FAQPage");

  const post = buildBlogPostingJsonLd(BLOG_POSTS[0]);
  assert.equal(post["@type"], "BlogPosting");
});

test("primary favicon and apple touch icon are valid square PNGs and unblocked by robots.txt", () => {
  const faviconPath = path.join(process.cwd(), "public", "favicon.png");
  const appleIconPath = path.join(process.cwd(), "public", "apple-touch-icon.png");

  assert.ok(existsSync(faviconPath), "Missing public/favicon.png");
  assert.ok(existsSync(appleIconPath), "Missing public/apple-touch-icon.png");

  // Ensure no conflicting Next.js file-convention icons shadow /favicon.png
  for (const conflicting of [
    "src/app/favicon.ico",
    "src/app/icon.png",
    "src/app/apple-icon.png",
  ]) {
    assert.equal(
      existsSync(path.join(process.cwd(), conflicting)),
      false,
      `Conflicting app icon still exists: ${conflicting}`
    );
  }

  const parsePngSize = (filePath: string) => {
    const buf = readFileSync(filePath);
    assert.equal(
      buf.subarray(0, 8).toString("hex"),
      "89504e470d0a1a0a",
      `Invalid PNG signature: ${filePath}`
    );
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  };

  const faviconSize = parsePngSize(faviconPath);
  assert.equal(faviconSize.width, faviconSize.height, "Favicon must be 1:1 square");
  assert.ok(faviconSize.width >= 96, "Favicon must be at least 96x96");

  const appleSize = parsePngSize(appleIconPath);
  assert.equal(appleSize.width, appleSize.height, "Apple touch icon must be square");
  assert.ok(appleSize.width >= 180, "Apple touch icon must be at least 180x180");

  const robotsRules = robots().rules;
  const rules = Array.isArray(robotsRules) ? robotsRules : [robotsRules];
  for (const rule of rules) {
    const disallowed = Array.isArray(rule.disallow)
      ? rule.disallow
      : rule.disallow
        ? [rule.disallow]
        : [];
    assert.equal(
      disallowed.some((p) => p === "/favicon.png" || p === "/apple-touch-icon.png"),
      false
    );
  }

  const org = buildOrganizationJsonLd();
  assert.deepEqual(org.logo, {
    "@type": "ImageObject",
    url: `${studioConfig.siteUrl}/branding/icons/app-icon-dark.png`,
  });
});
