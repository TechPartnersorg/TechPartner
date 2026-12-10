import { BRANDING_ASSETS } from "@/config/branding";
import { studioConfig } from "@/config/studio";
import type {
  BlogPost,
  FaqItem,
  SeoLinkRef,
  ServiceCategory,
  ServiceSeoDetail,
  Website,
} from "@/types/studio";

export type JsonLdObject = Record<string, unknown>;

function buildAreaServedList(): JsonLdObject[] {
  return [
    {
      "@type": "Country",
      name: studioConfig.seo.country,
    },
    ...studioConfig.seo.serviceCities.map((city) => ({
      "@type": "City",
      name: city,
    })),
  ];
}

export function buildOrganizationJsonLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${studioConfig.siteUrl}/#organization`,
    name: studioConfig.name,
    url: studioConfig.siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${studioConfig.siteUrl}${BRANDING_ASSETS.icons.dark}`,
    },
    description: studioConfig.description,
    knowsAbout: [
      "Business Website Development",
      "E-Commerce Website Development",
      "Custom Web Application Development",
      "Mobile Application Development",
      "UI/UX Design",
      "Website Redesign",
      "Website Maintenance",
    ],
    areaServed: buildAreaServedList(),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        email: studioConfig.contact.email,
        availableLanguage: ["English"],
        areaServed: studioConfig.seo.countryCode,
      },
    ],
  };
}

export function buildWebsiteJsonLd(): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${studioConfig.siteUrl}/#website`,
    name: studioConfig.name,
    url: studioConfig.siteUrl,
    description: studioConfig.description,
    inLanguage: "en-IN",
    publisher: {
      "@id": `${studioConfig.siteUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${studioConfig.siteUrl}/websites?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbJsonLd(items: SeoLinkRef[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      item: item.href.startsWith("http")
        ? item.href
        : `${studioConfig.siteUrl}${item.href === "/" ? "" : item.href}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]): JsonLdObject | null {
  if (!faqs || faqs.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildServiceCatalogJsonLd(
  services: ServiceCategory[]
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${studioConfig.name} Custom Web & Software Development Services`,
    serviceType: "Website Design & Custom Software Development",
    provider: {
      "@id": `${studioConfig.siteUrl}/#organization`,
    },
    areaServed: buildAreaServedList(),
    url: `${studioConfig.siteUrl}/services`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Web Engineering & Maintenance Services",
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.description,
          url: `${studioConfig.siteUrl}/services/${service.slug}`,
        },
      })),
    },
  };
}

export function buildServiceJsonLd(
  service: ServiceSeoDetail,
  projectTypeTitle?: string
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.h1,
    serviceType: service.primaryKeyword,
    description: service.metaDescription,
    url: `${studioConfig.siteUrl}/services/${service.slug}`,
    provider: {
      "@id": `${studioConfig.siteUrl}/#organization`,
    },
    areaServed: buildAreaServedList(),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      description: service.startingPriceSummary,
      availability: "https://schema.org/InStock",
      url: projectTypeTitle
        ? `${studioConfig.siteUrl}/contact?projectType=${encodeURIComponent(projectTypeTitle)}`
        : `${studioConfig.siteUrl}/contact`,
    },
  };
}

export function buildWebsiteShowcaseJsonLd(website: Website): JsonLdObject {
  if (website.notForSale) {
    return {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: website.name,
      description: website.description,
      genre: website.categoryLabel,
      image: `${studioConfig.siteUrl}${website.image}`,
      url: `${studioConfig.siteUrl}/websites/${website.slug}`,
      creator: {
        "@id": `${studioConfig.siteUrl}/#organization`,
      },
    };
  }

  const validOffers = website.packages
    .filter((pkg) => pkg.price !== null && pkg.price > 0)
    .map((pkg) => ({
      "@type": "Offer",
      name: `${website.name} — ${pkg.name}`,
      price: pkg.price,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${studioConfig.siteUrl}/websites/${website.slug}`,
      description: pkg.description,
    }));

  const fallbackPriceOffer =
    validOffers.length === 0 && website.price !== null && website.price > 0
      ? [
          {
            "@type": "Offer",
            price: website.price,
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `${studioConfig.siteUrl}/websites/${website.slug}`,
          },
        ]
      : [];

  const offers = validOffers.length > 0 ? validOffers : fallbackPriceOffer;

  if (offers.length === 0) {
    return {
      "@context": "https://schema.org",
      "@type": "Service",
      name: website.name,
      serviceType: website.categoryLabel,
      description: website.description,
      image: `${studioConfig.siteUrl}${website.image}`,
      url: `${studioConfig.siteUrl}/websites/${website.slug}`,
      provider: {
        "@id": `${studioConfig.siteUrl}/#organization`,
      },
      areaServed: buildAreaServedList(),
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: website.name,
    description: website.description,
    category: website.categoryLabel,
    image: `${studioConfig.siteUrl}${website.image}`,
    url: `${studioConfig.siteUrl}/websites/${website.slug}`,
    brand: {
      "@type": "Brand",
      name: studioConfig.name,
    },
    offers:
      offers.length === 1
        ? offers[0]
        : {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: Math.min(
              ...offers
                .map((o) => Number(o.price))
                .filter((p) => Number.isFinite(p))
            ),
            highPrice: Math.max(
              ...offers
                .map((o) => Number(o.price))
                .filter((p) => Number.isFinite(p))
            ),
            offerCount: offers.length,
            offers,
          },
  };
}

export const buildProductJsonLd = buildWebsiteShowcaseJsonLd;

export function buildCollectionPageJsonLd(options: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; url: string }>;
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: options.name,
    description: options.description,
    url: `${studioConfig.siteUrl}${options.path}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: options.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: item.url.startsWith("http")
          ? item.url
          : `${studioConfig.siteUrl}${item.url}`,
      })),
    },
  };
}

export function buildBlogPostingJsonLd(post: BlogPost): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: "en-IN",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${studioConfig.siteUrl}/blog/${post.slug}`,
    },
    image: `${studioConfig.siteUrl}/blog/${post.slug}/opengraph-image`,
    author: {
      "@type": "Organization",
      name: studioConfig.name,
      url: studioConfig.siteUrl,
    },
    publisher: {
      "@id": `${studioConfig.siteUrl}/#organization`,
    },
    keywords: [post.primaryKeyword, ...post.secondaryKeywords].join(", "),
  };
}
