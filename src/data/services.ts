import { formatINR } from "@/lib/format";
import type {
  AddonService,
  DevelopmentModel,
  MaintenancePlan,
  ServiceCategory,
} from "@/types/studio";

export const STUDIO_SERVICES: ServiceCategory[] = [
  {
    id: "website-design",
    slug: "website-design",
    title: "Website Design",
    subtitle: "Bespoke UI/UX & Visual Direction",
    description:
      "Architectural typography, disciplined grids, and custom light/dark visual systems designed specifically around your brand positioning — never generic templates.",
    deliverables: [
      "Visual direction & color token system",
      "Responsive desktop, tablet & mobile layouts",
      "Interactive motion choreography plan",
      "Component hierarchy & UI specifications",
    ],
    idealFor: "Brands seeking an unmistakable digital identity before engineering begins.",
    iconName: "Palette",
  },
  {
    id: "website-development",
    slug: "website-development",
    title: "Website Development",
    subtitle: "Production Next.js & React Engineering",
    description:
      "Clean, modular TypeScript and Next.js builds engineered for Core Web Vitals, accessibility, semantic SEO, and smooth deployment to Vercel or custom hosting.",
    deliverables: [
      "App Router architecture with TypeScript",
      "Tailwind CSS design-token implementation",
      "Technical SEO & Open Graph configuration",
      "Production build & deployment verification",
    ],
    idealFor: "Businesses upgrading legacy sites to fast, maintainable modern architecture.",
    iconName: "Code2",
  },
  {
    id: "ecommerce",
    slug: "ecommerce",
    title: "E-commerce",
    subtitle: "Editorial Storefronts & Product Catalogs",
    description:
      "Luxury product showcases, structured category filtering, variant exploration, and integration-ready storefronts built to elevate perceived product value.",
    deliverables: [
      "Editorial product & collection architecture",
      "Search, filtering & variant selection UX",
      "Headless commerce or checkout integration hooks",
      "Mobile-first product gallery experiences",
    ],
    idealFor: "Boutique labels, design goods brands, and curated retail catalogs.",
    iconName: "ShoppingBag",
  },
  {
    id: "business-websites",
    slug: "business-websites",
    title: "Business Websites",
    subtitle: "Credible Digital Headquarters",
    description:
      "End-to-end corporate and service-firm platforms structured to clarify what you offer, showcase real work, and route qualified inquiries straight to you.",
    deliverables: [
      "Service & capability page architecture",
      "Case study or portfolio showcase modules",
      "Direct WhatsApp, email & inquiry routing",
      "Privacy, terms & compliance foundations",
    ],
    idealFor: "Advisory firms, hospitality brands, clinics, and established local leaders.",
    iconName: "Building2",
  },
  {
    id: "landing-pages",
    slug: "landing-pages",
    title: "Landing Pages",
    subtitle: "High-Clarity Campaign & Launch Pages",
    description:
      "Focused single-narrative pages built for product launches, flagship announcements, or service offers where typography, pacing, and speed drive action.",
    deliverables: [
      "Narrative hierarchy & conversion layout",
      "Scroll-paced reveals & subtle micro-interactions",
      "Fast static edge delivery optimization",
      "Clean metadata for social & campaign sharing",
    ],
    idealFor: "Founders, product launches, executive events, and focused campaigns.",
    iconName: "Sparkles",
  },
  {
    id: "web-applications",
    slug: "web-applications",
    title: "Web Applications",
    subtitle: "Interactive Interfaces & Client Tools",
    description:
      "Rich client-side and full-stack React/Next.js web applications crafted with state clarity, responsive data views, and modular scalability.",
    deliverables: [
      "Modular React state & component architecture",
      "Interactive filtering, configurators & calculators",
      "Type-safe API boundary contracts",
      "Future-ready extensibility for auth & dashboards",
    ],
    idealFor: "SaaS teams, internal tools, interactive calculators, and digital platforms.",
    iconName: "AppWindow",
  },
  {
    id: "3d-interactive-websites",
    slug: "3d-interactive-websites",
    title: "3D / Interactive Websites",
    subtitle: "Three.js, R3F & GSAP Showrooms",
    description:
      "Performant WebGL focal scenes and timeline-driven scroll storytelling that turn a flagship site into an interactive digital showroom without sacrificing usability.",
    deliverables: [
      "Custom React Three Fiber / Three.js scene",
      "GSAP ScrollTrigger choreography",
      "Dynamic code-splitting & GPU budget tuning",
      "Full reduced-motion & mobile fallback behavior",
    ],
    idealFor: "Flagship brand launches, architectural studios, and tech products.",
    iconName: "Box",
  },
  {
    id: "api-integration",
    slug: "api-integration",
    title: "API Integration",
    subtitle: "Connected Services & External Workflows",
    description:
      "Secure server-side and edge integrations connecting headless CMS platforms, email delivery, booking calendars, analytics, or external REST/GraphQL APIs.",
    deliverables: [
      "Environment-variable secret isolation",
      "Type-safe API client & error handling",
      "Webhook & form dispatch integration",
      "Rate-safe caching & validation layers",
    ],
    idealFor: "Websites connecting to external CMS, CRM, email, or booking pipelines.",
    iconName: "Plug",
  },
  {
    id: "maintenance",
    slug: "maintenance",
    title: "Maintenance",
    subtitle: "Ongoing Refinement, Updates & Care",
    description:
      "Direct long-term technical stewardship covering dependency upgrades, new pages, visual refinements, catalog additions, and deployment health checks.",
    deliverables: [
      "Next.js & security dependency updates",
      "Content, layout & listing expansions",
      "Performance, SEO & accessibility audits",
      "Priority WhatsApp & email support channel",
    ],
    idealFor: "Studio clients who prefer continuous care from the engineer who built their site.",
    iconName: "ShieldCheck",
  },
];

export const DEVELOPMENT_MODELS: DevelopmentModel[] = [
  {
    id: "ready-made",
    name: "Ready-Made Website",
    badge: "Template Customization",
    startingPrice: 4999,
    priceLabel: `Starting ${formatINR(4999)}`,
    summary:
      "Fast-track deployment using an existing studio-crafted website edition tailored with your brand palette, logo, copy, and domain.",
    highlights: [
      "Existing layout & component architecture customized for your brand",
      "Content, typography, photography & color token adaptation",
      "WhatsApp, email & inquiry form wiring",
      "Basic SEO metadata & Vercel production deployment",
      "Ideal for fast launches with proven UI/UX structure",
    ],
    ctaLabel: "Browse Ready-Made Sites",
    ctaHref: "/websites",
  },
  {
    id: "custom",
    name: "Custom Website Development",
    badge: "Built From Scratch",
    startingPrice: 25000,
    priceLabel: `Starting ${formatINR(25000)}`,
    highlighted: true,
    summary:
      "Fully bespoke digital architecture designed and engineered from first principles around your brand strategy, custom workflows, and integrations.",
    highlights: [
      "Original UI/UX direction, wireframes & custom component system",
      "Tailored backend, database, authentication & third-party APIs",
      "Custom motion choreography, GSAP or interactive 3D/Three.js scenes",
      "Scalable architecture built for unique business logic & dashboards",
      "Full Next.js TypeScript codebase ownership & production hardening",
    ],
    ctaLabel: "Start Custom Project",
    ctaHref: "/contact?projectType=Custom+Website+Development",
  },
];

export const ADDITIONAL_SERVICES: AddonService[] = [
  {
    id: "custom-ui-ux-design",
    name: "Custom UI/UX Design",
    startingPrice: 5000,
    description: "Tailored design system, wireframes, and bespoke light/dark page layouts.",
  },
  {
    id: "advanced-3d-threejs",
    name: "Advanced 3D / Three.js",
    startingPrice: 10000,
    description: "Interactive WebGL / React Three Fiber scenes with mobile & reduced-motion fallbacks.",
  },
  {
    id: "ai-chatbot",
    name: "AI Chatbot",
    startingPrice: 5000,
    description: "Domain-aware conversational assistant for lead capture and instant support.",
  },
  {
    id: "ai-api-integration",
    name: "AI API Integration",
    startingPrice: 10000,
    description: "Server-side LLM, semantic search, or automated AI workflow endpoints.",
  },
  {
    id: "payment-gateway",
    name: "Payment Gateway",
    startingPrice: 3000,
    description: "Razorpay, Stripe, or UPI checkout and webhook verification integration.",
  },
  {
    id: "authentication",
    name: "Authentication",
    startingPrice: 5000,
    description: "Secure login, session management, OAuth, and role-based access control.",
  },
  {
    id: "admin-dashboard",
    name: "Admin Dashboard",
    startingPrice: 10000,
    description: "Protected management portal for listings, inquiries, users, and analytics.",
  },
  {
    id: "crm-integration",
    name: "CRM Integration",
    startingPrice: 5000,
    description: "Automated lead syncing with HubSpot, Zoho, Salesforce, or custom webhooks.",
  },
  {
    id: "whatsapp-api",
    name: "WhatsApp API",
    startingPrice: 5000,
    description: "WhatsApp Cloud API notifications, booking alerts, and automated inquiry routing.",
  },
  {
    id: "advanced-seo",
    name: "Advanced SEO",
    startingPrice: 5000,
    description: "Schema markup, technical audit, canonical strategy, and Core Web Vitals tuning.",
  },
  {
    id: "multilingual-support",
    name: "Multilingual Support",
    startingPrice: 5000,
    description: "Localized multi-language routing, translated UI strings, and SEO hreflang setup.",
  },
  {
    id: "automated-testing",
    name: "Automated Testing",
    startingPrice: 5000,
    description: "End-to-end user-flow tests and regression coverage for critical journeys.",
  },
  {
    id: "security-audit",
    name: "Security Audit",
    startingPrice: 5000,
    description: "CSP headers, input validation hardening, rate limiting, and dependency audit.",
  },
  {
    id: "content-writing",
    name: "Content Writing",
    startingPrice: 500,
    unit: "per page",
    description: "Clear, conversion-oriented website copywriting crafted per page.",
  },
  {
    id: "website-redesign",
    name: "Website Redesign",
    startingPrice: 10000,
    description: "Modern visual & Next.js architecture upgrade for an existing website.",
  },
];

export const MAINTENANCE_PLANS: MaintenancePlan[] = [
  {
    id: "maintenance-starter",
    name: "Starter",
    monthlyPrice: 999,
    priceLabel: formatINR(999),
    description: "Essential uptime, dependency health checks, and minor monthly text/image tweaks.",
    includes: [
      "Monthly uptime & SSL status monitoring",
      "Security patch & dependency updates",
      "Up to 2 minor content updates / month",
      "Email support channel",
    ],
  },
  {
    id: "maintenance-standard",
    name: "Standard",
    monthlyPrice: 2499,
    priceLabel: formatINR(2499),
    highlighted: true,
    description: "Active performance monitoring, regular content refreshes, and backup management.",
    includes: [
      "Everything in Starter",
      "Scheduled weekly backups & deployment checks",
      "Up to 5 content or section updates / month",
      "SEO metadata & Core Web Vitals review",
      "WhatsApp & email priority support",
    ],
  },
  {
    id: "maintenance-professional",
    name: "Professional",
    monthlyPrice: 4999,
    priceLabel: formatINR(4999),
    description: "Continuous feature refinements, UI enhancements, and integration upkeep for growing sites.",
    includes: [
      "Everything in Standard",
      "Dedicated monthly engineering hours for new components",
      "API, payment & form webhook monitoring",
      "Monthly analytics & conversion health summary",
      "Priority same-day response SLA",
    ],
  },
  {
    id: "maintenance-enterprise",
    name: "Enterprise",
    monthlyPrice: 9999,
    priceLabel: `${formatINR(9999)}+`,
    description: "Dedicated technical stewardship for mission-critical platforms, SaaS, and high-traffic stores.",
    includes: [
      "Everything in Professional",
      "Proactive security hardening & regression testing",
      "Database, auth & custom backend optimization",
      "Staging environment & zero-downtime release workflow",
      "Custom SLA & direct studio engineering retainer",
    ],
  },
];
