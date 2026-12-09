import type { Website } from "@/types/studio";

export const WEBSITES: Website[] = [
  {
    id: "advocates-management-application",
    slug: "advocates-management-application",
    name: "Advocates Management Application",
    tagline: "Legal Practice, Case Records & Multi-Role Portal Platform",
    category: "saas",
    categoryLabel: "Legal Technology / Advocate Management",
    shortDescription:
      "A professional digital platform designed for advocates and law firms to manage their daily legal activities, client information, case records, and office operations efficiently.",
    description:
      "A professional digital platform designed for advocates and law firms to manage their daily legal activities, client information, case records, and office operations efficiently. Features dedicated Client, Advocate, and Admin portals with case tracking, document vaults, consultation scheduling, verification approvals, and platform analytics.",
    purpose:
      "Unify daily legal practice operations — connecting clients seeking legal representation with verified advocates, structured case timelines, document repositories, and centralized administrative governance.",
    targetAudience:
      "Independent advocates, chambers, law firms, and legal practices managing client consultations, active court cases, documents, and internal operations.",
    designConcept:
      "Dual-theme (Dark and Light) executive web interface featuring persistent role sidebars, high-contrast status pills, timeline progress indicators, interactive trend charts, and clean form workflows.",
    mainFunctionality:
      "Role-based Client and Advocate registration, client case portfolio and document upload, advocate directory booking, advocate verification gate and consultation rate controls, structured case document folders, Bar Council approval workflows, case analytics, and system settings.",
    image:
      "/images/websites/advocates-management-application/01-landing-hero-dark.jpg",
    gallery: [
      {
        id: "adv-landing-dark",
        label: "Landing Page (Dark)",
        viewport: "desktop",
        moduleGroup: "Public & Onboarding",
        width: 1024,
        height: 535,
        src: "/images/websites/advocates-management-application/01-landing-hero-dark.jpg",
        alt: "Advocates Management Application dark mode landing hero showing legal platform stats and consultation CTAs",
        caption:
          "Public dark-theme hero introducing the legal workflow platform with Create Account, Instant Consult, and Login CTAs plus summary highlights.",
      },
      {
        id: "adv-register-portrait",
        label: "Role Registration",
        viewport: "mobile",
        moduleGroup: "Public & Onboarding",
        width: 792,
        height: 982,
        src: "/images/websites/advocates-management-application/02-role-registration-portrait.jpg",
        alt: "Advocates Management Application registration form with Client and Advocate role selection toggle",
        caption:
          "Role-aware Create Account onboarding allowing sign-up as either a Client or an Advocate with phone and policy verification.",
      },
      {
        id: "adv-landing-light",
        label: "Landing Page (Light)",
        viewport: "desktop",
        moduleGroup: "Public & Onboarding",
        width: 1024,
        height: 537,
        src: "/images/websites/advocates-management-application/03-landing-hero-light.jpg",
        alt: "Advocates Management Application light mode landing hero with theme toggle switcher",
        caption:
          "Complete light-theme counterpart for the public entry experience toggled seamlessly from the top navigation bar.",
      },
      {
        id: "adv-client-dashboard",
        label: "Client Dashboard",
        viewport: "desktop",
        moduleGroup: "Client Portal",
        width: 1024,
        height: 529,
        src: "/images/websites/advocates-management-application/04-client-dashboard.jpg",
        alt: "Client portal overview dashboard displaying quick consultation actions, case timeline, and assigned advocate",
        caption:
          "Client Overview featuring quick actions (Book Consultation, Pay Invoice due indicator), Recent Case Activity timeline, and assigned advocate card.",
      },
      {
        id: "adv-client-cases",
        label: "Client My Cases",
        viewport: "desktop",
        moduleGroup: "Client Portal",
        width: 1024,
        height: 530,
        src: "/images/websites/advocates-management-application/05-client-my-cases.jpg",
        alt: "Client portal My Cases screen listing active legal matters with completion progress bars",
        caption:
          "Categorized case portfolio (Civil, Corporate, Labor) with Active, Pending, and Declined request tabs, advocate assignment, and timeline tracking.",
      },
      {
        id: "adv-client-documents",
        label: "Client Documents",
        viewport: "desktop",
        moduleGroup: "Client Portal",
        width: 1024,
        height: 531,
        src: "/images/websites/advocates-management-application/06-client-documents.jpg",
        alt: "Client portal document upload area and uploaded legal file cards with review status",
        caption:
          "Drag-and-drop legal document uploader (PDF/JPG/PNG up to 50MB) paired with searchable files showing Verified and Pending Review status badges.",
      },
      {
        id: "adv-client-consultations",
        label: "Book Consultations",
        viewport: "desktop",
        moduleGroup: "Client Portal",
        width: 1024,
        height: 533,
        src: "/images/websites/advocates-management-application/07-client-consultations-booking.jpg",
        alt: "Client portal advocate directory and consultation slot booking workspace",
        caption:
          "Searchable advocate directory showing specialty, ratings, experience, hourly INR rates, same-day availability, and time-slot selection panel.",
      },
      {
        id: "adv-advocate-dashboard",
        label: "Advocate Verification",
        viewport: "desktop",
        moduleGroup: "Advocate Portal",
        width: 1024,
        height: 524,
        src: "/images/websites/advocates-management-application/08-advocate-verification-dashboard.jpg",
        alt: "Advocate portal dashboard showing pending credential verification notice and practice KPIs",
        caption:
          "Advocate overview incorporating an account verification gate before public listing alongside active cases, hearings, messages, requests, and billing metrics.",
      },
      {
        id: "adv-advocate-consultations",
        label: "Advocate Consultations",
        viewport: "desktop",
        moduleGroup: "Advocate Portal",
        width: 1024,
        height: 530,
        src: "/images/websites/advocates-management-application/09-advocate-consultations-earnings.jpg",
        alt: "Advocate portal consultations screen with pending video/chat requests, booking toggle, and rate controls",
        caption:
          "Advocate consultation workflow with Video/Chat request Accept & Decline actions, booking availability toggle, configurable hourly rate, and session revenue.",
      },
      {
        id: "adv-advocate-documents",
        label: "Advocate Doc Vault",
        viewport: "desktop",
        moduleGroup: "Advocate Portal",
        width: 1024,
        height: 535,
        src: "/images/websites/advocates-management-application/10-advocate-document-repository.png",
        alt: "Advocate portal document management repository with folders sidebar and storage quota indicator",
        caption:
          "Advocate Document Management vault organized by folder (Case Filings, Evidence Files, Legal Templates) with search and storage usage indicator.",
      },
      {
        id: "adv-admin-dashboard",
        label: "Admin Dashboard",
        viewport: "desktop",
        moduleGroup: "Admin Portal",
        width: 1024,
        height: 538,
        src: "/images/websites/advocates-management-application/11-admin-dashboard-overview.jpg",
        alt: "Admin portal dashboard showing active advocate metrics, donut charts, system pulse, and live audit feed",
        caption:
          "Admin portal overview uniting advocate status donut distribution, System Pulse live court indicators, and Real-time System Audit Feed.",
      },
      {
        id: "adv-admin-approvals",
        label: "Advocate Approvals",
        viewport: "desktop",
        moduleGroup: "Admin Portal",
        width: 1024,
        height: 536,
        src: "/images/websites/advocates-management-application/12-admin-advocate-approvals.jpg",
        alt: "Admin portal pending advocate applications queue displaying Bar Council ID and court details",
        caption:
          "Approval & Control queue displaying applicant specialty, experience, Bar Council ID, court level, application date, and Approve/Reject actions.",
      },
      {
        id: "adv-admin-reports",
        label: "Reports & Analytics",
        viewport: "desktop",
        moduleGroup: "Admin Portal",
        width: 1024,
        height: 541,
        src: "/images/websites/advocates-management-application/13-admin-reports-analytics.png",
        alt: "Admin portal reports and analytics dashboard showing case resolution percentages and export report button",
        caption:
          "Platform KPI summary (Total, Active, Resolved with success rate, Pending, Instant Consults) alongside exportable Monthly Case Statistics.",
      },
      {
        id: "adv-admin-case-trends",
        label: "Case Trend Charts",
        viewport: "desktop",
        moduleGroup: "Admin Portal",
        width: 1024,
        height: 536,
        src: "/images/websites/advocates-management-application/14-admin-case-trends-chart.jpg",
        alt: "Admin portal interactive monthly multi-series case status trend line chart",
        caption:
          "Interactive monthly analytics view charting Active, In Progress, Completed, Rejected, and Failed cases across timeframes.",
      },
      {
        id: "adv-admin-settings",
        label: "System Settings",
        viewport: "desktop",
        moduleGroup: "Admin Portal",
        width: 1024,
        height: 538,
        src: "/images/websites/advocates-management-application/15-admin-system-settings.jpg",
        alt: "Admin portal system settings form covering general identity, IST timezone, and maintenance mode",
        caption:
          "Multi-tab System Settings panel covering branding fields, default language, IST timezone, and platform-wide Maintenance Mode toggle.",
      },
    ],
    demoUrl: "https://legal24-kvw8.vercel.app/",
    technologies: [],
    capabilityTags: [
      "Client Portal",
      "Advocate Portal",
      "Admin Analytics",
      "Dark & Light UI",
    ],
    features: [
      "Dual-theme (Dark & Light) public landing page & navigation",
      "Client and Advocate role-based account registration onboarding",
      "Client dashboard with quick consultation & invoice status actions",
      "Case portfolio tracking with Civil, Corporate & Labor status bars",
      "Client drag-and-drop document upload with verification states",
      "Searchable advocate directory with consultation slot booking",
      "Advocate verification gate prior to client directory listing",
      "Advocate consultation requests, availability toggle & hourly rate control",
      "Advocate document repository with organized folders & storage quota",
      "Admin Bar Council ID & court-level advocate approval queue",
      "Admin realtime audit feed, case trend charts & report export",
      "Platform system settings with IST timezone & maintenance mode switch",
    ],
    keyBenefits: [
      {
        title: "Three Role-Tailored Portals",
        description:
          "Dedicated workspace interfaces for Clients, Advocates, and Platform Administrators ensure each user sees only relevant legal workflows and controls.",
      },
      {
        title: "Transparent Case & Timeline Tracking",
        description:
          "Clients monitor active requests, consultation progress, court filing milestones, and advocate assignments from structured portfolio cards.",
      },
      {
        title: "Verified Onboarding & Document Vaults",
        description:
          "Pending advocates pass credential and Bar Council ID checks before listing, while both sides manage categorized legal files safely.",
      },
      {
        title: "Live Operations & Reporting Visibility",
        description:
          "Administrators supervise system pulse metrics, approval queues, monthly case outcome trends, and maintenance controls in real time.",
      },
    ],
    applicationModules: [
      {
        id: "mod-onboarding-theme",
        title: "Public Entry & Role-Based Registration",
        role: "Public & Onboarding",
        description:
          "Dark and light landing interface with Instant Consult entry and dual Client/Advocate registration onboarding.",
        screenshotId: "adv-register-portrait",
      },
      {
        id: "mod-client-cases",
        title: "Client Overview & Case Portfolio",
        role: "Client Portal",
        description:
          "Tracks active matters, pending/declined requests, advocate assignments, invoice status, and milestone timelines.",
        screenshotId: "adv-client-cases",
      },
      {
        id: "mod-client-consultations",
        title: "Advocate Directory & Slot Scheduling",
        role: "Client Portal",
        description:
          "Search advocates by specialty or name, compare experience and hourly rates, and book available consultation slots.",
        screenshotId: "adv-client-consultations",
      },
      {
        id: "mod-document-vaults",
        title: "Dual Legal Document Repositories",
        role: "Client & Advocate Portals",
        description:
          "Client PDF/image file upload with verification states paired with an advocate folder vault (Case Filings, Evidence, Templates) and storage meter.",
        screenshotId: "adv-advocate-documents",
      },
      {
        id: "mod-advocate-practice",
        title: "Advocate Verification, Bookings & Earnings",
        role: "Advocate Portal",
        description:
          "Verification-gated advocate dashboard alongside consultation request approvals (Video/Chat), booking availability toggle, and rate controls.",
        screenshotId: "adv-advocate-consultations",
      },
      {
        id: "mod-admin-approvals",
        title: "Bar Council Approval & Governance Queue",
        role: "Admin Portal",
        description:
          "Administrators verify advocate credentials, Bar Council IDs, practice areas, and court levels with one-click Approve or Reject controls.",
        screenshotId: "adv-admin-approvals",
      },
      {
        id: "mod-admin-analytics",
        title: "Realtime Audit Feed & Case Trend Analytics",
        role: "Admin Portal",
        description:
          "Interactive donut and multi-series trend graphs, system pulse indicators, live audit activity feed, and exportable monthly statistics.",
        screenshotId: "adv-admin-case-trends",
      },
      {
        id: "mod-admin-settings",
        title: "Platform Configuration & Maintenance Controls",
        role: "Admin Portal",
        description:
          "Tabbed system settings for platform identity, contact info, language, IST timezone, and maintenance mode toggle.",
        screenshotId: "adv-admin-settings",
      },
    ],
    packages: [],
    price: null,
    pricingTier: "custom",
    availability: "Available for Customization",
    featured: true,
    isActive: true,
    releaseDate: "2026-12-09",
    highlights: {
      architecture: "Multi-Role Portal Suite (Client, Advocate & Admin)",
      responsiveness: "Dark & Light Modes with Responsive Workspace Views",
      deliveryFormat: "Custom Deployment & Branding Scope on Enquiry",
    },
  },
  {
    id: "pj-essence",
    slug: "pj-essence",
    name: "PJ Essence",
    tagline: "Active Haute Parfumerie & Attars E-Commerce Build (Progress Showcase)",
    category: "ecommerce",
    categoryLabel: "Luxury Perfumery & E-Commerce",
    shortDescription:
      "An active luxury fragrance and bespoke attar storefront currently being built for a client — displayed strictly as a work-in-progress engineering showcase to build client trust.",
    description:
      "PJ Essence is an ongoing client commission for a haute parfumerie and artisanal attar store. Shared transparently while in active development (not offered for sale or template resale) so prospective clients can evaluate real storefront UI polish, olfactory product merchandising, seasonal vault discovery, and responsive mobile engineering.",
    purpose:
      "Demonstrate live engineering progress and real storefront craftsmanship to build trust with prospective clients looking for custom web and e-commerce builds.",
    targetAudience:
      "Prospective business and retail clients reviewing active studio craft and custom storefront capabilities (this project itself is an exclusive client commission and is not for resale).",
    designConcept:
      "Warm alabaster editorial background with crisp serif display typography, deep burgundy highlights, structured category cards, interactive olfactory note tags, and mobile-first drawer polish.",
    mainFunctionality:
      "Fragrance collection storytelling (Customized Perfumes, Ready-Made Perfumes, Pure Artisanal Attars, Car Perfumes, Room Fresheners), multi-facet scent & persona filtering, Seasonal Vault explorer, ML variant and combo pricing toggles, image gallery slider, Scent Quiz navigation, and admin management bar.",
    image: "/images/websites/pj-essence/02-product-detail-cherry-desktop.jpg",
    gallery: [
      {
        id: "pj-product-detail-cherry",
        label: "Fragrance Detail View",
        viewport: "desktop",
        moduleGroup: "Product Experience",
        width: 1024,
        height: 541,
        src: "/images/websites/pj-essence/02-product-detail-cherry-desktop.jpg",
        alt: "PJ Essence desktop Cherry Extrait de Parfum detail view showing olfactory pyramid notes and ML size selector",
        caption:
          "Editorial product detail layout featuring Top/Heart/Base fragrance note pills, 30 ML / 50 ML size buttons, combo offer badge, and multi-slide visual carousel.",
      }, 
      {
        id: "pj-editorial-categories",
        label: "Landing & Collections",
        viewport: "desktop",
        moduleGroup: "Storefront & Navigation",
        width: 1024,
        height: 537,
        src: "/images/websites/pj-essence/01-editorial-categories-desktop.jpg",
        alt: "PJ Essence desktop hero showing Expressions of Olfactory Luxury and five fragrance category cards",
        caption:
          "Desktop header navigation (Discover Notes, Scent Quiz, Winter Edition, Pure Attars, Bespoke Atelier, Admin) paired with five luxury fragrance category cards.",
      },
      {
        id: "pj-seasonal-vault",
        label: "Seasonal Vault Explorer",
        viewport: "desktop",
        moduleGroup: "Seasonal & Catalog Filtering",
        width: 1024,
        height: 535,
        src: "/images/websites/pj-essence/03-seasonal-vault-desktop.jpg",
        alt: "PJ Essence desktop Seasonal Vault grid showing Winter Curated Formulations with season tabs",
        caption:
          "Interactive Seasonal Vault switcher (Winter, Spring, Summer, Autumn) displaying curated fragrance cards with gender/season tags and quick add actions.",
      },
      {
        id: "pj-catalog-attars",
        label: "Attars Catalog & Filters",
        viewport: "desktop",
        moduleGroup: "Seasonal & Catalog Filtering",
        width: 1024,
        height: 538,
        src: "/images/websites/pj-essence/04-catalog-attars-desktop.jpg",
        alt: "PJ Essence desktop artisanal attars catalog showing scent note search, persona, season, and sort filters",
        caption:
          "Multi-facet catalog grid with collection pills, note search input, Persona and Season dropdowns, Sort controls, Reset Filters, and attar product cards.",
      },
      {
        id: "pj-mobile-debonair",
        label: "Mobile Scent Detail",
        viewport: "mobile",
        moduleGroup: "Responsive Mobile UI",
        width: 421,
        height: 886,
        src: "/images/websites/pj-essence/05-mobile-detail-debonair.jpg",
        alt: "PJ Essence portrait mobile screen displaying Debonair perfume slider carousel and olfactory note breakdown",
        caption:
          "Responsive mobile fragrance page featuring touch slider controls (01 / 08), Top/Heart/Base note pills, and 30 ML / 50 ML variant selector.",
      },
      {
        id: "pj-mobile-diffuser",
        label: "Mobile Filter & Listing",
        viewport: "mobile",
        moduleGroup: "Responsive Mobile UI",
        width: 447,
        height: 889,
        src: "/images/websites/pj-essence/06-mobile-catalog-diffuser.jpg",
        alt: "PJ Essence portrait mobile catalog view showing season dropdown filter and Coastal Escape car perfume card",
        caption:
          "Portrait mobile catalog filtering interface with Season/Sort selectors, Reset Filters action, and Coastal Escape hanging car diffuser product card.",
      },
    ],
    demoUrl: "https://pj-essence.vercel.app/",
    technologies: [],
    capabilityTags: [
      "Work in Progress",
      "Not for Sale",
      "Luxury E-Commerce UI",
      "Desktop + Mobile",
    ],
    features: [
      "Header navigation with Discover Notes, Scent Quiz, Winter Edition, Bespoke Atelier & Admin link",
      "5 curated fragrance collections (Customized Perfumes, Ready-Made, Attars, Car Perfumes, Room Mists)",
      "Product detail view with Top, Heart, and Base olfactory note breakdowns",
      "Volume selector (30 ML / 50 ML) alongside multi-bottle combo offer strip",
      "Multi-image fragrance bottle carousel with previous/next and slide progress indicators",
      "Seasonal Vault browser filtering Winter, Spring, Summer, and Autumn collections",
      "Search by fragrance notes combined with Persona, Season, and Sort catalog controls",
      "Dedicated portrait mobile experience preserving filters, carousels, and variant selectors",
    ],
    keyBenefits: [
      {
        title: "Real Active Client Build (Not a Mockup)",
        description:
          "Currently engineered live for our client — shared openly so prospective businesses can see authentic development craft and attention to detail.",
      },
      {
        title: "Editorial Luxury Storefront Craft",
        description:
          "Bespoke color palette, serif hierarchy, announcement ticker, and visual category cards crafted around the client's brand story.",
      },
      {
        title: "Structured Merchandising & Discovery",
        description:
          "Includes multi-tier olfactory notes, volume selectors, combo bundle highlights, seasonal vault tabs, and granular filter controls.",
      },
      {
        title: "Verified Desktop & Mobile Execution",
        description:
          "Responsive portrait mobile layouts keep image sliders, filter selectors, and product variant pills clean and easy to tap on small screens.",
      },
    ],
    applicationModules: [
       {
        id: "pj-mod-detail",
        title: "Olfactory Detail Page & Combo Offers",
        role: "Product Experience",
        description:
          "Split product canvas with Top/Heart/Base note badges, ML size buttons, combo highlights, and multi-slide bottle showcase.",
        screenshotId: "pj-product-detail-cherry",
      },
      {
        id: "pj-mod-collections",
        title: "Storefront Header & Category Cards",
        role: "Storefront & Navigation",
        description:
          "Editorial hero introducing five distinct fragrance lines alongside Search, Account, Cart, Scent Quiz, Bespoke Atelier, and Admin portal triggers.",
        screenshotId: "pj-editorial-categories",
      },
      {
        id: "pj-mod-seasonal",
        title: "Seasonal Vault Curation",
        role: "Discovery & Curation",
        description:
          "Interactive season selector highlighting climate-matched formulations with hover quick-add controls and persona badges.",
        screenshotId: "pj-seasonal-vault",
      },
      {
        id: "pj-mod-filtering",
        title: "Notes Search & Multi-Facet Filters",
        role: "Catalog & Search",
        description:
          "Live search by scent notes paired with category tabs, Persona, Season, Sort dropdowns, and instant filter reset.",
        screenshotId: "pj-catalog-attars",
      },
      {
        id: "pj-mod-mobile",
        title: "Portrait Mobile Product & Filter UI",
        role: "Responsive Mobile",
        description:
          "Clean hamburger navigation, compact filter dropdowns, card badges, and tactile variant buttons tailored for handheld browsing.",
        screenshotId: "pj-mobile-debonair",
      },
    ],
    packages: [],
    price: null,
    pricingTier: "custom",
    availability: "Active Client Build · In Progress",
    notForSale: true,
    saleStatus: "in_progress",
    featured: true,
    isActive: true,
    releaseDate: "2026-12-09",
    highlights: {
      architecture: "Active Client E-Commerce Commission (In Progress)",
      responsiveness: "Verified Desktop Widescreen & Portrait Mobile Interfaces",
      deliveryFormat: "Live Engineering Progress Showcase — Not For Sale",
    },
  },
  {
    id: "vignesh-career-portfolio",
    slug: "vignesh-career-portfolio",
    name: "Vignesh S — Engineering Portfolio",
    tagline: "Delivered C++ & Industrial Automation Engineer Portfolio (Sold)",
    category: "portfolio",
    categoryLabel: "Portfolio",
    shortDescription:
      "A live production engineering portfolio crafted for a C++ Software Engineer specializing in MFC, Qt/QML, and industrial automation — delivered and already sold.",
    description:
      "Commissioned and delivered live on GitHub Pages for a C++ Software Engineer focused on industrial control systems, Windows tooling, and automation. Features an emerald light-mode aesthetic, animated role typewriter hero, KPI counters, 10-section sticky navigation, career timelines, interactive certificate lightbox previews, and responsive mobile drawer navigation.",
    purpose:
      "Showcase completed client delivery craftsmanship for personal and engineering portfolios — allowing prospective clients to inspect the live production site before commissioning their own bespoke portfolio.",
    targetAudience:
      "Engineers, technical specialists, and professionals seeking custom personal portfolio websites (this completed portfolio has already been delivered to the client and is not for resale).",
    designConcept:
      "High-contrast crisp emerald (#087F5B) light theme alternating white and mint-tinted surfaces, monospace technical eyebrows, subtle grid depth, animated counters, and clean scannable cards.",
    mainFunctionality:
      "Ten-section sticky navigation (Home, About, Skills, Achievements, Companies, Experience, Projects, Education, Certifications, Contact), animated hero typewriter & orbit monogram, PDF resume download, interactive credential preview lightbox, contact inquiry form, and dedicated mobile drawer.",
    image: "/images/websites/vignesh-career-portfolio/01-desktop-hero.png",
    gallery: [
      {
        id: "vignesh-desktop-hero",
        label: "Desktop Hero & Metrics",
        viewport: "desktop",
        moduleGroup: "Hero & Navigation",
        width: 1024,
        height: 640,
        src: "/images/websites/vignesh-career-portfolio/01-desktop-hero.png",
        alt: "Vignesh S Engineering Portfolio desktop hero featuring Open To Work badge, emerald VS monogram orbit, and animated metrics",
        caption:
          "Live desktop hero pairing top utility links, 10-section sticky navigation, animated role typewriter, Resume PDF & Contact CTAs, impact metrics, and the orbiting VS C++/EPKS/MFC emblem.",
      },
      {
        id: "vignesh-cert-lightbox",
        label: "Certificate Preview Lightbox",
        viewport: "desktop",
        moduleGroup: "Interactive UI",
        width: 1024,
        height: 640,
        src: "/images/websites/vignesh-career-portfolio/02-certificate-lightbox.png",
        alt: "Vignesh S Engineering Portfolio interactive lightbox modal previewing a verified course completion certificate",
        caption:
          "Interactive modal viewer allowing visitors to click certification card thumbnails to inspect full-resolution credentials with caption and close control.",
      },
      {
        id: "vignesh-contact-footer",
        label: "Contact Section & Footer",
        viewport: "desktop",
        moduleGroup: "Contact & Footer",
        width: 1024,
        height: 640,
        src: "/images/websites/vignesh-career-portfolio/03-contact-and-footer.png",
        alt: "Vignesh S Engineering Portfolio direct contact tiles, message form, and footer navigation bar",
        caption:
          "Direct communication tiles (email, LinkedIn, GitHub) paired with a structured message inquiry form, custom studio credit footer, and Back-to-Top button.",
      },
      {
        id: "vignesh-mobile-hero",
        label: "Responsive Mobile View",
        viewport: "mobile",
        moduleGroup: "Responsive Mobile",
        width: 473,
        height: 1024,
        src: "/images/websites/vignesh-career-portfolio/04-mobile-hero.png",
        alt: "Vignesh S Engineering Portfolio mobile portrait view showing responsive hamburger menu, centered hero, and 2x2 metrics",
        caption:
          "Responsive portrait mobile layout condensing utility bars into a clean header drawer while stacking full-width action buttons and a balanced 2×2 achievement grid.",
      },
    ],
    demoUrl: "https://vigneshsl.github.io/vigneshcareer/",
    technologies: [],
    capabilityTags: [
      "Sold Client Work",
      "Live Website",
      "Emerald Light UI",
      "Desktop + Mobile",
    ],
    features: [
      "Live GitHub Pages deployment with downloadable PDF resume",
      "Top utility bar paired with 10-section sticky navigation highlighting active scroll position",
      "Animated role typewriter cycling engineering titles alongside numeric impact counters",
      "Categorized Technical Skills matrices (Languages, Tools, Platforms, Engineering Practices)",
      "Chronological company progression and detailed industrial engineering project history",
      "Key Projects showcase with User Manual documentation and repository links",
      "Interactive Certification Lightbox preview modal with full-size image inspection",
      "Direct Contact tiles & project inquiry form paired with dedicated mobile burger drawer",
    ],
    keyBenefits: [
      {
        title: "Live Production Portfolio Delivery",
        description:
          "Completed, already sold, and actively live on GitHub Pages — inspect the real deployed user experience directly rather than static mockups.",
      },
      {
        title: "Structured Technical Storytelling",
        description:
          "Organizes 3+ years of industrial C++, MFC, Qt/QML, and EPKS achievements into scannable impact metrics, timelines, and project cards.",
      },
      {
        title: "Interactive Showcase Controls",
        description:
          "Combines smooth scroll tracking, animated KPI counters, full-resolution certificate lightbox previews, and downloadable PDF resume delivery.",
      },
      {
        title: "Clean Responsive Execution",
        description:
          "Adapts seamlessly from widescreen desktop hero orbits to focused mobile CTA stacks and two-column summary metrics.",
      },
    ],
    applicationModules: [
      {
        id: "vs-mod-hero",
        title: "Identity Hero & Impact Counters",
        role: "Hero & Navigation",
        description:
          "Sticky multi-section bar, animated role typewriter, VS monogram with C++/EPKS/MFC orbiting tags, Resume download, and 4 KPI counters.",
        screenshotId: "vignesh-desktop-hero",
      },
      {
        id: "vs-mod-lightbox",
        title: "Credential Showcase & Lightbox",
        role: "Interactive UI",
        description:
          "Verified certifications gallery opening cleanly in an accessible full-resolution lightbox dialog with close controls.",
        screenshotId: "vignesh-cert-lightbox",
      },
      {
        id: "vs-mod-contact",
        title: "Direct Contact Hub & Message Form",
        role: "Contact & Conversion",
        description:
          "Scannable Email, LinkedIn, and GitHub cards beside a responsive contact form and branded footer with Back-to-Top navigation.",
        screenshotId: "vignesh-contact-footer",
      },
      {
        id: "vs-mod-mobile",
        title: "Responsive Mobile Layout & Drawer",
        role: "Responsive Mobile",
        description:
          "Portrait mobile hierarchy centering identity badges, full-width CTAs, and 2×2 metric cards cleanly inside a hamburger navigation header.",
        screenshotId: "vignesh-mobile-hero",
      },
    ],
    packages: [],
    price: null,
    pricingTier: "custom",
    availability: "Sold · Delivered Portfolio",
    notForSale: true,
    saleStatus: "sold",
    featured: true,
    isActive: true,
    releaseDate: "2026-12-09",
    highlights: {
      architecture: "Custom Engineering Portfolio (Deployed Live)",
      responsiveness: "Verified Widescreen Desktop & Portrait Mobile Views",
      deliveryFormat: "Delivered Client Project (Already Sold — Showcase Only)",
    },
  },
];
