import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  BrainCircuit,
  Check,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Database,
  Eye,
  GitBranch,
  Handshake,
  Layers,
  LayoutTemplate,
  LifeBuoy,
  Lightbulb,
  Lock,
  MonitorSmartphone,
  Palette,
  Plug,
  Rocket,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TestTube2,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { buildCoreMetadata } from "@/config/seo";
import { studioConfig } from "@/config/studio";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";
import { GsapGlowLine } from "@/components/animations/GsapGlowLine";
import { GsapInteractiveCard } from "@/components/animations/GsapInteractiveCard";
import { GsapStaggerGrid } from "@/components/animations/GsapStaggerGrid";
import { Reveal } from "@/components/animations/Reveal";
import { TextReveal } from "@/components/animations/TextReveal";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { StudioButton } from "@/components/ui/Button";
import { TechnologyBadge } from "@/components/website/TechnologyBadge";

export const metadata: Metadata = buildCoreMetadata("about");

type ExpertiseItem = {
  title: string;
  description: string;
  technologies?: string[];
  Icon: LucideIcon;
};

type StrengthItem = {
  metric: string;
  title: string;
  description: string;
  Icon: LucideIcon;
};

type WorkflowStep = {
  step: string;
  title: string;
  description: string;
  Icon: LucideIcon;
};

type ValueItem = {
  title: string;
  description: string;
  Icon: LucideIcon;
};

type TechGroup = {
  id: string;
  title: string;
  summary: string;
  items: string[];
  colSpanClass: string;
};

type WhyItem = {
  title: string;
  description: string;
  Icon: LucideIcon;
};

const STORY_HIGHLIGHTS = [
  {
    title: "Started Among Friends",
    detail:
      "Born from regular engineering discussions, late-night problem solving, and shared curiosity.",
    Icon: Handshake,
  },
  {
    title: "15+ Specialists Together",
    detail:
      "Architects, designers, full-stack, mobile, cloud, AI, QA, and security engineers collaborating as one unit.",
    Icon: Users,
  },
  {
    title: "Shared Responsibility",
    detail:
      "Every project receives peer review, open knowledge exchange, and collective ownership from start to support.",
    Icon: ShieldCheck,
  },
];

const COLLECTIVE_EXPERTISE: ExpertiseItem[] = [
  {
    title: "Software & Solution Architecture",
    description:
      "System blueprints, modular domain modeling, and scalable technical decisions aligned with long-term goals.",
    technologies: ["System Design", "Clean Architecture"],
    Icon: Blocks,
  },
  {
    title: "DevOps & Cloud Engineering",
    description:
      "Automated deployments, resilient cloud environments, observability, and reliable release pipelines.",
    technologies: ["Docker", "CI/CD", "Cloud"],
    Icon: Cloud,
  },
  {
    title: "Frontend Development",
    description:
      "Fast, accessible, SEO-ready user interfaces built with modern component frameworks and responsive precision.",
    technologies: ["React", "Next.js", "Angular", "Vue"],
    Icon: LayoutTemplate,
  },
  {
    title: "Backend Development",
    description:
      "Dependable server logic, business rule validation, authentication, and high-throughput service endpoints.",
    technologies: ["Node.js", "Python", "Java", "PHP", "Go", ".NET"],
    Icon: Server,
  },
  {
    title: "Full-Stack Development",
    description:
      "Cohesive end-to-end delivery connecting polished interfaces, server routes, databases, and cloud hosting.",
    technologies: ["TypeScript", "REST", "Full Lifecycle"],
    Icon: Layers,
  },
  {
    title: "Mobile Application Development",
    description:
      "Native and cross-platform mobile experiences engineered for smooth usability alongside web platforms.",
    technologies: ["Flutter", "React Native", "Android", "iOS"],
    Icon: Smartphone,
  },
  {
    title: "UI/UX Design",
    description:
      "Clear visual hierarchy, dark and light theme systems, intuitive journeys, and responsive product framing.",
    technologies: ["Design Tokens", "Responsive UX"],
    Icon: Palette,
  },
  {
    title: "Database Engineering",
    description:
      "Structured data schemas, indexed queries, migrations, and dependable relational or document storage.",
    technologies: ["PostgreSQL", "MySQL", "MongoDB", "SQL"],
    Icon: Database,
  },
  {
    title: "API & Integration Development",
    description:
      "Seamless connections across payment gateways, WhatsApp, CRM pipelines, maps, and third-party services.",
    technologies: ["REST APIs", "Webhooks", "Razorpay / Stripe"],
    Icon: Plug,
  },
  {
    title: "AI & Machine Learning",
    description:
      "Practical AI assistants, semantic search, and LLM-assisted workflows integrated safely with rate controls.",
    technologies: ["Python AI/ML", "LLM Workflows"],
    Icon: BrainCircuit,
  },
  {
    title: "Quality Assurance & Testing",
    description:
      "Thorough functional verification, edge-case validation, and cross-viewport checks before every release.",
    technologies: ["Test Suites", "Cross-Device QA"],
    Icon: TestTube2,
  },
  {
    title: "Security & Performance Engineering",
    description:
      "Input sanitization, role-based access control, speed optimization, and Core Web Vitals discipline.",
    technologies: ["RBAC", "Core Web Vitals", "Hardening"],
    Icon: Lock,
  },
];

const TEAM_STRENGTHS: StrengthItem[] = [
  {
    metric: "15+",
    title: "15+ IT Professionals",
    description:
      "A cohesive group of software engineers, designers, and specialists working closely together.",
    Icon: Users,
  },
  {
    metric: "12 Domains",
    title: "Multiple Technical Specializations",
    description:
      "Architecture, UI/UX, frontend, backend, mobile, databases, cloud, AI, QA, and security in one group.",
    Icon: Cpu,
  },
  {
    metric: "Unified",
    title: "Cross-Functional Collaboration",
    description:
      "Designers, backend engineers, and QA collaborate from day one rather than working in disconnected silos.",
    Icon: GitBranch,
  },
  {
    metric: "Peer-Led",
    title: "Knowledge Sharing",
    description:
      "Regular code reviews, shared standards, and collective problem-solving strengthen every deliverable.",
    Icon: Lightbulb,
  },
  {
    metric: "Full Scope",
    title: "End-to-End Development Capabilities",
    description:
      "From discovery and architecture to deployment, integrations, and ongoing maintenance care.",
    Icon: Layers,
  },
  {
    metric: "Adaptive",
    title: "Continuous Learning",
    description:
      "Staying current with evolving web, mobile, cloud, and AI practices to recommend what fits best.",
    Icon: Zap,
  },
];

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Understand",
    description: "Understand business requirements and goals.",
    Icon: Compass,
  },
  {
    step: "02",
    title: "Plan",
    description: "Define technical architecture and project scope.",
    Icon: Blocks,
  },
  {
    step: "03",
    title: "Design",
    description: "Create meaningful user experiences.",
    Icon: Palette,
  },
  {
    step: "04",
    title: "Develop",
    description: "Build through collaborative engineering.",
    Icon: Code2,
  },
  {
    step: "05",
    title: "Test",
    description: "Validate quality, security, and performance.",
    Icon: TestTube2,
  },
  {
    step: "06",
    title: "Deploy",
    description: "Deliver production-ready solutions.",
    Icon: Rocket,
  },
  {
    step: "07",
    title: "Support",
    description: "Maintain and continuously improve.",
    Icon: LifeBuoy,
  },
];

const CORE_VALUES: ValueItem[] = [
  {
    title: "Friendship & Collaboration",
    description:
      "Built on mutual respect and trust, we work openly as partners rather than isolated contractors.",
    Icon: Handshake,
  },
  {
    title: "Knowledge Sharing",
    description:
      "Every technical challenge is an opportunity to teach, learn from one another, and raise our collective bar.",
    Icon: Users,
  },
  {
    title: "Technical Excellence",
    description:
      "Clean, modular code, strong validation, and thoughtful architecture over quick shortcuts.",
    Icon: Code2,
  },
  {
    title: "Transparency",
    description:
      "Honest scope recommendations, realistic timelines, and clear separation of build and third-party costs.",
    Icon: Eye,
  },
  {
    title: "Continuous Learning",
    description:
      "We evolve alongside modern frameworks, cloud patterns, and AI tooling without chasing hype blindly.",
    Icon: Lightbulb,
  },
  {
    title: "Accountability",
    description:
      "When our team commits to a deliverable, we take shared responsibility for getting every detail right.",
    Icon: ShieldCheck,
  },
  {
    title: "Innovation",
    description:
      "Applying creative UI, motion, and automation thoughtfully where it genuinely improves user outcomes.",
    Icon: Sparkles,
  },
  {
    title: "Customer Commitment",
    description:
      "Success means your product performs reliably in the real world long after launch day.",
    Icon: LifeBuoy,
  },
];

const TECHNOLOGY_GROUPS: TechGroup[] = [
  {
    id: "frontend",
    title: "Frontend",
    summary: "Responsive, SEO-friendly interfaces built for speed and clarity.",
    items: ["React", "Next.js", "Vue", "Angular", "Svelte"],
    colSpanClass: "lg:col-span-3",
  },
  {
    id: "backend",
    title: "Backend",
    summary: "Dependable APIs and server architectures matched to your scale.",
    items: ["Node.js", "Python", "Java", "PHP", "Go", ".NET"],
    colSpanClass: "lg:col-span-3",
  },
  {
    id: "mobile",
    title: "Mobile",
    summary: "Native and cross-platform mobile apps connected to your web systems.",
    items: ["Flutter", "React Native", "Android", "iOS"],
    colSpanClass: "lg:col-span-3",
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    summary: "Automated deployment pipelines and reliable production operations.",
    items: [
      "Cloud infrastructure",
      "Docker",
      "CI/CD",
      "Monitoring",
      "Deployment automation",
    ],
    colSpanClass: "lg:col-span-3",
  },
  {
    id: "databases",
    title: "Databases",
    summary: "Structured relational and document persistence built for data integrity.",
    items: ["PostgreSQL", "MySQL", "MongoDB", "SQL"],
    colSpanClass: "lg:col-span-4",
  },
  {
    id: "creative",
    title: "Creative Technologies",
    summary: "Hardware-accelerated motion and interactive visual storytelling.",
    items: ["GSAP", "Motion", "Three.js"],
    colSpanClass: "lg:col-span-4",
  },
  {
    id: "ai-integration",
    title: "AI & Integration",
    summary: "Connected external APIs, intelligent workflows, and business automation.",
    items: ["Python AI/ML", "LLM workflows", "APIs", "Automation"],
    colSpanClass: "lg:col-span-4",
  },
];

const WHY_WORK_WITH_US: WhyItem[] = [
  {
    title: "Multiple Specializations in One Team",
    description:
      "Access architects, UI/UX designers, full-stack, mobile, cloud, AI, and QA specialists collaborating together.",
    Icon: Users,
  },
  {
    title: "Architecture-Focused Development",
    description:
      "Every build starts from clean structure, clear data models, and requirement-driven stack selection.",
    Icon: Blocks,
  },
  {
    title: "Scalable & Maintainable Engineering",
    description:
      "Modular codebases and documented conventions built so your software grows cleanly over time.",
    Icon: Layers,
  },
  {
    title: "Responsive & User-Friendly Solutions",
    description:
      "Thoughtful experiences tuned across phones, tablets, laptops, and wide desktop screens.",
    Icon: MonitorSmartphone,
  },
  {
    title: "Focus on Performance & Security",
    description:
      "Server-side validation, role checks, clean semantics, and Core Web Vitals optimization built in.",
    Icon: Lock,
  },
  {
    title: "Transparent Communication",
    description:
      "Direct updates, honest trade-offs, and clear INR pricing without hidden surprises.",
    Icon: Eye,
  },
  {
    title: "Ongoing Technical Support",
    description:
      "Structured monthly, annual, and custom maintenance plans for security, backups, and refinements.",
    Icon: LifeBuoy,
  },
  {
    title: "Shared Ownership & Responsibility",
    description:
      "We treat every website and application with collective care — from first wireframe to live launch.",
    Icon: ShieldCheck,
  },
];

export default function AboutPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />

      {/* Section 1: Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div
          aria-hidden="true"
          className="studio-grid-bg pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="studio-container relative py-8 sm:py-10 lg:py-12">
          <Breadcrumbs items={breadcrumbs} className="mb-4" />
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="accent">
              <Sparkles className="h-3 w-3" />
              <span>15+ Minds. One Vision. Unlimited Possibilities.</span>
            </Badge>
          </Reveal>
          <TextReveal triggerOnScroll={false} delay={0.06}>
            <h1 className="studio-page-title mt-4 max-w-4xl font-semibold text-[var(--foreground)]">
              More Than a Team.{" "}
              <span className="font-semibold metallic-accent-text">
                A Shared Vision.
              </span>
            </h1>
          </TextReveal>
          <Reveal yOffset={16} delay={0.12}>
            <p className="studio-lead-text mt-3 max-w-3xl text-[var(--muted)]">
              We are a collaborative group of technology professionals and friends bringing
              together diverse expertise, creative thinking, and engineering capabilities to
              build meaningful digital solutions.
            </p>
          </Reveal>
          <Reveal
            yOffset={16}
            delay={0.18}
            className="mt-6 flex flex-col gap-3 min-[440px]:flex-row min-[440px]:flex-wrap"
          >
            <StudioButton
              href="/services#custom-configurator"
              variant="accent"
              size="md"
              className="w-full min-[440px]:w-auto"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </StudioButton>
            <StudioButton
              href="/websites"
              variant="outline"
              size="md"
              className="w-full min-[440px]:w-auto"
            >
              <span>Explore Ready-Made Sites</span>
            </StudioButton>
          </Reveal>
        </div>
        <GsapGlowLine className="relative z-10" />
      </section>

      {/* Section 2: Our Story */}
      <section className="studio-container studio-section-y">
        <Reveal>
          <div className="relative grid items-center gap-6 overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--background-elevated)] p-5 shadow-[var(--shadow-card)] sm:rounded-[1.75rem] sm:p-7 lg:grid-cols-12 lg:gap-8 lg:p-8">
            <GsapGlowLine className="absolute left-0 right-0 top-0" />
            <div className="lg:col-span-7">
              <Reveal direction="scale" yOffset={12}>
                <Badge variant="outline">Our Story</Badge>
              </Reveal>
              <TextReveal delay={0.04}>
                <h2 className="studio-section-title mt-3.5 font-semibold text-[var(--foreground)]">
                  Built on Friendship.{" "}
                  <span className="font-semibold metallic-accent-text">
                    Driven by Technology.
                  </span>
                </h2>
              </TextReveal>
              <div className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                <p>
                  What started as a group of friends sharing technical ideas, knowledge,
                  and a passion for technology has grown into a collaborative team of 15+ IT
                  professionals.
                </p>
                <p>
                  Each of us brings a different strength, perspective, and technical
                  specialization. Together, we support one another, exchange knowledge,
                  solve complex challenges, and turn ideas into practical digital
                  solutions.
                </p>
                <p className="font-medium text-[var(--foreground-secondary)]">
                  We believe the best results come from collaboration, continuous learning,
                  and shared responsibility.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GsapStaggerGrid className="space-y-3" stagger={0.07}>
                {STORY_HIGHLIGHTS.map(({ title, detail, Icon }) => (
                  <GsapInteractiveCard
                    key={title}
                    tiltStrength={2.5}
                    liftY={-3}
                    glowRadius={220}
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 p-4 transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] hover:shadow-[var(--shadow-card)]"
                  >
                    <div className="relative z-20 flex items-start gap-3">
                      <span
                        data-gsap-icon
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                          {title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                          {detail}
                        </p>
                      </div>
                    </div>
                  </GsapInteractiveCard>
                ))}
              </GsapStaggerGrid>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Section 3: Our Collective Expertise */}
      <section className="relative border-t border-[var(--border)] bg-[var(--surface)]/35">
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div className="studio-container studio-section-y">
          <div className="max-w-2xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="accent">Our Collective Expertise</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-3.5 font-semibold text-[var(--foreground)]">
                Different Skills.{" "}
                <span className="font-semibold metallic-accent-text">
                  One Powerful Team.
                </span>
              </h2>
            </TextReveal>
            <Reveal yOffset={14} delay={0.08}>
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                Our strength comes from bringing software architects, designers, full-stack,
                mobile, cloud, AI, QA, and security specialists together as one team.
              </p>
            </Reveal>
          </div>

          <GsapStaggerGrid
            className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
            stagger={0.04}
          >
            {COLLECTIVE_EXPERTISE.map(({ title, description, technologies, Icon }) => (
              <GsapInteractiveCard
                key={title}
                as="article"
                tiltStrength={2.5}
                liftY={-4}
                className="group flex h-full flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:rounded-[1.5rem] sm:p-5"
              >
                <div className="relative z-20">
                  <span
                    data-gsap-icon
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-3.5 text-sm font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] sm:text-base">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                    {description}
                  </p>
                </div>

                {technologies && technologies.length > 0 && (
                  <div className="relative z-20 mt-3.5 flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-3">
                    {technologies.map((tech) => (
                      <TechnologyBadge key={tech} label={tech} size="sm" />
                    ))}
                  </div>
                )}
              </GsapInteractiveCard>
            ))}
          </GsapStaggerGrid>
        </div>
      </section>

      {/* Section 4: Our Team Strength */}
      <section className="studio-container studio-section-y">
        <div className="max-w-2xl">
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="outline">Our Team Strength</Badge>
          </Reveal>
          <TextReveal delay={0.04}>
            <h2 className="studio-section-title mt-3.5 font-semibold text-[var(--foreground)]">
              One Team. Multiple Expertise.{" "}
              <span className="font-semibold metallic-accent-text">
                Shared Responsibility.
              </span>
            </h2>
          </TextReveal>
        </div>

        <GsapStaggerGrid
          className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
          stagger={0.05}
        >
          {TEAM_STRENGTHS.map(({ metric, title, description, Icon }) => (
            <GsapInteractiveCard
              key={title}
              as="article"
              tiltStrength={2.5}
              liftY={-4}
              className="group flex h-full flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:rounded-[1.5rem] sm:p-5"
            >
              <div className="relative z-20">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-lg font-bold tracking-tight text-[var(--accent-strong)] sm:text-xl">
                    {metric}
                  </span>
                  <span
                    data-gsap-icon
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent-strong)] transition-colors group-hover:border-[var(--border-accent)] group-hover:bg-[var(--accent-soft)]"
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] sm:text-base">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  {description}
                </p>
              </div>
            </GsapInteractiveCard>
          ))}
        </GsapStaggerGrid>
      </section>

      {/* Section 5: How We Work Together */}
      <section className="relative border-t border-[var(--border)] bg-[var(--surface)]/35">
        <GsapGlowLine className="absolute left-0 right-0 top-0" />
        <div className="studio-container studio-section-y">
          <div className="max-w-2xl">
            <Reveal direction="scale" yOffset={12}>
              <Badge variant="accent">How We Work Together</Badge>
            </Reveal>
            <TextReveal delay={0.04}>
              <h2 className="studio-section-title mt-3.5 font-semibold text-[var(--foreground)]">
                Great Solutions Are{" "}
                <span className="font-semibold metallic-accent-text">
                  Built Together.
                </span>
              </h2>
            </TextReveal>
            <Reveal yOffset={14} delay={0.08}>
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                A collaborative seven-stage workflow linking discovery, architecture,
                design, engineering, testing, deployment, and long-term care.
              </p>
            </Reveal>
          </div>

          <GsapStaggerGrid
            className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12"
            stagger={0.05}
          >
            {WORKFLOW_STEPS.map(({ step, title, description, Icon }, idx) => (
              <GsapInteractiveCard
                key={step}
                as="article"
                tiltStrength={2.5}
                liftY={-4}
                className={`group flex h-full flex-col justify-between rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:rounded-[1.5rem] sm:p-5 ${
                  idx < 4
                    ? "lg:col-span-3"
                    : idx === 6
                      ? "sm:col-span-2 lg:col-span-4"
                      : "lg:col-span-4"
                }`}
              >
                <div className="relative z-20">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold tracking-[0.14em] text-[var(--accent-strong)]">
                      {step}
                    </span>
                    <span
                      data-gsap-icon
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)]">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)] sm:text-[13px]">
                    {description}
                  </p>
                </div>
              </GsapInteractiveCard>
            ))}
          </GsapStaggerGrid>
        </div>
      </section>

      {/* Section 6: Our Core Values */}
      <section className="studio-container studio-section-y">
        <div className="max-w-2xl">
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="outline">Our Core Values</Badge>
          </Reveal>
          <TextReveal delay={0.04}>
            <h2 className="studio-section-title mt-3.5 font-semibold text-[var(--foreground)]">
              What Brings{" "}
              <span className="font-semibold metallic-accent-text">
                Us Together.
              </span>
            </h2>
          </TextReveal>
        </div>

        <GsapStaggerGrid
          className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4"
          stagger={0.045}
        >
          {CORE_VALUES.map(({ title, description, Icon }) => (
            <GsapInteractiveCard
              key={title}
              as="article"
              tiltStrength={2.5}
              liftY={-4}
              className="group h-full rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:rounded-[1.5rem] sm:p-5"
            >
              <div className="relative z-20">
                <span
                  data-gsap-icon
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <h3 className="mt-3 text-sm font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] sm:text-base">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  {description}
                </p>
              </div>
            </GsapInteractiveCard>
          ))}
        </GsapStaggerGrid>
      </section>

      {/* Section 7: Our Technology Expertise */}
      <section className="studio-container pb-4">
        <Reveal delay={0.06}>
          <div className="relative overflow-hidden rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)]/60 p-5 sm:rounded-[1.75rem] sm:p-7">
            <GsapGlowLine className="absolute left-0 right-0 top-0" />
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <Badge variant="accent">Our Technology Expertise</Badge>
                <TextReveal>
                  <h2 className="studio-section-title mt-3 font-semibold text-[var(--foreground)]">
                    Powered by Diverse{" "}
                    <span className="font-semibold metallic-accent-text">
                      Technical Expertise.
                    </span>
                  </h2>
                </TextReveal>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
                  We match frontend, backend, mobile, cloud, database, creative, and AI
                  technologies to your actual goals rather than locking projects into a
                  single preset stack.
                </p>
              </div>
              <StudioButton
                href="/websites"
                variant="primary"
                size="md"
                className="w-full shrink-0 sm:w-auto"
              >
                <span>Explore the Showroom</span>
                <ArrowRight className="h-4 w-4" />
              </StudioButton>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
              {TECHNOLOGY_GROUPS.map((group, idx) => (
                <article
                  key={group.id}
                  className={`rounded-[1.25rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4 sm:p-4.5 ${
                    idx === 6 ? "sm:col-span-2" : ""
                  } ${group.colSpanClass}`}
                >
                  <h3 className="text-sm font-semibold text-[var(--foreground)] sm:text-base">
                    {group.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                    {group.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {group.items.map((tech) => (
                      <TechnologyBadge key={tech} label={tech} size="sm" />
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)] sm:flex-row sm:items-center">
              <p>
                <strong className="text-[var(--foreground)]">
                  Service Coverage ({studioConfig.seo.primaryMarketLabel}):
                </strong>{" "}
                Collaborating remotely with businesses across{" "}
                {studioConfig.seo.serviceCities.join(", ")} and nationwide.
              </p>
              <Link
                href="/blog"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--accent-strong)] hover:underline"
              >
                <span>Read Insights &amp; Guides</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Section 8: Why Work With Us? */}
      <section className="studio-container studio-section-y">
        <div className="max-w-2xl">
          <Reveal direction="scale" yOffset={12}>
            <Badge variant="outline">Why Work With Us</Badge>
          </Reveal>
          <TextReveal delay={0.04}>
            <h2 className="studio-section-title mt-3.5 font-semibold text-[var(--foreground)]">
              Your Ideas.{" "}
              <span className="font-semibold metallic-accent-text">
                Our Collective Expertise.
              </span>
            </h2>
          </TextReveal>
        </div>

        <GsapStaggerGrid
          className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4"
          stagger={0.045}
        >
          {WHY_WORK_WITH_US.map(({ title, description, Icon }) => (
            <GsapInteractiveCard
              key={title}
              as="article"
              tiltStrength={2.5}
              liftY={-4}
              className="group h-full rounded-[1.35rem] border border-[var(--border)] bg-[var(--background-elevated)] p-4.5 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[var(--border-accent)] hover:bg-[var(--surface-card-hover)] sm:rounded-[1.5rem] sm:p-5"
            >
              <div className="relative z-20">
                <div className="flex items-center justify-between gap-2">
                  <span
                    data-gsap-icon
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-strong)]"
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <Check className="h-3.5 w-3.5 text-[var(--accent-strong)]" />
                </div>
                <h3 className="mt-3 text-sm font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover:text-[var(--accent-strong)] sm:text-base">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  {description}
                </p>
              </div>
            </GsapInteractiveCard>
          ))}
        </GsapStaggerGrid>
      </section>

      {/* Section 9: Closing CTA */}
      <section className="studio-container pb-12 sm:pb-16 lg:pb-20">
        <Reveal>
          <div className="studio-cta-surface relative overflow-hidden rounded-[1.75rem] border px-5 py-10 text-[#F5F8FF] sm:rounded-[2rem] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
            <GsapGlowLine className="absolute left-0 right-0 top-0" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[rgba(0,168,255,0.24)] blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[rgba(0,229,255,0.16)] blur-3xl"
            />

            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <Reveal direction="scale" yOffset={12}>
                  <span className="inline-flex items-center rounded-full border border-[rgba(0,229,255,0.4)] bg-[rgba(0,168,255,0.14)] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#00E5FF]">
                    Collaborate With Our Team
                  </span>
                </Reveal>
                <TextReveal delay={0.05}>
                  <h2 className="studio-section-title mt-5 font-semibold text-[#F5F8FF]">
                    Let&apos;s Build Something Meaningful Together.
                  </h2>
                </TextReveal>
                <Reveal yOffset={16} delay={0.1}>
                  <p className="studio-lead-text mt-4 text-[#A6B4C8]">
                    Have an idea, business challenge, or digital product in mind? Our
                    collaborative technology team is ready to explore possibilities and
                    help turn your vision into reality.
                  </p>
                </Reveal>
              </div>

              <Reveal
                direction="right"
                delay={0.12}
                className="flex flex-col gap-3 min-[460px]:flex-row min-[460px]:flex-wrap min-[460px]:items-center lg:justify-end"
              >
                <StudioButton
                  href="/services#custom-configurator"
                  variant="primary"
                  size="lg"
                  className="w-full min-[460px]:w-auto"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </StudioButton>

                <Link
                  href="/contact"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[rgba(0,168,255,0.38)] bg-[#101B30]/80 px-6 text-sm font-medium text-[#F5F8FF] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00E5FF] hover:bg-[#101B30] hover:shadow-[0_0_24px_-6px_rgba(0,229,255,0.4)] min-[460px]:w-auto"
                >
                  <span>Contact Our Team</span>
                  <ArrowUpRight className="h-4 w-4 text-[#00E5FF]" />
                </Link>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
