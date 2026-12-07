import type { CategorySlug, WebsiteCategory } from "@/types/studio";

/**
 * Complete data-driven category registry.
 * UI components render directly from this list rather than duplicating category labels.
 */
export const WEBSITE_CATEGORIES: WebsiteCategory[] = [
  {
    slug: "business",
    name: "Business",
    description: "Polished digital headquarters crafted to build instant authority and trust.",
    iconName: "Briefcase",
    featured: true,
  },
  {
    slug: "corporate",
    name: "Corporate",
    description: "Structured enterprise presence with investor, leadership, and service clarity.",
    iconName: "Building2",
  },
  {
    slug: "portfolio",
    name: "Portfolio",
    description: "Editorial showcases for architects, creative directors, and independent studios.",
    iconName: "Frame",
    featured: true,
  },
  {
    slug: "agency",
    name: "Agency",
    description: "High-impact digital showrooms engineered for creative and engineering agencies.",
    iconName: "Compass",
    featured: true,
  },
  {
    slug: "ecommerce",
    name: "E-commerce",
    description: "Luxury storefront architecture uniting editorial lookbooks with crisp product discovery.",
    iconName: "ShoppingBag",
    featured: true,
  },
  {
    slug: "restaurant",
    name: "Restaurant",
    description: "Atmospheric hospitality experiences with tasting menus and reservation flows.",
    iconName: "UtensilsCrossed",
    featured: true,
  },
  {
    slug: "hotel",
    name: "Hotel",
    description: "Serene boutique retreats highlighting suites, experiences, and concierge booking.",
    iconName: "BedDouble",
    featured: true,
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    description: "Architectural property showcases for luxury developments and private residences.",
    iconName: "Home",
    featured: true,
  },
  {
    slug: "saas",
    name: "SaaS",
    description: "Modern software product showcases with clear pricing, interactive states, and technical credibility.",
    iconName: "Layers",
    featured: true,
  },
  {
    slug: "startup",
    name: "Startup",
    description: "High-velocity launch sites built to communicate vision, product value, and early traction.",
    iconName: "Rocket",
  },
  {
    slug: "education",
    name: "Education",
    description: "Structured learning platforms, academy landing pages, and curriculum showcases.",
    iconName: "GraduationCap",
  },
  {
    slug: "healthcare",
    name: "Healthcare",
    description: "Calm, trustworthy medical clinic, wellness, and specialist practice websites.",
    iconName: "HeartPulse",
  },
  {
    slug: "finance",
    name: "Finance",
    description: "Disciplined institutional interfaces for advisory, wealth, and fintech firms.",
    iconName: "Landmark",
    featured: true,
  },
  {
    slug: "landing-page",
    name: "Landing Page",
    description: "Focused single-offer flagship pages designed around clarity and direct conversion.",
    iconName: "Sparkles",
    featured: true,
  },
  {
    slug: "event",
    name: "Event",
    description: "Editorial summit, conference, and exhibition websites with schedules and speaker spotlights.",
    iconName: "CalendarDays",
  },
  {
    slug: "personal",
    name: "Personal",
    description: "Minimal personal flagship sites for founders, authors, consultants, and speakers.",
    iconName: "User",
  },
  {
    slug: "blog-magazine",
    name: "Blog / Magazine",
    description: "Typographic publishing platforms designed for long-form essays and digital journals.",
    iconName: "BookOpen",
  },
  {
    slug: "creative",
    name: "Creative",
    description: "Expressive WebGL and motion-driven web experiences pushing visual craft forward.",
    iconName: "Wand2",
  },
  {
    slug: "other",
    name: "Other",
    description: "Bespoke digital architecture tailored to specialized industries and hybrid concepts.",
    iconName: "Grid3x3",
  },
];

export const CATEGORY_MAP: Record<CategorySlug, WebsiteCategory> = WEBSITE_CATEGORIES.reduce(
  (acc, category) => {
    acc[category.slug] = category;
    return acc;
  },
  {} as Record<CategorySlug, WebsiteCategory>
);

export function getCategoryBySlug(slug: string): WebsiteCategory | undefined {
  return WEBSITE_CATEGORIES.find((cat) => cat.slug === slug);
}
