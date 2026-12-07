import { getPricingTierForPrice } from "@/lib/format";
import type {
  CategorySlug,
  PackageOption,
  Website,
  WebsiteFeatureInventoryItem,
  WebsiteTechnicalInventory,
} from "@/types/studio";
import { CATEGORY_MAP } from "./categories";

function packagesFor(prefix: string, category: CategorySlug): PackageOption[] {
  return CATEGORY_MAP[category].packages.map((pkg) => ({
    ...pkg,
    id: `${prefix}-${pkg.id}`,
  }));
}

function defaultFeatureInventory(
  includedSlugs: string[],
  upgradeSlugs: string[]
): WebsiteFeatureInventoryItem[] {
  return [
    ...includedSlugs.map((featureSlug) => ({
      featureSlug,
      status: "included" as const,
    })),
    ...upgradeSlugs.map((featureSlug) => ({
      featureSlug,
      status: "optional_upgrade" as const,
    })),
  ];
}

function baseTechnicalInventory(
  overrides: Partial<WebsiteTechnicalInventory>
): WebsiteTechnicalInventory {
  return {
    includedPages: 4,
    frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    backendStack: ["Node.js / Route Handlers (on integration)"],
    database: "Optional (PostgreSQL / SQLite on upgrade)",
    authentication: false,
    adminFunctionality: false,
    paymentIntegration: false,
    whatsappIntegration: true,
    apiIntegrations: ["Email / WhatsApp Direct Handoff"],
    deploymentRequirements: "Vercel or Node.js 20+ hosting environment",
    includedServices: [
      "Responsive layout across mobile, tablet & desktop",
      "SEO metadata & semantic HTML structure",
      "Brand palette, logo & copy adaptation",
    ],
    optionalUpgrades: [
      "Admin Dashboard",
      "Payment Gateway Integration",
      "Authentication",
      "Database Integration",
      "Additional Pages",
    ],
    ...overrides,
  };
}

export const WEBSITES: Website[] = [
  {
    id: "aurelia-dining",
    slug: "aurelia-dining",
    name: "Aurelia Dining",
    tagline: "Fine Dining & Tasting Menu Showcase",
    category: "restaurant",
    categoryLabel: "Restaurant",
    shortDescription:
      "An intimate charcoal-and-platinum gastronomy platform designed for Michelin-caliber dining rooms, tasting menus, and private cellar reservations.",
    description:
      "Aurelia Dining pairs editorial serif typography with moody monochrome framing so guests experience the calm of the dining room before ever opening the doors. Structured around seasonal tasting menus, sommelier pairing highlights, and private dining inquiries.",
    purpose:
      "Give independent fine-dining restaurants, chef's tables, and culinary sanctuaries a flagship digital home that elevates reservations and tasting menu storytelling.",
    targetAudience:
      "Fine-dining restaurants, boutique culinary concepts, tasting-menu venues, and hospitality groups.",
    designConcept:
      "Deep charcoal surfaces framed by crisp platinum hairlines, generous vertical breathing room, and tactile photography insets.",
    mainFunctionality:
      "Seasonal tasting menu browser, sommelier cellar highlight bands, private dining space showcase, and direct reservation/contact routing.",
    image: "/images/websites/aurelia-dining-desktop.svg",
    gallery: [
      {
        id: "aurelia-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/aurelia-dining-desktop.svg",
        alt: "Aurelia Dining desktop hero layout in charcoal and platinum",
        caption: "Full-bleed editorial tasting menu hero with clear reservation entry point.",
      },
      {
        id: "aurelia-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/aurelia-dining-tablet.svg",
        alt: "Aurelia Dining tablet responsive composition",
        caption: "Balanced two-column tasting course grid adapted for tablet viewports.",
      },
      {
        id: "aurelia-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/aurelia-dining-mobile.svg",
        alt: "Aurelia Dining mobile layout preview",
        caption: "Thumb-friendly reservation CTA and streamlined mobile tasting summary.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
    features: [
      "Responsive desktop, tablet, and mobile layout",
      "Modular tasting menu & wine pairing showcase",
      "SEO-structured metadata & semantic HTML",
      "Direct table booking & private dining inquiry CTA",
      "Light & dark theme adaptability",
    ],
    packages: packagesFor("aurelia", "restaurant"),
    price: CATEGORY_MAP.restaurant.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.restaurant.pricing.basic),
    availability: "Ready to Deploy",
    featured: true,
    isActive: true,
    releaseDate: "2026-11-18",
    highlights: {
      architecture: "Next.js App Router + Modular Data Layer",
      responsiveness: "320px to 1920px+ fluid grid",
      deliveryFormat: "Source Repository or Turnkey Deployment",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 5,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
      backendStack: ["Static / Configurable Backend Ready"],
      apiIntegrations: ["WhatsApp reservation handoff", "Email inquiry routing"],
      optionalUpgrades: [
        "Booking & Table Reservation System",
        "Admin Menu & Pricing CMS",
        "Pre-paid Dining Payment Gateway",
        "Google Maps Location Embed",
      ],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "booking-system",
        "cms",
        "admin-dashboard",
        "payment-gateway",
        "email-integration",
        "google-maps",
        "database-integration",
      ]
    ),
  },
  {
    id: "solis-residences",
    slug: "solis-residences",
    name: "Solis Architectural Residences",
    tagline: "Luxury Real Estate & Estate Dossier",
    category: "real-estate",
    categoryLabel: "Real Estate",
    shortDescription:
      "Pure white and architectural graphite showcase crafted for boutique property developments, coastal villas, and private estates.",
    description:
      "Solis Residences presents architectural developments with the quiet authority of a print monograph. Property specifications, spatial galleries, floorplan chapters, and private viewing requests flow seamlessly across devices.",
    purpose:
      "Elevate real estate developments and luxury property listings above standard brokerage grids with museum-grade architectural storytelling.",
    targetAudience:
      "Architectural developers, boutique real estate agencies, luxury villa collections, and interior architecture firms.",
    designConcept:
      "Crisp white stone-like surfaces anchored by architectural graphite planes and platinum dividers.",
    mainFunctionality:
      "Multi-residence dossier showcase, architectural specification grids, neighborhood overview sections, and private viewing request routing.",
    image: "/images/websites/solis-residences-desktop.svg",
    gallery: [
      {
        id: "solis-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/solis-residences-desktop.svg",
        alt: "Solis Residences desktop layout",
        caption: "Editorial residence dossier hero pairing architectural massing with concise metrics.",
      },
      {
        id: "solis-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/solis-residences-tablet.svg",
        alt: "Solis Residences tablet layout",
        caption: "Two-column villa comparison tuned for showroom iPads and client walkthroughs.",
      },
      {
        id: "solis-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/solis-residences-mobile.svg",
        alt: "Solis Residences mobile layout",
        caption: "Crisp mobile residence cards with immediate private dossier request CTA.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Motion"],
    features: [
      "GSAP scroll-paced architectural section reveals",
      "Responsive multi-residence portfolio structure",
      "SEO-ready property metadata",
      "Private viewing & brochure inquiry workflow",
    ],
    packages: packagesFor("solis", "real-estate"),
    price: CATEGORY_MAP["real-estate"].pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP["real-estate"].pricing.basic),
    availability: "Ready to Deploy",
    featured: true,
    isActive: true,
    releaseDate: "2026-11-24",
    highlights: {
      architecture: "Next.js App Router + GSAP ScrollTrigger",
      responsiveness: "iPad Showroom & Mobile Ready",
      deliveryFormat: "Source Code or Branded Turnkey Launch",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 6,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Motion"],
      optionalUpgrades: [
        "Advanced Property Search & Filters",
        "Interactive Google Maps Locations",
        "CRM Lead Syncing",
        "Admin Property Listings Portal",
      ],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "advanced-search",
        "google-maps",
        "crm-integration",
        "admin-dashboard",
        "database-integration",
        "booking-system",
      ]
    ),
  },
  {
    id: "vespera-cloud",
    slug: "vespera-cloud",
    name: "Vespera Cloud Platform",
    tagline: "Architectural SaaS & Developer Platform",
    category: "saas",
    categoryLabel: "SaaS",
    shortDescription:
      "A technically authoritative SaaS product showcase with modular architecture visuals, dark charcoal clarity, and transparent tier presentation.",
    description:
      "Built for engineering-led software companies that refuse generic bright-purple SaaS templates. Vespera Cloud communicates reliability and technical precision through structured grid geometry, subtle interactive schematics, and sharp feature hierarchy.",
    purpose:
      "Help software founders present complex infrastructure, telemetry, or B2B tools with immediate executive credibility.",
    targetAudience:
      "Developer tools, AI infrastructure startups, B2B SaaS platforms, and telemetry software teams.",
    designConcept:
      "High-contrast charcoal glass panels accented by crisp smoke-silver schematics and white focal indicators.",
    mainFunctionality:
      "Interactive product architecture showcase, structured pricing tier comparison, capability deep-dives, and demo/contact conversion paths.",
    image: "/images/websites/vespera-cloud-desktop.svg",
    gallery: [
      {
        id: "vespera-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/vespera-cloud-desktop.svg",
        alt: "Vespera Cloud desktop interface preview",
        caption: "Telemetry schematic hero pairing system architecture with concise product positioning.",
      },
      {
        id: "vespera-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/vespera-cloud-tablet.svg",
        alt: "Vespera Cloud tablet view",
        caption: "Clean responsive grid adapting technical cards seamlessly at 1024px.",
      },
      {
        id: "vespera-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/vespera-cloud-mobile.svg",
        alt: "Vespera Cloud mobile view",
        caption: "Focused single-column technical narrative and instant CTA.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
    features: [
      "Interactive schematic visual stage",
      "Modular pricing & feature comparison layout",
      "System-aware Light & Dark theme support",
      "Clean API integration ready inquiry form",
      "Accessibility & keyboard-navigable controls",
    ],
    packages: packagesFor("vespera", "saas"),
    price: CATEGORY_MAP.saas.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.saas.pricing.basic),
    availability: "Available for Customization",
    featured: true,
    isActive: true,
    releaseDate: "2026-11-28",
    highlights: {
      architecture: "Next.js + Motion + Modular SaaS Sections",
      responsiveness: "Mobile to Ultrawide Desktop",
      deliveryFormat: "Deployment or Full Engineering Handoff",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 5,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
      optionalUpgrades: [
        "Authentication & Workspace RBAC",
        "User & Admin Analytics Dashboards",
        "Recurring Subscription Billing",
        "Third-Party API & Webhook Workflows",
      ],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "authentication",
        "rbac",
        "user-dashboard",
        "admin-dashboard",
        "payment-gateway",
        "database-integration",
        "third-party-apis",
        "analytics-dashboard",
      ]
    ),
  },
  {
    id: "maison-elan",
    slug: "maison-elan",
    name: "Maison Élan Atelier",
    tagline: "Editorial Luxury Commerce Showroom",
    category: "ecommerce",
    categoryLabel: "E-commerce",
    shortDescription:
      "Curated boutique storefront combining magazine-grade lookbooks, product listing & cart layouts, and clean integration points for commerce backends.",
    description:
      "Maison Élan treats every garment and home object like a gallery piece. Rather than crowding pages with discount banners, it lets refined typography, calm spacing, and structured variant navigation carry brand equity.",
    purpose:
      "Empower independent fashion houses, fragrance ateliers, and design object studios to launch a distinguished digital storefront.",
    targetAudience:
      "Boutique fashion brands, luxury fragrance houses, ceramics studios, and curated design retailers.",
    designConcept:
      "Pure white gallery canvas with deep charcoal typographic contrast and brushed platinum accents.",
    mainFunctionality:
      "Collection lookbooks, product listing and product detail views, shopping cart UI, editorial story modules, and headless storefront integration hooks.",
    image: "/images/websites/maison-elan-desktop.svg",
    gallery: [
      {
        id: "elan-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/maison-elan-desktop.svg",
        alt: "Maison Élan desktop storefront preview",
        caption: "Editorial lookbook split grid highlighting featured numbered editions.",
      },
      {
        id: "elan-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/maison-elan-tablet.svg",
        alt: "Maison Élan tablet storefront preview",
        caption: "Two-column collection curation formatted cleanly for tablet browsing.",
      },
      {
        id: "elan-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/maison-elan-mobile.svg",
        alt: "Maison Élan mobile storefront preview",
        caption: "Streamlined mobile lookbook card stack with crisp imagery framing.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    features: [
      "Product listing & product detail showcase",
      "Shopping cart flow & basic responsive storefront layout",
      "GSAP smooth image reveal transitions",
      "SEO-friendly collection metadata",
    ],
    packages: packagesFor("elan", "ecommerce"),
    price: CATEGORY_MAP.ecommerce.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.ecommerce.pricing.basic),
    availability: "Available for Customization",
    featured: true,
    isActive: true,
    releaseDate: "2026-11-30",
    highlights: {
      architecture: "Next.js + Headless Commerce Ready Contracts",
      responsiveness: "Mobile-First Lookbook Experience",
      deliveryFormat: "Source Code or Integrated Storefront Launch",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 6,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
      includedServices: [
        "Product listing layout",
        "Product detail views",
        "Shopping cart UX",
        "Responsive design across breakpoints",
      ],
      optionalUpgrades: [
        "Admin Dashboard",
        "Payment Gateway Integration",
        "WhatsApp Order Notifications",
        "Order & Inventory Management",
        "Analytics Dashboard",
      ],
    }),
    featureInventory: defaultFeatureInventory(
      ["product-management", "whatsapp-integration"],
      [
        "admin-dashboard",
        "payment-gateway",
        "order-management",
        "inventory-management",
        "database-integration",
        "authentication",
        "analytics-dashboard",
        "email-integration",
      ]
    ),
  },
  {
    id: "kinetix-portfolio",
    slug: "kinetix-portfolio",
    name: "Kinetix Creative Direction",
    tagline: "Kinetic Monograph & Studio Portfolio",
    category: "portfolio",
    categoryLabel: "Portfolio",
    shortDescription:
      "A disciplined monographic portfolio built for creative directors, filmmakers, and architecture practices showcasing selected works.",
    description:
      "Kinetix strips away noisy portfolio clichés in favor of razor-sharp index tables, fluid GSAP scroll transitions, and calm case-study reading rhythm.",
    purpose:
      "Present creative direction, film, spatial design, or architectural monographs in a format that respects the work itself.",
    targetAudience:
      "Creative directors, architects, motion designers, photographers, and boutique design practices.",
    designConcept:
      "Deep nocturnal slate canvas paired with restrained wireframe rings and editorial serif headlines.",
    mainFunctionality:
      "Selected works index, discipline filtering, dedicated monograph pages, and direct studio inquiry routing.",
    image: "/images/websites/kinetix-portfolio-desktop.svg",
    gallery: [
      {
        id: "kinetix-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/kinetix-portfolio-desktop.svg",
        alt: "Kinetix portfolio desktop view",
        caption: "Asymmetric director monograph hero with kinetic archive cards.",
      },
      {
        id: "kinetix-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/kinetix-portfolio-tablet.svg",
        alt: "Kinetix portfolio tablet view",
        caption: "Balanced index presentation built for portfolio reviews.",
      },
      {
        id: "kinetix-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/kinetix-portfolio-mobile.svg",
        alt: "Kinetix portfolio mobile view",
        caption: "Focused mobile monograph viewer with crisp navigation.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    features: [
      "GSAP scroll-choreographed work index",
      "Dynamic monograph case-study routing",
      "Reduced-motion safe animation fallback",
    ],
    packages: packagesFor("kinetix", "portfolio"),
    price: CATEGORY_MAP.portfolio.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.portfolio.pricing.basic),
    availability: "Ready to Deploy",
    featured: false,
    isActive: true,
    releaseDate: "2026-10-15",
    highlights: {
      architecture: "Next.js + GSAP Choreography",
      responsiveness: "Fluid Editorial Typography Scale",
      deliveryFormat: "Repository or Branded Launch",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 4,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      ["cms", "admin-dashboard", "cloud-storage", "database-integration", "authentication"]
    ),
  },
  {
    id: "meridian-advisory",
    slug: "meridian-advisory",
    name: "Meridian Private Advisory",
    tagline: "Institutional Finance & Capital Presence",
    category: "finance",
    categoryLabel: "Finance",
    shortDescription:
      "Authoritative institutional web architecture tailored for private equity, wealth advisory, and strategic corporate counsel.",
    description:
      "Trust in financial services comes from restraint, typographic precision, and transparent communication. Meridian Private Advisory avoids hype entirely, foregrounding mandates, governance, and confidential partner access.",
    purpose:
      "Establish institutional credibility online for private capital, advisory, and fiduciary firms.",
    targetAudience:
      "Private wealth advisors, family offices, strategic consulting partnerships, and boutique investment firms.",
    designConcept:
      "Crisp white surfaces balanced by solid graphite pillars and subtle smoke indicators.",
    mainFunctionality:
      "Mandate overview sections, governance & leadership bios layout, insights index, and private briefing inquiry pathway.",
    image: "/images/websites/meridian-advisory-desktop.svg",
    gallery: [
      {
        id: "meridian-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/meridian-advisory-desktop.svg",
        alt: "Meridian Private Advisory desktop preview",
        caption: "Clean institutional header and structured mandate overview.",
      },
      {
        id: "meridian-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/meridian-advisory-tablet.svg",
        alt: "Meridian Private Advisory tablet preview",
        caption: "Editorial mandate layout tailored for executive tablet reading.",
      },
      {
        id: "meridian-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/meridian-advisory-mobile.svg",
        alt: "Meridian Private Advisory mobile preview",
        caption: "High-contrast mobile executive briefing layout.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
    features: [
      "WCAG-conscious contrast hierarchy",
      "Mandate & leadership modular pages",
      "SEO & structured Open Graph metadata",
      "Confidential briefing request routing",
    ],
    packages: packagesFor("meridian", "finance"),
    price: CATEGORY_MAP.finance.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.finance.pricing.basic),
    availability: "Ready to Deploy",
    featured: false,
    isActive: true,
    releaseDate: "2026-11-05",
    highlights: {
      architecture: "Next.js App Router + Strict TypeScript",
      responsiveness: "Executive Tablet & Mobile Tuned",
      deliveryFormat: "Source Repository or Turnkey Deployment",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 5,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "authentication",
        "rbac",
        "cms",
        "admin-dashboard",
        "database-integration",
        "security-enhancements",
        "email-integration",
      ]
    ),
  },
  {
    id: "nori-boutique-hotel",
    slug: "nori-boutique-hotel",
    name: "Nori Kyoto Retreat",
    tagline: "Boutique Hospitality & Suite Sanctuary",
    category: "hotel",
    categoryLabel: "Hotel",
    shortDescription:
      "Serene hospitality showcase designed for luxury inns, architectural retreats, and boutique hotels prioritizing calm atmosphere.",
    description:
      "Nori Kyoto Retreat slows down digital pacing so guests immediately feel the serenity of cedar suites, private baths, and seasonal dining before contacting concierge.",
    purpose:
      "Elevate direct bookings and concierge inquiries for independent boutique hotels and retreats.",
    targetAudience:
      "Boutique hotels, wellness sanctuaries, luxury lodges, and architectural retreats.",
    designConcept:
      "Clean white tones paired with architectural charcoal arches and quiet editorial spacing.",
    mainFunctionality:
      "Suite category overview, seasonal experience chapters, sanctuary amenities presentation, and direct concierge inquiry links.",
    image: "/images/websites/nori-boutique-hotel-desktop.svg",
    gallery: [
      {
        id: "nori-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/nori-boutique-hotel-desktop.svg",
        alt: "Nori Kyoto Retreat desktop view",
        caption: "Tranquil sanctuary hero balancing photography space with suite availability.",
      },
      {
        id: "nori-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/nori-boutique-hotel-tablet.svg",
        alt: "Nori Kyoto Retreat tablet view",
        caption: "Editorial tablet composition showcasing suites and seasonal pavilions.",
      },
      {
        id: "nori-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/nori-boutique-hotel-mobile.svg",
        alt: "Nori Kyoto Retreat mobile view",
        caption: "Mobile guest experience with direct concierge action.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion", "GSAP"],
    features: [
      "Calm scroll-paced GSAP transitions",
      "Suite & experience gallery system",
      "Direct WhatsApp & concierge email handoff",
      "Booking engine external link integration",
    ],
    packages: packagesFor("nori", "hotel"),
    price: CATEGORY_MAP.hotel.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.hotel.pricing.basic),
    availability: "Ready to Deploy",
    featured: false,
    isActive: true,
    releaseDate: "2026-10-29",
    highlights: {
      architecture: "Next.js + Motion + GSAP",
      responsiveness: "Mobile Concierge Optimized",
      deliveryFormat: "Source Code or Branded Launch",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 5,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion", "GSAP"],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "booking-system",
        "payment-gateway",
        "multilingual-support",
        "admin-dashboard",
        "database-integration",
        "google-maps",
      ]
    ),
  },
  {
    id: "aether-summit",
    slug: "aether-summit",
    name: "Aether Design Forum",
    tagline: "Flagship Conference & Cultural Event",
    category: "event",
    categoryLabel: "Event",
    shortDescription:
      "Modern summit and conference experience built around speaker spotlights, schedule tracks, and seamless pass inquiries.",
    description:
      "Designed for executive forums, architectural symposia, and design gatherings. Aether balances crisp schedule scannability with refined atmospheric motion.",
    purpose:
      "Give flagship events and conferences an authoritative digital home that drives pass registrations and speaker prestige.",
    targetAudience:
      "Design summits, industry conferences, cultural exhibitions, and executive forums.",
    designConcept:
      "Deep charcoal night aesthetic accented by geometric orbital platinum linework.",
    mainFunctionality:
      "Speaker lineup grid, multi-track agenda presentation, venue details, and pass inquiry routing.",
    image: "/images/websites/aether-summit-desktop.svg",
    gallery: [
      {
        id: "aether-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/aether-summit-desktop.svg",
        alt: "Aether Design Forum desktop view",
        caption: "Orbital geometric centerpiece with keynote track overview.",
      },
      {
        id: "aether-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/aether-summit-tablet.svg",
        alt: "Aether Design Forum tablet view",
        caption: "Responsive track cards and speaker highlights.",
      },
      {
        id: "aether-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/aether-summit-mobile.svg",
        alt: "Aether Design Forum mobile view",
        caption: "On-site attendee friendly mobile schedule entry.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
    features: [
      "Speaker & track data-driven modules",
      "Mobile-friendly agenda access",
      "SEO & event sharing metadata",
    ],
    packages: packagesFor("aether", "event"),
    price: CATEGORY_MAP.event.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.event.pricing.basic),
    availability: "Ready to Deploy",
    featured: false,
    isActive: true,
    releaseDate: "2026-10-10",
    highlights: {
      architecture: "Next.js + Motion Stage",
      responsiveness: "Attendee Mobile First",
      deliveryFormat: "Codebase or Event-Cycle Launch",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 4,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion"],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "booking-system",
        "payment-gateway",
        "email-integration",
        "admin-dashboard",
        "database-integration",
        "google-maps",
      ]
    ),
  },
  {
    id: "monolith-launchpad",
    slug: "monolith-launchpad",
    name: "Monolith Landing Edition",
    tagline: "High-Clarity Conversion Landing Architecture",
    category: "landing-page",
    categoryLabel: "Landing Page",
    shortDescription:
      "A conversion-focused landing page edition demonstrating crisp typography standards, responsiveness, and clean modular code structure.",
    description:
      "Monolith is our focused landing-page architecture created for founders and campaigns that need crisp storytelling, lead capture forms, A/B experimentation readiness, and rapid production launch.",
    purpose:
      "Offer an approachable, zero-bloat single-page conversion showcase with clear lead-generation structure.",
    targetAudience:
      "Founders, product launches, campaign offers, and independent makers needing rapid conversion pages.",
    designConcept:
      "Clean white clarity with disciplined graphite borders and restrained monochrome callouts.",
    mainFunctionality:
      "Single-page editorial product narrative, lead capture forms, structured feature blocks, FAQ accordion, and direct contact links.",
    image: "/images/websites/monolith-launchpad-desktop.svg",
    gallery: [
      {
        id: "monolith-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/monolith-launchpad-desktop.svg",
        alt: "Monolith Landing Edition desktop layout",
        caption: "Clean, ultra-legible landing architecture without visual bloat.",
      },
      {
        id: "monolith-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/monolith-launchpad-tablet.svg",
        alt: "Monolith Landing Edition tablet layout",
        caption: "Crisp modular cards across medium tablet screens.",
      },
      {
        id: "monolith-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/monolith-launchpad-mobile.svg",
        alt: "Monolith Landing Edition mobile layout",
        caption: "Lightweight mobile reading experience.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    features: [
      "Zero unnecessary dependencies",
      "Strict TypeScript & accessible semantics",
      "Light & dark token ready",
      "Single-command deployment friendly",
    ],
    packages: packagesFor("monolith", "landing-page"),
    price: CATEGORY_MAP["landing-page"].pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP["landing-page"].pricing.basic),
    availability: "Ready to Deploy",
    featured: false,
    isActive: true,
    releaseDate: "2026-12-01",
    highlights: {
      architecture: "Pure Next.js + Tailwind CSS",
      responsiveness: "Zero-Overflow Fluid Layout",
      deliveryFormat: "Basic, Professional, or Premium Launch",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 1,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "crm-integration",
        "email-integration",
        "analytics-dashboard",
        "database-integration",
        "payment-gateway",
      ]
    ),
  },
  {
    id: "aureus-flagship",
    slug: "aureus-flagship",
    name: "Aureus Studio Flagship",
    tagline: "Commissioned Bespoke Digital Flagship",
    category: "agency",
    categoryLabel: "Agency",
    shortDescription:
      "A bespoke multi-route agency & studio blueprint uniting layered browser showrooms, GSAP scroll storytelling, and tailored brand architecture.",
    description:
      "Reserved for agencies and ambitious companies wanting an unmistakable flagship digital presence built directly with the studio. Combines an interactive layered showroom stage with refined case-study presentation and custom brand systems.",
    purpose:
      "Provide high-growth agencies and design-led enterprises with a custom flagship digital showroom tailored end-to-end.",
    targetAudience:
      "Creative agencies, architectural firms, venture studios, and flagship technology brands.",
    designConcept:
      "Deep charcoal surfaces illuminated by crisp platinum hairline geometry and restrained typographic precision.",
    mainFunctionality:
      "Interactive layered showcase stage, multi-case-study archive, interactive capabilities matrix, and tailored inquiry channels.",
    image: "/images/websites/aureus-flagship-desktop.svg",
    gallery: [
      {
        id: "aureus-desktop",
        label: "Desktop View",
        viewport: "desktop",
        src: "/images/websites/aureus-flagship-desktop.svg",
        alt: "Aureus Studio Flagship desktop preview",
        caption: "Flagship showroom hero featuring layered monochrome composition.",
      },
      {
        id: "aureus-tablet",
        label: "Tablet View",
        viewport: "tablet",
        src: "/images/websites/aureus-flagship-tablet.svg",
        alt: "Aureus Studio Flagship tablet preview",
        caption: "Refined architectural grid across tablet displays.",
      },
      {
        id: "aureus-mobile",
        label: "Mobile View",
        viewport: "mobile",
        src: "/images/websites/aureus-flagship-mobile.svg",
        alt: "Aureus Studio Flagship mobile preview",
        caption: "Performant mobile showroom layout with smooth drawer navigation.",
      },
    ],
    demoUrl: undefined,
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Motion"],
    features: [
      "Interactive layered showroom centerpiece",
      "GSAP ScrollTrigger narrative pacing",
      "Motion page & micro-interaction choreography",
      "Bespoke color token system (Light / Dark / System)",
      "Dedicated long-term engineering support option",
    ],
    packages: packagesFor("aureus", "agency"),
    price: CATEGORY_MAP.agency.pricing.basic,
    pricingTier: getPricingTierForPrice(CATEGORY_MAP.agency.pricing.basic),
    availability: "Available for Customization",
    featured: false,
    isActive: true,
    releaseDate: "2026-12-02",
    highlights: {
      architecture: "Next.js + GSAP + Motion",
      responsiveness: "Engineered Across All Breakpoints",
      deliveryFormat: "Bespoke Commission & Full Ownership",
    },
    technicalInventory: baseTechnicalInventory({
      includedPages: 6,
      frontendStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Motion"],
    }),
    featureInventory: defaultFeatureInventory(
      ["whatsapp-integration"],
      [
        "cms",
        "admin-dashboard",
        "authentication",
        "crm-integration",
        "analytics-dashboard",
        "database-integration",
      ]
    ),
  },
];
