import type { ServiceCategory } from "@/types/studio";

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
