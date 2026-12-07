export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export type CategorySlug =
  | "business"
  | "corporate"
  | "portfolio"
  | "agency"
  | "ecommerce"
  | "restaurant"
  | "hotel"
  | "real-estate"
  | "saas"
  | "startup"
  | "education"
  | "healthcare"
  | "finance"
  | "landing-page"
  | "event"
  | "personal"
  | "blog-magazine"
  | "creative"
  | "other";

export type WebsiteCategory = {
  slug: CategorySlug;
  name: string;
  description: string;
  iconName: string;
  featured?: boolean;
};

export type PricingTier = "free" | "under-500" | "premium" | "custom";

export type PackageOption = {
  id: string;
  name: string;
  badge?: string;
  price: number | null;
  priceLabel: string;
  deliveryEstimate: string;
  description: string;
  includes: string[];
  highlighted?: boolean;
};

export type WebsiteGalleryShot = {
  id: string;
  label: string;
  viewport: "desktop" | "tablet" | "mobile";
  src: string;
  alt: string;
  caption: string;
};

export type WebsiteAvailability =
  | "Ready to Deploy"
  | "Available for Customization"
  | "Bespoke Commission";

export type Website = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: CategorySlug;
  categoryLabel: string;
  shortDescription: string;
  description: string;
  purpose: string;
  targetAudience: string;
  designConcept: string;
  mainFunctionality: string;
  image: string;
  gallery: WebsiteGalleryShot[];
  /**
   * Public deployed Vercel URL for this ready-made website.
   * Leave undefined until the standalone project repository is deployed.
   * UI automatically omits Live Preview when unset to prevent broken links.
   */
  demoUrl?: string;
  technologies: string[];
  features: string[];
  packages: PackageOption[];
  price: number | null;
  pricingTier: PricingTier;
  availability: WebsiteAvailability;
  featured?: boolean;
  releaseDate: string;
  highlights: {
    architecture: string;
    responsiveness: string;
    deliveryFormat: string;
  };
};

export type ServiceCategory = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  idealFor: string;
  iconName: string;
};

export type ContactFormValues = {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  websiteSlug?: string;
  packageName?: string;
  message: string;
};

/**
 * Clean extension contracts reserved for future marketplace capabilities
 * (user accounts, saved wishlists, checkout orders) without forcing rewrites.
 */
export type FutureCatalogFilter = {
  query?: string;
  category?: CategorySlug | "all";
  technology?: string | "all";
  pricing?: PricingTier | "all";
  sort?: "featured" | "newest" | "price-asc" | "price-desc";
};

export type FutureInquiryRecord = ContactFormValues & {
  submittedAt: string;
  sourcePath: string;
};
