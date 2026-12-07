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

export type PackageTier = "basic" | "professional" | "premium";
export type PricingTier = "under-15k" | "15k-25k" | "above-25k" | "custom";
export type WebsiteAvailability =
  | "Ready to Deploy"
  | "Available for Customization"
  | "Bespoke Commission";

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

export type UserRole =
  | "customer"
  | "support_agent"
  | "catalog_editor"
  | "admin"
  | "super_admin";

export type AccountStatus = "active" | "suspended";
export type QuotationStatus =
  | "draft"
  | "submitted"
  | "reviewed"
  | "approved"
  | "expired"
  | "archived";
export type InquiryStatus =
  | "new"
  | "in_review"
  | "quoted"
  | "in_progress"
  | "completed"
  | "closed";
export type ProjectStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type ReviewModerationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "hidden";

export type WebsiteGalleryShot = {
  id: string;
  label: string;
  viewport: "desktop" | "tablet" | "mobile";
  src: string;
  alt: string;
  caption: string;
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
  features: string[];
  packages: PackageOption[];
  price: number | null;
  pricingTier: PricingTier;
  availability: WebsiteAvailability;
  featured?: boolean;
  isActive?: boolean;
  releaseDate: string;
  highlights: {
    architecture: string;
    responsiveness: string;
    deliveryFormat: string;
  };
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

export type QuotationRecord = {
  id: string;
  quoteNumber: string;
  customerUserId?: string | null;
  customerName: string;
  customerEmail: string;
  projectMode: ProjectMode;
  categorySlug?: string | null;
  websiteId?: string | null;
  websiteSlug?: string | null;
  packageId?: string | null;
  requestedPages: number;
  includedPages: number;
  pageComplexity: PageComplexity;
  customSectionsCount: number;
  technologyPreferences: string[];
  requirementsSummary: string;
  maintenancePlanId?: string | null;
  discountCode?: string | null;
  oneTimeSubtotal: number;
  oneTimeDiscount: number;
  oneTimeTotal: number;
  recurringMonthlyTotal: number;
  recurringAnnualTotal: number;
  thirdPartyNotes: string[];
  status: QuotationStatus;
  expiresAt: string;
  breakdown: PriceBreakdown;
  createdAt: string;
  updatedAt: string;
};

export type InquiryRecord = {
  id: string;
  quotationId?: string | null;
  customerUserId?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  projectType: string;
  budgetRange: string;
  categoryName?: string | null;
  websiteName?: string | null;
  packageName?: string | null;
  technologyPreferences: string[];
  message: string;
  status: InquiryStatus;
  internalNotes?: string | null;
  followUpDate?: string | null;
  sourcePath: string;
  quotation?: QuotationRecord | null;
  createdAt: string;
  updatedAt: string;
};

export type PublicReview = {
  id: string;
  websiteId?: string | null;
  websiteSlug?: string | null;
  websiteName?: string | null;
  projectId?: string | null;
  projectTitle?: string | null;
  authorDisplayName: string;
  rating: number;
  title: string;
  comment: string;
  reviewImageUrl?: string | null;
  isVerifiedCustomer: boolean;
  adminResponse?: string | null;
  respondedAt?: string | null;
  createdAt: string;
};

export type AdminReviewRecord = PublicReview & {
  customerUserId: string;
  customerEmail?: string;
  moderationStatus: ReviewModerationStatus;
  updatedAt: string;
};

export type ReviewSummary = {
  averageRating: number;
  totalApproved: number;
  verifiedCount: number;
  ratingDistribution: Record<1 | 2 | 3 | 4 | 5, number>;
};

export type CustomerProjectSummary = {
  id: string;
  title: string;
  projectType: string;
  websiteId?: string | null;
  websiteSlug?: string | null;
  websiteName?: string | null;
  quotationId?: string | null;
  status: ProjectStatus;
  completedAt?: string | null;
  createdAt: string;
  hasReview: boolean;
};

export type SafeUserProfile = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  accountType: "customer" | "admin";
  status: AccountStatus;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
};

export type AnalyticsTimeRange = "today" | "yesterday" | "7d" | "30d" | "90d" | "custom";

export type AnalyticsSummaryReport = {
  range: {
    preset: AnalyticsTimeRange;
    from: string;
    to: string;
  };
  overview: {
    totalVisitors: number;
    uniqueVisitors: number;
    totalPageViews: number;
    sessions: number;
    newVisitors: number;
    returningVisitors: number;
    avgSessionDurationSeconds: number;
    bounceRatePercent: number;
  };
  pageBreakdown: {
    homepageViews: number;
    portfolioViews: number;
    projectDetailViews: number;
    servicePageViews: number;
    contactPageViews: number;
  };
  mostVisitedPages: Array<{
    path: string;
    views: number;
    uniqueVisitors: number;
  }>;
  leastVisitedPages: Array<{
    path: string;
    views: number;
    uniqueVisitors: number;
  }>;
  projectAnalytics: Array<{
    websiteSlug: string;
    websiteName: string;
    totalViews: number;
    uniqueVisitors: number;
    quoteCalculations: number;
  }>;
  dailySeries: Array<{
    date: string;
    pageViews: number;
    visitors: number;
    sessions: number;
  }>;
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
