import { formatINR } from "@/lib/format";
import type {
  CategorySlug,
  PackageOption,
  PackageTier,
  WebsiteCategory,
} from "@/types/studio";

type CategorySeed = {
  slug: CategorySlug;
  name: string;
  description: string;
  iconName: string;
  featured?: boolean;
  services: string[];
  pricing: Record<PackageTier, number>;
  packageFeatures: Record<PackageTier, string[]>;
  includedFeatureSlugs?: Partial<Record<PackageTier, string[]>>;
};

function buildCategoryPackages(seed: CategorySeed): PackageOption[] {
  const { slug, name, pricing, packageFeatures, includedFeatureSlugs } = seed;

  return [
    {
      id: `${slug}-basic`,
      name: "Basic",
      tier: "basic",
      price: pricing.basic,
      priceLabel: formatINR(pricing.basic),
      includedPages: 4,
      additionalPagePrice: 500,
      deliveryEstimate: "5–7 business days",
      description: `Essential ${name.toLowerCase()} website with responsive design, lead capture, and production deployment.`,
      includes: packageFeatures.basic,
      includedFeatureSlugs: includedFeatureSlugs?.basic ?? ["whatsapp-integration"],
    },
    {
      id: `${slug}-professional`,
      name: "Professional",
      tier: "professional",
      badge: "Most Popular",
      highlighted: true,
      price: pricing.professional,
      priceLabel: formatINR(pricing.professional),
      includedPages: 8,
      additionalPagePrice: 500,
      deliveryEstimate: "10–14 business days",
      description: `Custom UI/UX ${name.toLowerCase()} architecture with dynamic integrations, CMS, and performance optimization.`,
      includes: packageFeatures.professional,
      includedFeatureSlugs: includedFeatureSlugs?.professional ?? [
        "whatsapp-integration",
        "database-integration",
        "cms",
      ],
    },
    {
      id: `${slug}-premium`,
      name: "Premium / Enterprise",
      tier: "premium",
      badge: "Enterprise",
      price: pricing.premium,
      priceLabel: formatINR(pricing.premium),
      includedPages: 15,
      additionalPagePrice: 500,
      deliveryEstimate: "3–5 weeks",
      description: `End-to-end custom ${name.toLowerCase()} platform with secure backend, automation, and hardening.`,
      includes: packageFeatures.premium,
      includedFeatureSlugs: includedFeatureSlugs?.premium ?? [
        "whatsapp-integration",
        "database-integration",
        "authentication",
        "rbac",
        "admin-dashboard",
        "cms",
        "security-enhancements",
      ],
    },
  ];
}

const CATEGORY_SEEDS: CategorySeed[] = [
  {
    slug: "business",
    name: "Business",
    description:
      "Authority-building business headquarters featuring company profiles, structured service pages, lead capture, CRM workflows, and inquiry automation.",
    iconName: "Briefcase",
    featured: true,
    services: ["Company profile", "Services", "Lead generation", "CRM integration", "AI workflows"],
    pricing: { basic: 12000, professional: 25000, premium: 45000 },
    packageFeatures: {
      basic: [
        "Responsive design across mobile, tablet & desktop",
        "Standard company profile & services pages",
        "Lead capture & contact forms",
        "WhatsApp integration",
        "Basic SEO setup",
        "Production deployment",
      ],
      professional: [
        "Custom UI/UX tailored to brand positioning",
        "Advanced responsive design & animations",
        "Lead generation funnels & CRM API integration",
        "Backend & inquiry database integration",
        "Admin content management for services & testimonials",
        "SEO & Core Web Vitals optimization",
      ],
      premium: [
        "Custom full-stack business architecture",
        "Client & team authentication with role-based access",
        "Secure backend & lead management database",
        "Online invoice or consultation payment integration",
        "Advanced admin & lead analytics dashboard",
        "Security hardening & automated workflows",
      ],
    },
  },
  {
    slug: "corporate",
    name: "Corporate",
    description:
      "Structured enterprise web presence built for company information, executive leadership, investor relations, and careers portals.",
    iconName: "Building2",
    services: ["Company information", "Leadership", "Investor relations", "Careers"],
    pricing: { basic: 20000, professional: 45000, premium: 85000 },
    packageFeatures: {
      basic: [
        "Responsive enterprise design",
        "Standard company info, leadership & contact pages",
        "Corporate inquiry & media contact forms",
        "WhatsApp integration",
        "Basic SEO & structured metadata",
      ],
      professional: [
        "Custom corporate UI/UX system",
        "Leadership, investor relations & governance modules",
        "Careers portal & applicant database integration",
        "Admin content management for filings & job listings",
        "SEO & performance optimization",
      ],
      premium: [
        "Custom multi-division corporate architecture",
        "Investor & employee authentication with role-based access",
        "Secure backend & document repository database",
        "Advanced admin dashboard for IR, HR & press releases",
        "Automated testing & security hardening",
      ],
    },
  },
  {
    slug: "portfolio",
    name: "Portfolio",
    description:
      "Editorial showcases for architects, creative directors, and studios featuring project galleries, case studies, personal branding, and interactive previews.",
    iconName: "Frame",
    featured: true,
    services: ["Project galleries", "Case studies", "Personal branding", "Interactive showcase"],
    pricing: { basic: 8000, professional: 18000, premium: 35000 },
    packageFeatures: {
      basic: [
        "Responsive design",
        "Standard Home, Projects, About & Contact pages",
        "Project inquiry contact forms",
        "WhatsApp integration",
        "Basic SEO",
      ],
      professional: [
        "Custom editorial portfolio UI/UX",
        "Filterable project galleries & deep-dive case studies",
        "Admin CMS for adding projects & media",
        "SEO & image performance optimization",
      ],
      premium: [
        "Custom monograph & brand architecture",
        "Private client-review portal with authentication & RBAC",
        "Secure backend & media case-study database",
        "Paid consultation payment integration",
        "Admin portfolio & client-access dashboard",
      ],
    },
  },
  {
    slug: "agency",
    name: "Agency",
    description:
      "High-impact digital showrooms for creative and technology agencies with agency services, portfolio, testimonials, and client portal capabilities.",
    iconName: "Compass",
    featured: true,
    services: ["Agency services", "Portfolio", "Testimonials", "Client portal"],
    pricing: { basic: 15000, professional: 35000, premium: 65000 },
    packageFeatures: {
      basic: [
        "Responsive agency design",
        "Standard Services, Portfolio, Testimonials & Contact pages",
        "Project brief contact forms",
        "WhatsApp integration",
        "Basic SEO",
      ],
      professional: [
        "Custom agency UI/UX & visual identity",
        "Filterable portfolio & client testimonial modules",
        "Backend & CRM inquiry database integration",
        "Admin content management for case studies & team",
      ],
      premium: [
        "Custom full-stack agency platform architecture",
        "Client portal authentication & role-based access",
        "Retainer & milestone payment integration",
        "Advanced client & admin project dashboard",
      ],
    },
  },
  {
    slug: "ecommerce",
    name: "E-commerce",
    description:
      "Conversion-ready online storefronts built around product discovery, cart flows, secure checkout, payment gateways, inventory, and order management.",
    iconName: "ShoppingBag",
    featured: true,
    services: ["Products", "Cart", "Checkout", "Payments", "Inventory", "Orders"],
    pricing: { basic: 30000, professional: 65000, premium: 150000 },
    packageFeatures: {
      basic: [
        "Responsive storefront design",
        "Standard product catalog, product detail & inquiry pages",
        "WhatsApp order & catalog integration",
        "Basic product SEO",
      ],
      professional: [
        "Custom storefront UI/UX",
        "Shopping cart, checkout & payment gateway integration",
        "Backend & inventory/order database integration",
        "Admin product, pricing & order content management",
      ],
      premium: [
        "Custom scalable commerce architecture",
        "Customer & store-staff authentication with RBAC",
        "Multi-method payment integration",
        "Advanced admin dashboard (orders, inventory, analytics)",
      ],
    },
  },
  {
    slug: "restaurant",
    name: "Restaurant",
    description:
      "Hospitality platforms tailored for restaurants and cafes featuring curated menus, table reservations, online ordering, and delivery workflows.",
    iconName: "UtensilsCrossed",
    featured: true,
    services: ["Menu", "Reservations", "Online ordering", "Delivery"],
    pricing: { basic: 12000, professional: 25000, premium: 50000 },
    packageFeatures: {
      basic: [
        "Responsive hospitality design",
        "Standard Menu, Story, Gallery & Location pages",
        "Table & private dining contact forms",
        "WhatsApp reservation integration",
      ],
      professional: [
        "Custom dining UI/UX",
        "Table reservation backend & booking database",
        "Admin menu, daily specials & pricing management",
        "Local SEO & speed optimization",
      ],
      premium: [
        "Custom restaurant & multi-outlet architecture",
        "Customer & staff authentication with RBAC",
        "Direct online ordering & pre-paid booking payments",
        "Advanced admin dashboard (orders, tables & delivery)",
      ],
    },
  },
  {
    slug: "hotel",
    name: "Hotel",
    description:
      "Boutique hotel and resort platforms showcasing room categories, availability, direct bookings, online payments, and guest concierge flows.",
    iconName: "BedDouble",
    featured: true,
    services: ["Rooms", "Availability", "Bookings", "Payments", "Concierge"],
    pricing: { basic: 25000, professional: 55000, premium: 120000 },
    packageFeatures: {
      basic: [
        "Responsive hotel design",
        "Standard Rooms, Amenities, Dining & Contact pages",
        "Stay & event inquiry forms",
        "WhatsApp concierge integration",
      ],
      professional: [
        "Custom luxury hospitality UI/UX",
        "Room availability & booking backend/database integration",
        "Admin room inventory & seasonal rate management",
      ],
      premium: [
        "Custom multi-property hotel architecture",
        "Guest & hotel-staff authentication with RBAC",
        "Direct room & package payment gateway integration",
        "Advanced admin dashboard (occupancy & concierge desk)",
      ],
    },
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    description:
      "Architectural property showcases with structured listings, multi-criteria search filters, interactive location maps, and virtual walkthroughs.",
    iconName: "Home",
    featured: true,
    services: ["Property listings", "Filters", "Maps", "Virtual tours"],
    pricing: { basic: 25000, professional: 60000, premium: 150000 },
    packageFeatures: {
      basic: [
        "Responsive property showcase design",
        "Featured Projects, Residences, About & Contact pages",
        "Site-visit & brochure request forms",
        "WhatsApp agent desk integration",
      ],
      professional: [
        "Custom architectural real-estate UI/UX",
        "Property listings with search filters & interactive maps",
        "Backend & property/lead database integration",
        "Admin property listing & availability management",
      ],
      premium: [
        "Custom proptech & developer portal architecture",
        "Buyer, broker & admin authentication with RBAC",
        "Booking token payment integration",
        "Advanced admin & broker lead-management dashboard",
      ],
    },
  },
  {
    slug: "saas",
    name: "SaaS",
    description:
      "Software platforms engineered for product pages, user authentication, subscription plans, interactive dashboards, and recurring billing.",
    iconName: "Layers",
    featured: true,
    services: ["Product pages", "Authentication", "Subscriptions", "Dashboards", "Billing"],
    pricing: { basic: 30000, professional: 75000, premium: 200000 },
    packageFeatures: {
      basic: [
        "Responsive SaaS marketing design",
        "Product, Pricing, FAQ & Contact pages",
        "Demo & trial request forms",
        "WhatsApp sales integration",
      ],
      professional: [
        "Custom SaaS UI/UX & component system",
        "User authentication & workspace backend integration",
        "Scalable database & REST/GraphQL API integration",
        "Admin CMS for changelog & docs",
      ],
      premium: [
        "Custom multi-tenant SaaS application architecture",
        "Full authentication, SSO & role-based access control",
        "Recurring subscriptions & automated billing integration",
        "Advanced user & admin analytics dashboards",
      ],
    },
  },
  {
    slug: "startup",
    name: "Startup",
    description:
      "High-velocity launch sites built for product showcases, early-access waitlists, investor information, and guided user onboarding.",
    iconName: "Rocket",
    services: ["Product showcase", "Waitlist", "Investor information", "Onboarding"],
    pricing: { basic: 12000, professional: 30000, premium: 65000 },
    packageFeatures: {
      basic: [
        "Responsive launch design",
        "Product, Vision, Investor & Contact pages",
        "Waitlist & contact forms",
        "WhatsApp founder/support integration",
      ],
      professional: [
        "Custom startup brand UI/UX",
        "Waitlist & early-access backend/database integration",
        "Analytics, CRM & email API integration",
        "Admin waitlist & investor updates management",
      ],
      premium: [
        "Custom scalable launch platform architecture",
        "Early-adopter onboarding with authentication & RBAC",
        "Advanced admin traction, referral & waitlist dashboard",
        "Automated waitlist invites & drip onboarding",
      ],
    },
  },
  {
    slug: "education",
    name: "Education",
    description:
      "Structured learning platforms built for course catalogs, LMS workflows, student portals, online assessments, and digital certificates.",
    iconName: "GraduationCap",
    services: ["Courses", "LMS", "Student portal", "Exams", "Certificates"],
    pricing: { basic: 20000, professional: 45000, premium: 100000 },
    packageFeatures: {
      basic: [
        "Responsive academy design",
        "Courses, Curriculum, Faculty & Contact pages",
        "Admissions & syllabus inquiry forms",
        "WhatsApp admissions integration",
      ],
      professional: [
        "Custom EdTech & academy UI/UX",
        "Course enrollment backend & student database",
        "Admin CMS for courses, batches & faculty",
      ],
      premium: [
        "Custom LMS & e-learning architecture",
        "Student, instructor & admin authentication with RBAC",
        "Course fee & subscription payment integration",
        "Advanced LMS dashboard (exams & certificates)",
      ],
    },
  },
  {
    slug: "healthcare",
    name: "Healthcare",
    description:
      "Trustworthy medical and clinic platforms offering doctor profiles, appointment scheduling, patient portals, and teleconsultation workflows.",
    iconName: "HeartPulse",
    services: ["Doctor profiles", "Appointments", "Patient portal", "Teleconsultation"],
    pricing: { basic: 15000, professional: 35000, premium: 75000 },
    packageFeatures: {
      basic: [
        "Responsive clinic & practice design",
        "Treatments, Doctors, Clinic Info & Contact pages",
        "Appointment request contact forms",
        "WhatsApp appointment desk integration",
      ],
      professional: [
        "Custom calm healthcare UI/UX",
        "Slot-based appointment booking backend & database",
        "Admin management for doctor schedules & services",
      ],
      premium: [
        "Custom digital clinic & patient platform architecture",
        "Patient, doctor & staff authentication with RBAC",
        "Consultation booking payment integration",
        "Advanced patient portal & clinic admin dashboard",
      ],
    },
  },
  {
    slug: "finance",
    name: "Finance",
    description:
      "Disciplined institutional interfaces for advisory and fintech brands featuring financial services, calculators, dashboards, and secure integrations.",
    iconName: "Landmark",
    featured: true,
    services: ["Financial services", "Calculators", "Dashboards", "Secure integrations"],
    pricing: { basic: 25000, professional: 60000, premium: 150000 },
    packageFeatures: {
      basic: [
        "Responsive institutional design",
        "Advisory Services, Governance, Insights & Contact pages",
        "Confidential consultation forms",
        "WhatsApp advisory desk integration",
      ],
      professional: [
        "Custom fintech & advisory UI/UX",
        "Interactive financial calculators (EMI, SIP, ROI)",
        "Secure backend & client inquiry database",
        "Admin content management for insights & compliance notices",
      ],
      premium: [
        "Custom financial & wealth platform architecture",
        "Client & advisor authentication with strict RBAC",
        "Advanced portfolio analytics & compliance dashboard",
        "Automated reporting & client onboarding workflows",
      ],
    },
  },
  {
    slug: "landing-page",
    name: "Landing Page",
    description:
      "Focused high-conversion campaign pages engineered with crisp lead capture forms, A/B experimentation readiness, and analytics tracking.",
    iconName: "Sparkles",
    featured: true,
    services: ["Conversion pages", "Lead forms", "A/B testing", "Analytics"],
    pricing: { basic: 5000, professional: 12000, premium: 25000 },
    packageFeatures: {
      basic: [
        "Responsive single-page conversion layout",
        "Hero, value, proof & FAQ sections",
        "Lead capture & contact forms",
        "WhatsApp quick-action integration",
      ],
      professional: [
        "Custom conversion-focused UI/UX",
        "Lead capture backend & database storage",
        "CRM, webhook & conversion analytics API integration",
        "Admin editable campaign copy & offer blocks",
      ],
      premium: [
        "Custom multi-variant conversion architecture",
        "A/B testing routing & experiment configuration",
        "Direct single-offer checkout or booking payment integration",
        "Conversion & funnel analytics admin dashboard",
      ],
    },
  },
  {
    slug: "event",
    name: "Event",
    description:
      "Summit, conference, and exhibition websites built for event details, speaker lineups, attendee registration, ticketing, and QR check-in.",
    iconName: "CalendarDays",
    services: ["Event details", "Speakers", "Registration", "Ticketing", "QR check-in"],
    pricing: { basic: 10000, professional: 25000, premium: 55000 },
    packageFeatures: {
      basic: [
        "Responsive event website design",
        "Overview, Schedule, Speakers & Venue pages",
        "RSVP & sponsor contact forms",
        "WhatsApp attendee desk integration",
      ],
      professional: [
        "Custom conference & event UI/UX",
        "Attendee registration backend & database",
        "Admin management for speakers, sessions & schedules",
      ],
      premium: [
        "Custom event & ticketing platform architecture",
        "Attendee, speaker & organizer authentication with RBAC",
        "Integrated ticket & pass payment gateway",
        "Advanced admin dashboard with live QR check-in scanner",
      ],
    },
  },
  {
    slug: "personal",
    name: "Personal",
    description:
      "Minimal personal flagship websites for founders, authors, consultants, and speakers featuring personal branding, biography, experience, and blog.",
    iconName: "User",
    services: ["Personal branding", "Biography", "Experience", "Blog"],
    pricing: { basic: 5000, professional: 12000, premium: 25000 },
    packageFeatures: {
      basic: [
        "Responsive personal flagship design",
        "Home, Biography, Experience & Contact pages",
        "Speaking & inquiry contact forms",
        "WhatsApp direct connect integration",
      ],
      professional: [
        "Custom personal brand UI/UX",
        "Blog/articles & experience timeline CMS",
        "Newsletter & social feed API integration",
      ],
      premium: [
        "Custom personal platform architecture",
        "Subscriber or mentoring authentication with RBAC",
        "Paid advisory booking or newsletter payments",
        "Admin publishing & booking dashboard",
      ],
    },
  },
  {
    slug: "blog-magazine",
    name: "Blog / Magazine",
    description:
      "Typographic editorial publishing platforms structured around articles, categories, headless CMS workflows, memberships, and paid subscriptions.",
    iconName: "BookOpen",
    services: ["Articles", "Categories", "CMS", "Memberships", "Subscriptions"],
    pricing: { basic: 12000, professional: 30000, premium: 70000 },
    packageFeatures: {
      basic: [
        "Responsive editorial layout",
        "Articles, Categories, About & Contact pages",
        "Reader & contributor contact forms",
        "WhatsApp editorial community integration",
      ],
      professional: [
        "Custom magazine & publication UI/UX",
        "Multi-category CMS & publishing backend/database",
        "Admin editorial management for authors, tags & issues",
      ],
      premium: [
        "Custom digital publishing & membership architecture",
        "Subscriber, author & editor authentication with RBAC",
        "Paid memberships & recurring subscription payments",
        "Advanced editorial, paywall & readership admin dashboard",
      ],
    },
  },
  {
    slug: "creative",
    name: "Creative",
    description:
      "Expressive motion-driven interactive web showcases crafted for ambitious visual storytelling, spatial showcases, and experiential launches.",
    iconName: "Wand2",
    services: ["Interactive motion", "Custom shaders", "Experiential UI", "Creative showcases"],
    pricing: { basic: 25000, professional: 60000, premium: 150000 },
    packageFeatures: {
      basic: [
        "Responsive creative design",
        "Showcase, concept & contact pages",
        "Commission inquiry contact forms",
        "WhatsApp studio integration",
      ],
      professional: [
        "Custom art-directed UI/UX",
        "Interactive motion choreography with reduced-motion fallbacks",
        "Admin content management for interactive chapters",
      ],
      premium: [
        "Custom interactive canvas & physics/camera choreography",
        "Private preview authentication & RBAC",
        "Digital drop or commission payment integration",
        "Custom admin showcase & scene-control dashboard",
      ],
    },
  },
  {
    slug: "other",
    name: "Other",
    description:
      "Custom business-specific digital solutions tailored around specialized industries, unique operational workflows, and hybrid architectures.",
    iconName: "Grid3x3",
    services: ["Custom business-specific solutions", "Tailored workflows", "Specialized integrations"],
    pricing: { basic: 15000, professional: 40000, premium: 100000 },
    packageFeatures: {
      basic: [
        "Responsive design",
        "Standard pages structured to your niche",
        "Custom inquiry contact forms",
        "WhatsApp integration",
      ],
      professional: [
        "Custom UI/UX for your industry workflow",
        "Backend & database integration where required",
        "Third-party API integration & admin CMS",
      ],
      premium: [
        "Custom domain-specific system architecture",
        "Authentication & role-based access control",
        "Payment integration & advanced custom admin dashboard",
      ],
    },
  },
];

export const WEBSITE_CATEGORIES: WebsiteCategory[] = CATEGORY_SEEDS.map((seed) => ({
  slug: seed.slug,
  name: seed.name,
  description: seed.description,
  iconName: seed.iconName,
  featured: seed.featured,
  services: seed.services,
  pricing: seed.pricing,
  packages: buildCategoryPackages(seed),
}));

export const CATEGORY_MAP: Record<CategorySlug, WebsiteCategory> =
  WEBSITE_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.slug] = category;
      return acc;
    },
    {} as Record<CategorySlug, WebsiteCategory>
  );

export function getCategoryBySlug(slug: string): WebsiteCategory | undefined {
  return WEBSITE_CATEGORIES.find((cat) => cat.slug === slug);
}
