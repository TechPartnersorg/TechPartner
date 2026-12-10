import type { Metadata } from "next";
import { studioConfig } from "@/config/studio";
import { BLOG_POSTS } from "@/data/blog";
import { SERVICE_SEO_DETAILS } from "@/data/service-seo";
import { formatWebsitePrice } from "@/lib/catalog";
import type { BlogPost, SeoKeywordEntry, ServiceSeoDetail, Website } from "@/types/studio";

export const CORE_PAGE_SEO: Record<string, SeoKeywordEntry> = {
  home: {
    routeKey: "home",
    canonicalPath: "/",
    primaryKeyword: "Website development company in India",
    secondaryKeywords: [
      "Website design company in India",
      "Web development company India",
      "Website development services India",
      "Custom website development company",
      "Professional website developers India",
      "Business website development",
    ],
    longTailKeywords: [
      "Custom website development company for startups and small businesses in India",
      "Full-stack website design and web application development India",
      "Ready-made business website customization starting ₹4999",
    ],
    searchIntent: "commercial",
    title: "Website Development & Design Company in India",
    description:
      "TechPartners is a website development and UI/UX design company in India building business websites, e-commerce stores, custom web & mobile apps, and maintenance plans.",
    h1: "Build Something Exceptional.",
    supportingH2s: [
      "Every website treated like a flagship product.",
      "Featured Studio Projects",
      "Curated across 19 disciplines.",
      "Custom website design & engineering.",
      "Crafted with engineering rigor and design restraint.",
    ],
    internalLinks: [
      { label: "Explore Websites", href: "/websites" },
      { label: "Custom Development Services", href: "/services" },
      { label: "Business Website Development", href: "/services/business-websites" },
      { label: "E-Commerce Development", href: "/services/ecommerce" },
      { label: "Custom Web Applications", href: "/services/web-applications" },
      { label: "Mobile App Development", href: "/services/mobile-app-development" },
      { label: "UI/UX Design", href: "/services/website-design" },
      { label: "Website Redesign", href: "/services/website-redesign" },
      { label: "Website Maintenance", href: "/services/maintenance" },
      { label: "Insights & Guides", href: "/blog" },
      { label: "About TechPartners", href: "/about" },
      { label: "Start a Project", href: "/contact" },
    ],
    ogTitle: `${studioConfig.name} — Website Development & Design Company in India`,
    ogDescription:
      "Business websites, e-commerce storefronts, custom web and mobile applications, UI/UX design, website redesign, and maintenance services for businesses across India.",
    schemaType: "WebSite",
  },
  websites: {
    routeKey: "websites",
    canonicalPath: "/websites",
    primaryKeyword: "Ready-made website",
    secondaryKeywords: [
      "Prebuilt website templates",
      "Affordable website packages",
      "Website template customization",
      "Business website customization",
      "E-commerce website design services",
    ],
    longTailKeywords: [
      "Ready-made websites starting ₹4999 with custom branding in India",
      "Industry website packages across 19 categories",
    ],
    searchIntent: "transactional",
    title: "Ready-Made Website Showroom & Packages (From ₹4,999)",
    description:
      "Browse ready-made websites and customizable editions across 19 categories in India. Filter by stack or INR package tier starting ₹4,999.",
    h1: "Ready-made websites built for immediate polish.",
    supportingH2s: [
      "Browse ready-made website editions by industry",
      "Included capabilities and transparent INR pricing",
    ],
    internalLinks: [
      { label: "Compare Custom Services", href: "/services" },
      { label: "Custom vs Ready-Made Guide", href: "/blog/custom-website-vs-ready-made-website" },
      { label: "Request Customization", href: "/contact" },
    ],
    ogTitle: `Website Marketplace & Ready-Made Catalog | ${studioConfig.name}`,
    ogDescription:
      "Explore production-engineered ready-made websites across restaurant, e-commerce, SaaS, corporate, real estate, and healthcare categories.",
    schemaType: "CollectionPage",
  },
  services: {
    routeKey: "services",
    canonicalPath: "/services",
    primaryKeyword: "Website development services",
    secondaryKeywords: [
      "Custom website development",
      "Website design company",
      "E-commerce website development",
      "API integration services",
      "Website maintenance plans",
    ],
    longTailKeywords: [
      "Website development cost calculator and custom packages in India",
      "Monthly and annual website maintenance plans starting ₹999",
    ],
    searchIntent: "commercial",
    title: "Web, App, UI/UX, Redesign & Maintenance Services",
    description:
      "Explore TechPartners custom development services in India: business websites, e-commerce stores, custom web & mobile apps, UI/UX design, website redesign, and maintenance.",
    h1: "Websites engineered from first principles.",
    supportingH2s: [
      "Technology chosen around your requirements.",
      "Ready-made customization or custom engineering.",
      "Configure pages, features, and server-verified pricing.",
      "Ongoing care plans, monthly, annual & custom.",
      "From initial conversation to production launch.",
    ],
    internalLinks: [
      { label: "Business Websites", href: "/services/business-websites" },
      { label: "E-Commerce Development", href: "/services/ecommerce" },
      { label: "Custom Web Applications", href: "/services/web-applications" },
      { label: "Mobile App Development", href: "/services/mobile-app-development" },
      { label: "UI/UX & Website Design", href: "/services/website-design" },
      { label: "Website Redesign", href: "/services/website-redesign" },
      { label: "Website Maintenance", href: "/services/maintenance" },
    ],
    ogTitle: `Custom Website & Software Development Services | ${studioConfig.name}`,
    ogDescription:
      "Bespoke website design, full-stack web & mobile apps, payment/API/AI integrations, and transparent INR pricing configurator.",
    schemaType: "Service",
  },
  about: {
    routeKey: "about",
    canonicalPath: "/about",
    primaryKeyword: "Web development company in India",
    secondaryKeywords: [
      "Custom web design agency India",
      "Full-stack development services",
      "Website developers in Chennai Bangalore Mumbai India",
    ],
    longTailKeywords: [
      "Independent website engineering studio serving businesses across India",
      "Requirement-driven frontend backend mobile and database architecture",
    ],
    searchIntent: "informational",
    title: "About TechPartners — Web Engineering Studio in India",
    description:
      "Meet TechPartners: an independent web design and software engineering studio serving businesses across India, Chennai, Bangalore, Mumbai, Hyderabad, and beyond.",
    h1: "An independent studio crafting websites as considered digital products.",
    supportingH2s: [
      "Design Philosophy",
      "Development Philosophy",
      "Requirement-Driven Technology",
      "Customization & Long-Term Support",
      "Flexible Technology Architecture",
    ],
    internalLinks: [
      { label: "Explore Ready-Made Websites", href: "/websites" },
      { label: "View Custom Services", href: "/services" },
      { label: "Read Engineering Guides", href: "/blog" },
      { label: "Contact Studio", href: "/contact" },
    ],
    ogTitle: `About ${studioConfig.name} — Design & Engineering Philosophy`,
    ogDescription:
      "Requirement-driven frontend, backend, mobile, AI/ML, and database engineering for founders and businesses across India.",
    schemaType: "AboutPage",
  },
  contact: {
    routeKey: "contact",
    canonicalPath: "/contact",
    primaryKeyword: "Hire website developer in India",
    secondaryKeywords: [
      "Website development quote India",
      "Custom website consultation",
      "Contact web development company",
    ],
    longTailKeywords: [
      "Request custom website development quote via WhatsApp or email in India",
      "Book ready-made website customization or maintenance plan",
    ],
    searchIntent: "transactional",
    title: "Contact Studio — Request a Website Quote in India",
    description:
      "Contact TechPartners directly via WhatsApp, email, or a structured project brief for ready-made websites, custom development quotes, or maintenance support.",
    h1: "Let's build your next digital flagship.",
    supportingH2s: ["Reach the studio directly", "Project Inquiry Brief"],
    internalLinks: [
      { label: "Estimate Cost on Services", href: "/services#custom-configurator" },
      { label: "Browse Ready-Made Sites", href: "/websites" },
      { label: "Website Cost Guide", href: "/blog/website-development-cost-in-india" },
    ],
    ogTitle: `Contact ${studioConfig.name} — Direct WhatsApp, Email & Project Brief`,
    ogDescription:
      "Share your requirements and receive a clear scope and transparent INR estimate within 24 hours.",
    schemaType: "ContactPage",
  },
  blog: {
    routeKey: "blog",
    canonicalPath: "/blog",
    primaryKeyword: "Website development guide India",
    secondaryKeywords: [
      "Website development cost in India",
      "React vs Next.js",
      "E-commerce cost India",
      "Payment gateway integration guide",
      "Website maintenance guide",
    ],
    longTailKeywords: [
      "Web development pricing architecture and SEO guides for Indian businesses",
      "Technical articles on Next.js AI integration and e-commerce websites",
    ],
    searchIntent: "informational",
    title: "Web Development Insights, Pricing & Technical Guides",
    description:
      "Practical guides on website development costs in India, custom vs ready-made sites, Next.js SEO, e-commerce pricing, Razorpay/Stripe payments, AI, and maintenance.",
    h1: "Practical guides on building & scaling websites.",
    supportingH2s: [
      "Pricing, architecture, e-commerce, integrations, and maintenance articles",
    ],
    internalLinks: [
      { label: "Custom Website Services", href: "/services" },
      { label: "Ready-Made Websites", href: "/websites" },
      { label: "Start a Project", href: "/contact" },
    ],
    ogTitle: `Insights & Technical Guides | ${studioConfig.name}`,
    ogDescription:
      "Clear engineering breakdowns, INR cost guides, and SEO best practices for founders and growing businesses.",
    schemaType: "Blog",
  },
  privacy: {
    routeKey: "privacy",
    canonicalPath: "/privacy",
    primaryKeyword: "TechPartners privacy policy",
    secondaryKeywords: [
      "Studio data privacy notice",
      "DPDP Act privacy compliance India",
    ],
    longTailKeywords: [
      "TechPartners inquiry, analytics, and local storage privacy policy",
    ],
    searchIntent: "navigational",
    title: "Privacy Policy",
    description: `Privacy notice, cookies/local storage disclosure, DPDP data rights, and inquiry handling practices for ${studioConfig.name}.`,
    h1: "Privacy Policy",
    supportingH2s: [
      "1. Data Fiduciary Identity & Scope",
      "2. Personal Data Collected & Purpose",
      "3. Cookies, Local Storage & Optional Analytics",
      "4. Your Rights Under India's DPDP Act, 2023",
      "5. Grievance Redressal & Contact",
    ],
    internalLinks: [
      { label: "Contact Studio", href: "/contact" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
    ogTitle: `Privacy Policy | ${studioConfig.name}`,
    ogDescription: `Privacy notice, data protection rights, and inquiry handling practices for ${studioConfig.name}.`,
    schemaType: "WebPage",
  },
  terms: {
    routeKey: "terms",
    canonicalPath: "/terms",
    primaryKeyword: "TechPartners terms and conditions",
    secondaryKeywords: [
      "Website licensing and source code terms",
      "Copyright notice and open-source attributions",
    ],
    longTailKeywords: [
      "TechPartners ready-made and custom development agreement, refund, and IP terms",
    ],
    searchIntent: "navigational",
    title: "Terms & Conditions",
    description: `Terms governing copyright, ready-made licensing, custom software ownership, refunds, third-party trademarks, and open-source notices for ${studioConfig.name}.`,
    h1: "Terms & Conditions",
    supportingH2s: [
      "1. Showroom Overview & Baseline Scope",
      "2. Copyright Notice & Studio Intellectual Property",
      "3. Ready-Made Licensing & Custom Source Code Ownership",
      "4. Payment Milestones, Cancellations & Refund Policy",
      "5. Client Content & Third-Party Trademark Disclaimer",
      "6. Open-Source Software & Font Attributions",
      "7. Governing Law & Jurisdiction",
    ],
    internalLinks: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Contact Studio", href: "/contact" },
    ],
    ogTitle: `Terms & Conditions | ${studioConfig.name}`,
    ogDescription: `Terms governing copyright, ready-made editions, custom builds, refunds, and IP rights for ${studioConfig.name}.`,
    schemaType: "WebPage",
  },
};

export function getServiceSeoEntries(): SeoKeywordEntry[] {
  return SERVICE_SEO_DETAILS.map((service) => ({
    routeKey: `service:${service.slug}`,
    canonicalPath: `/services/${service.slug}`,
    primaryKeyword: service.primaryKeyword,
    secondaryKeywords: service.secondaryKeywords,
    longTailKeywords: service.longTailKeywords,
    searchIntent: service.searchIntent,
    title: service.seoTitle,
    description: service.metaDescription,
    h1: service.h1,
    supportingH2s: [
      "Problems This Solves",
      "Capabilities & Features",
      "Development Workflow",
      "Frequently Asked Questions",
    ],
    internalLinks: [
      ...service.relatedServiceSlugs.map((slug) => ({
        label: slug,
        href: `/services/${slug}`,
      })),
      ...service.relatedBlogSlugs.map((slug) => ({
        label: slug,
        href: `/blog/${slug}`,
      })),
      { label: "Configure Quote", href: "/services#custom-configurator" },
      { label: "Contact Studio", href: "/contact" },
    ],
    ogTitle: `${service.seoTitle} | ${studioConfig.name}`,
    ogDescription: service.metaDescription,
    schemaType: "Service",
  }));
}

export function getBlogSeoEntries(): SeoKeywordEntry[] {
  return BLOG_POSTS.map((post) => ({
    routeKey: `blog:${post.slug}`,
    canonicalPath: `/blog/${post.slug}`,
    primaryKeyword: post.primaryKeyword,
    secondaryKeywords: post.secondaryKeywords,
    longTailKeywords: post.longTailKeywords,
    searchIntent: "informational",
    title: post.seoTitle,
    description: post.metaDescription,
    h1: post.title,
    supportingH2s: post.sections.map((section) => section.heading),
    internalLinks: [
      ...post.relatedServiceSlugs.map((slug) => ({
        label: slug,
        href: `/services/${slug}`,
      })),
      ...post.relatedWebsiteSlugs.map((slug) => ({
        label: slug,
        href: `/websites/${slug}`,
      })),
      ...post.relatedPostSlugs.map((slug) => ({
        label: slug,
        href: `/blog/${slug}`,
      })),
    ],
    ogTitle: `${post.seoTitle} | ${studioConfig.name}`,
    ogDescription: post.metaDescription,
    schemaType: "BlogPosting",
  }));
}

export function getAllSeoEntries(): SeoKeywordEntry[] {
  return [
    ...Object.values(CORE_PAGE_SEO),
    ...getServiceSeoEntries(),
    ...getBlogSeoEntries(),
  ];
}

const DEFAULT_SOCIAL_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Build Your Digital Presence With TechPartners — Professional Websites. Modern Design. Powerful Experiences.",
} as const;

export function buildCoreMetadata(key: keyof typeof CORE_PAGE_SEO): Metadata {
  const entry = CORE_PAGE_SEO[key];
  const canonicalUrl = `${studioConfig.siteUrl}${entry.canonicalPath === "/" ? "" : entry.canonicalPath}`;
  const includeExplicitSocialImage = key !== "home";

  return {
    title:
      key === "home"
        ? {
            absolute: `${studioConfig.name} — ${entry.title}`,
          }
        : entry.title,
    description: entry.description,
    alternates: {
      canonical: entry.canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonicalUrl,
      siteName: studioConfig.name,
      title: entry.ogTitle,
      description: entry.ogDescription,
      ...(includeExplicitSocialImage ? { images: [DEFAULT_SOCIAL_IMAGE] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: entry.ogTitle,
      description: entry.ogDescription,
      ...(includeExplicitSocialImage ? { images: [DEFAULT_SOCIAL_IMAGE] } : {}),
    },
  };
}

export function buildServiceMetadata(service: ServiceSeoDetail): Metadata {
  const canonicalPath = `/services/${service.slug}`;
  const canonicalUrl = `${studioConfig.siteUrl}${canonicalPath}`;

  return {
    title: service.seoTitle,
    description: service.metaDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonicalUrl,
      siteName: studioConfig.name,
      title: `${service.seoTitle} | ${studioConfig.name}`,
      description: service.metaDescription,
      images: [
        {
          ...DEFAULT_SOCIAL_IMAGE,
          alt: `${service.h1} — ${studioConfig.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.seoTitle} | ${studioConfig.name}`,
      description: service.metaDescription,
      images: [
        {
          ...DEFAULT_SOCIAL_IMAGE,
          alt: `${service.h1} — ${studioConfig.name}`,
        },
      ],
    },
  };
}

export function buildBlogPostMetadata(post: BlogPost): Metadata {
  const canonicalPath = `/blog/${post.slug}`;
  const canonicalUrl = `${studioConfig.siteUrl}${canonicalPath}`;

  return {
    title: post.seoTitle,
    description: post.metaDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      locale: "en_IN",
      url: canonicalUrl,
      siteName: studioConfig.name,
      title: `${post.seoTitle} | ${studioConfig.name}`,
      description: post.metaDescription,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [studioConfig.name],
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.seoTitle} | ${studioConfig.name}`,
      description: post.metaDescription,
    },
  };
}

export function buildWebsiteDetailMetadata(website: Website): Metadata {
  const canonicalPath = `/websites/${website.slug}`;
  const canonicalUrl = `${studioConfig.siteUrl}${canonicalPath}`;
  const priceSnippet = website.notForSale
    ? website.saleStatus === "sold"
      ? " Delivered client portfolio (already sold)."
      : " Active client build progress showcase (not for sale)."
    : website.price !== null
      ? ` Starting ${formatWebsitePrice(website.price)}.`
      : " Custom pricing available.";

  const metaDescSuffix = website.notForSale
    ? ` Engineered by ${studioConfig.name}.`
    : ` Customizable by ${studioConfig.name}.`;

  return {
    title: `${website.name} — ${website.categoryLabel} ${
      website.saleStatus === "sold"
        ? "Delivered Showcase"
        : website.notForSale
          ? "Client Showcase"
          : "Website Edition"
    }`,
    description: `${website.shortDescription}${priceSnippet}${metaDescSuffix}`,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonicalUrl,
      siteName: studioConfig.name,
      title: `${website.name} (${website.categoryLabel}) | ${studioConfig.name}`,
      description: `${website.shortDescription}${priceSnippet}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${website.name} | ${studioConfig.name}`,
      description: `${website.shortDescription}${priceSnippet}`,
    },
  };
}
