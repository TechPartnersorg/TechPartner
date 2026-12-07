export type TechnologyDomain = {
  id: string;
  title: string;
  summary: string;
  examples: string[];
};

export const TECHNOLOGY_SELECTION_PRINCIPLE =
  "Technology stacks are selected around your actual requirements, scalability targets, integrations, and maintenance preferences — never locked into a single framework or language.";

export const TECHNOLOGY_DOMAINS: TechnologyDomain[] = [
  {
    id: "frontend",
    title: "Frontend Engineering",
    summary:
      "Modern reactive interfaces, server-rendered storefronts, and accessible semantic frontends chosen for speed and brand fit.",
    examples: [
      "React",
      "Next.js",
      "Angular",
      "Vue.js",
      "Svelte",
      "HTML / CSS / JavaScript",
    ],
  },
  {
    id: "backend",
    title: "Backend & API Systems",
    summary:
      "Server runtimes, REST/GraphQL services, background workers, and authentication layers tailored to your business workflow.",
    examples: [
      "Node.js",
      "Python",
      "Java",
      "PHP",
      "C#",
      "Go",
      "Ruby",
      "Custom server architectures",
    ],
  },
  {
    id: "mobile",
    title: "Mobile & Cross-Platform",
    summary:
      "Native or cross-platform mobile applications when your project extends beyond the web browser.",
    examples: [
      "Android (Java)",
      "Kotlin",
      "Flutter",
      "React Native",
      "iOS development",
    ],
  },
  {
    id: "other",
    title: "Specialized & Infrastructure",
    summary:
      "Databases, cloud infrastructure, system components, and applied automation designed around operational reliability.",
    examples: [
      "C++",
      ".NET",
      "Python AI/ML integrations",
      "APIs & Microservices",
      "Cloud & Server Infrastructure",
      "Relational & Document Databases",
    ],
  },
];

export const OPTIONAL_STACK_SUGGESTIONS: string[] = [
  "No preference — recommend based on requirements",
  "React",
  "Next.js",
  "Angular",
  "Vue.js",
  "Svelte",
  "HTML / CSS / JavaScript",
  "Node.js",
  "Python",
  "Java",
  "PHP",
  "C# / .NET",
  "Go",
  "Ruby",
  "Flutter",
  "React Native",
  "Android (Java / Kotlin)",
  "iOS",
  "C++",
  "Python AI/ML",
  "PostgreSQL / SQL / NoSQL",
  "Cloud & Microservices",
];
