export type ThemePreference = "light" | "dark";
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

export type PackageTier = "basic" | "professional" | "premium";
export type PricingTier = "under-15k" | "15k-25k" | "above-25k" | "custom";
export type WebsiteAvailability =
  | "Ready to Deploy"
  | "Available for Customization"
  | "Bespoke Commission"
  | "Active Client Build · In Progress"
  | "Sold · Delivered Portfolio";

export type FeatureCategory = "business" | "integration" | "technical" | "content";
export type PricingModel =
  | "one_time"
  | "per_page"
  | "monthly"
  | "annual"
  | "custom_quote";
export type FeatureAvailability = "available" | "coming_soon" | "custom_only";
export type PageComplexity = "standard" | "interactive" | "complex_webapp";
export type MaintenanceBillingCycle = "monthly" | "annual" | "custom";
export type ProjectMode = "ready_made" | "custom" | "maintenance_only";

export type WebsiteGalleryShot = {
  id: string;
  label: string;
  viewport: "desktop" | "tablet" | "mobile";
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
  moduleGroup?: string;
};

export type WebsiteBenefit = {
  title: string;
  description: string;
};

export type WebsiteApplicationModule = {
  id: string;
  title: string;
  role: string;
  description: string;
  screenshotId: string;
};

export type PackageOption = {
  id: string;
  name: string;
  tier?: PackageTier | "custom_base";
  badge?: string;
  price: number | null;
  priceLabel: string;
  includedPages?: number;
  additionalPagePrice?: number;
  deliveryEstimate: string;
  description: string;
  includes: string[];
  includedFeatureSlugs?: string[];
  highlighted?: boolean;
};

export type WebsiteCategory = {
  slug: CategorySlug;
  name: string;
  description: string;
  iconName: string;
  featured?: boolean;
  services: string[];
  pricing: Record<PackageTier, number>;
  packages: PackageOption[];
};

export type WebsiteFeatureInventoryItem = {
  featureSlug: string;
  status: "included" | "optional_upgrade" | "not_applicable";
  overridePrice?: number | null;
};

export type WebsiteTechnicalInventory = {
  includedPages: number;
  frontendStack: string[];
  backendStack: string[];
  database: string;
  authentication: boolean;
  adminFunctionality: boolean;
  paymentIntegration: boolean;
  whatsappIntegration: boolean;
  apiIntegrations: string[];
  deploymentRequirements: string;
  includedServices: string[];
  optionalUpgrades: string[];
};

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
  demoUrl?: string;
  technologies: string[];
  capabilityTags?: string[];
  features: string[];
  packages: PackageOption[];
  price: number | null;
  pricingTier: PricingTier;
  availability: WebsiteAvailability;
  notForSale?: boolean;
  saleStatus?: "in_progress" | "sold";
  featured?: boolean;
  isActive?: boolean;
  releaseDate: string;
  highlights: {
    architecture: string;
    responsiveness: string;
    deliveryFormat: string;
  };
  keyBenefits?: WebsiteBenefit[];
  applicationModules?: WebsiteApplicationModule[];
  technicalInventory?: WebsiteTechnicalInventory;
  featureInventory?: WebsiteFeatureInventoryItem[];
};

export type ConfigurableFeature = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: FeatureCategory;
  pricingModel: PricingModel;
  price: number;
  availability: FeatureAvailability;
  estimatedEffort: string;
  dependencies: string[];
  thirdPartyRequired: boolean;
  thirdPartyCostNote?: string | null;
  isActive: boolean;
  sortOrder: number;
};

export type MaintenancePlanConfig = {
  id: string;
  slug: string;
  name: string;
  description: string;
  billingCycle: MaintenanceBillingCycle;
  price: number;
  priceLabel: string;
  includedSupportHours: number;
  updateFrequency: string;
  responseTimeSla: string;
  includedServices: string[];
  excludedServices: string[];
  additionalServiceRate: string;
  hostingDomainNote: string;
  thirdPartyCostNote: string;
  highlighted?: boolean;
  isAvailable: boolean;
  sortOrder: number;
};

export type PricingRulesConfig = {
  currency: "INR";
  customBasePrice: number;
  customIncludedPages: number;
  additionalPagePrice: number;
  customSectionPrice: number;
  complexityMultipliers: Record<PageComplexity, number>;
  readyMadeAdditionalPagePrice: number;
  quoteValidityDays: number;
};

export type DiscountRule = {
  id: string;
  code: string;
  name: string;
  description: string;
  discountType: "percentage" | "fixed";
  value: number;
  minSubtotal: number;
  maxDiscount?: number | null;
  appliesTo: "all" | "custom" | "ready_made" | "maintenance";
  startsAt?: string | null;
  expiresAt?: string | null;
  usageLimit?: number | null;
  usageCount: number;
  isActive: boolean;
};

export type PriceQuoteRequest = {
  projectMode: ProjectMode;
  categorySlug?: CategorySlug | null;
  websiteSlug?: string | null;
  packageId?: string | null;
  requestedPages?: number;
  pageComplexity?: PageComplexity;
  customSectionsCount?: number;
  selectedFeatureSlugs?: string[];
  maintenancePlanId?: string | null;
  discountCode?: string | null;
  technologyPreferences?: string[];
  customMaintenanceNotes?: string | null;
};

export type QuoteLineItem = {
  itemType:
    | "base_package"
    | "additional_pages"
    | "custom_sections"
    | "feature"
    | "integration"
    | "maintenance"
    | "discount";
  referenceId: string;
  label: string;
  billingCycle: PricingModel | "discount";
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  includedInBase: boolean;
  notes?: string;
};

export type PriceBreakdown = {
  currency: "INR";
  projectMode: ProjectMode;
  baseLabel: string;
  basePrice: number;
  includedPages: number;
  requestedPages: number;
  extraPages: number;
  additionalPageUnitPrice: number;
  additionalPagesTotal: number;
  pageComplexity: PageComplexity;
  complexityMultiplier: number;
  complexityAdjustment: number;
  customSectionsCount: number;
  customSectionsTotal: number;
  includedFeatureSlugs: string[];
  lineItems: QuoteLineItem[];
  oneTimeFeaturesTotal: number;
  integrationsTotal: number;
  oneTimeSubtotal: number;
  oneTimeDiscount: number;
  appliedDiscountCode?: string | null;
  appliedDiscountLabel?: string | null;
  oneTimeTotal: number;
  recurringMonthlyTotal: number;
  recurringAnnualTotal: number;
  maintenancePlan?: {
    id: string;
    name: string;
    billingCycle: MaintenanceBillingCycle;
    price: number;
    hostingDomainNote: string;
    thirdPartyCostNote: string;
  } | null;
  customQuoteRequired: boolean;
  customQuoteItems: string[];
  thirdPartyCostNotes: string[];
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

export type AddonService = {
  id: string;
  name: string;
  startingPrice: number;
  unit?: string;
  description: string;
};

export type MaintenancePlan = {
  id: string;
  name: string;
  monthlyPrice: number;
  priceLabel: string;
  highlighted?: boolean;
  description: string;
  includes: string[];
};

export type DevelopmentModel = {
  id: "ready-made" | "custom";
  name: string;
  badge: string;
  startingPrice: number;
  priceLabel: string;
  summary: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
  highlighted?: boolean;
};

export type ContactFormValues = {
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  budget: string;
  categorySlug?: string;
  websiteSlug?: string;
  packageName?: string;
  estimatedTotal?: string;
  technologyPreferences?: string[];
  quotationId?: string;
  message: string;
};

export type StudioConfig = {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  siteUrl: string;
  contact: {
    email: string;
    whatsappNumber: string;
    hasConfiguredEmail: boolean;
    hasConfiguredWhatsapp: boolean;
    responseWindow: string;
    availabilityNote: string;
    endpoint: string;
  };
  legal: {
    ownerEntity: string;
    jurisdiction: string;
    lastUpdated: string;
  };
  seo: {
    country: string;
    countryCode: string;
    primaryMarketLabel: string;
    serviceCities: string[];
    googleSiteVerification: string;
    bingSiteVerification: string;
    gaMeasurementId: string;
    gtmId: string;
  };
};

export type SearchIntent =
  | "commercial"
  | "transactional"
  | "informational"
  | "navigational";

export type FaqItem = {
  question: string;
  answer: string;
};

export type SeoLinkRef = {
  label: string;
  href: string;
};

export type SeoKeywordEntry = {
  routeKey: string;
  canonicalPath: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailKeywords: string[];
  searchIntent: SearchIntent;
  title: string;
  description: string;
  h1: string;
  supportingH2s: string[];
  internalLinks: SeoLinkRef[];
  ogTitle: string;
  ogDescription: string;
  schemaType:
    | "WebSite"
    | "CollectionPage"
    | "Service"
    | "AboutPage"
    | "ContactPage"
    | "Blog"
    | "BlogPosting"
    | "WebPage";
};

export type ServiceSeoDetail = {
  slug: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailKeywords: string[];
  searchIntent: SearchIntent;
  heroEyebrow: string;
  h1: string;
  intro: string;
  problemsSolved: string[];
  benefits: string[];
  capabilities: string[];
  technologies: string[];
  workflow: { step: string; title: string; detail: string }[];
  integrations: string[];
  startingPriceSummary: string;
  faqs: FaqItem[];
  relatedServiceSlugs: string[];
  relatedBlogSlugs: string[];
  relatedWebsiteCategorySlugs: CategorySlug[];
};

export type BlogSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readTimeMinutes: number;
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailKeywords: string[];
  excerpt: string;
  sections: BlogSection[];
  faqs: FaqItem[];
  relatedServiceSlugs: string[];
  relatedWebsiteSlugs: string[];
  relatedPostSlugs: string[];
};
