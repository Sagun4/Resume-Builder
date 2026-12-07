import type { TemplateId, ThemeConfig } from "@/lib/templates/tokens";

export const SECTION_IDS = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export interface SectionConfigItem {
  id: SectionId;
  visible: boolean;
}

export interface ContactInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  url: string;
  technologies: string[];
  bullets: string[];
}

export interface ResumeContent {
  contact: ContactInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
}

export interface TargetJob {
  jobTitle: string;
  company: string;
  description: string;
  extractedKeywords: string[];
  extractedAt: string | null;
}

export interface ResumeRecord {
  id: string;
  title: string;
  templateId: TemplateId;
  themeConfig: ThemeConfig;
  sectionConfig: SectionConfigItem[];
  content: ResumeContent;
  targetJob: TargetJob;
  createdAt: string;
  updatedAt: string;
}

export type PlanTier = "free" | "pro";

export interface UserProfileMock {
  fullName: string;
  email: string;
  plan: PlanTier;
  subscriptionStatus: "inactive" | "active" | "canceled";
  currentPeriodEnd: string | null;
}

export interface UsageCounters {
  monthUtc: string;
  aiUsesThisMonth: number;
  printDialogOpensThisMonth: number;
}

export interface AtsChecklistItem {
  id: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
  targetSection: "contact" | SectionId | "jd";
}

export interface AtsBreakdown {
  contact: { earned: number; max: number };
  bullets: { earned: number; max: number };
  keywords: { earned: number; max: number; active: boolean };
  length: { earned: number; max: number };
}

export interface AtsResult {
  totalScore: number;
  breakdown: AtsBreakdown;
  keywordMatch: {
    matched: string[];
    missing: string[];
    matchPercent: number;
    hasTargetJob: boolean;
  };
  wordCount: number;
  estimatedPages: number;
  checklist: AtsChecklistItem[];
}

export const SECTION_LABELS: Record<SectionId, string> = {
  summary: "Professional Summary",
  experience: "Work Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
};

export const DEFAULT_SECTION_CONFIG: SectionConfigItem[] = [
  { id: "summary", visible: true },
  { id: "experience", visible: true },
  { id: "education", visible: true },
  { id: "skills", visible: true },
  { id: "projects", visible: true },
];

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  fontSize: "md",
  accentColor: "#111827",
  margins: "normal",
  pageSize: "LETTER",
};

export function createEmptyTargetJob(): TargetJob {
  return {
    jobTitle: "",
    company: "",
    description: "",
    extractedKeywords: [],
    extractedAt: null,
  };
}

export function createBlankResumeContent(): ResumeContent {
  return {
    contact: {
      fullName: "",
      jobTitle: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      website: "",
    },
    summary: "",
    experience: [
      {
        id: "exp-1",
        company: "",
        role: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        bullets: [""],
      },
    ],
    education: [
      {
        id: "edu-1",
        institution: "",
        degree: "",
        field: "",
        location: "",
        startDate: "",
        endDate: "",
        gpa: "",
      },
    ],
    skills: [
      {
        id: "skill-1",
        category: "Core Skills",
        items: [],
      },
    ],
    projects: [],
  };
}

export function createStarterResumeContent(): ResumeContent {
  return {
    contact: {
      fullName: "Elena Vance",
      jobTitle: "Senior Product Engineer",
      email: "elena.vance@domain.com",
      phone: "(415) 555-0194",
      location: "San Francisco, CA",
      linkedin: "linkedin.com/in/elenavance",
      website: "elenavance.dev",
    },
    summary:
      "Product-minded full-stack engineer with 6+ years building high-throughput TypeScript and React web applications. Specialized in accessible design systems, query performance optimization, and telemetry-driven checkout conversion across SaaS platforms.",
    experience: [
      {
        id: "exp-northstar",
        company: "Northstar Cloud",
        role: "Senior Frontend Engineer",
        location: "San Francisco, CA",
        startDate: "Jan 2023",
        endDate: "Present",
        current: true,
        bullets: [
          "Architected a unified React 19 and TypeScript design system adopted across 14 product squads, reducing UI regression bugs by 42%.",
          "Optimized server-rendered dashboard queries and PostgreSQL indexing, cutting p95 load latency from 1.8s to 390ms.",
          "Led migration of Stripe checkout and self-serve onboarding flows, lifting paid activation conversion by 19% (+$1.4M ARR).",
        ],
      },
      {
        id: "exp-atelier",
        company: "Atelier Systems",
        role: "Full-Stack Software Engineer",
        location: "New York, NY",
        startDate: "Jun 2020",
        endDate: "Dec 2022",
        current: false,
        bullets: [
          "Built collaborative document editing workflows in Next.js and Node.js serving 85,000+ monthly active users with 99.95% uptime.",
          "Automated end-to-end Playwright testing and CI/CD release gates across 60+ screens, accelerating deploy cadence by 35%.",
          "Partnered with design and analytics teams to instrument funnel telemetry, identifying drop-offs that improved retention by 14%.",
        ],
      },
    ],
    education: [
      {
        id: "edu-umich",
        institution: "University of Michigan",
        degree: "Bachelor of Science",
        field: "Computer Science",
        location: "Ann Arbor, MI",
        startDate: "2016",
        endDate: "2020",
        gpa: "3.85",
      },
    ],
    skills: [
      {
        id: "skill-lang",
        category: "Languages",
        items: ["TypeScript", "JavaScript", "SQL", "Python", "HTML/CSS"],
      },
      {
        id: "skill-fw",
        category: "Frameworks",
        items: ["Next.js", "React", "Node.js", "Tailwind CSS", "Drizzle ORM"],
      },
      {
        id: "skill-infra",
        category: "Infrastructure & Tools",
        items: ["PostgreSQL", "Vercel", "Stripe API", "Playwright", "CI/CD"],
      },
    ],
    projects: [
      {
        id: "proj-metriclens",
        name: "MetricLens CLI",
        role: "Creator & Maintainer",
        url: "github.com/elenavance/metriclens",
        technologies: ["TypeScript", "PostgreSQL", "Node.js"],
        bullets: [
          "Shipped an open-source bundle and web-vitals auditor earning 2,400+ GitHub stars and adopted across 180+ CI pipelines.",
        ],
      },
    ],
  };
}

const SEED_TIMESTAMP = "2026-12-07T12:00:00.000Z";

export function createSeedResumes(): ResumeRecord[] {
  return [
    {
      id: "res-northstar-swe",
      title: "Senior Product Engineer — Northstar",
      templateId: "standard",
      themeConfig: { ...DEFAULT_THEME_CONFIG },
      sectionConfig: DEFAULT_SECTION_CONFIG.map((s) => ({ ...s })),
      content: createStarterResumeContent(),
      targetJob: {
        jobTitle: "Senior Product Engineer",
        company: "Linearity Labs",
        description:
          "We are seeking a Senior Product Engineer skilled in TypeScript, Next.js, React, PostgreSQL, Design Systems, Stripe API, Playwright, CI/CD, OpenTelemetry, and GraphQL to own high-craft customer workflows.",
        extractedKeywords: [
          "TypeScript",
          "Next.js",
          "React",
          "PostgreSQL",
          "Design Systems",
          "Stripe API",
          "Playwright",
          "CI/CD",
          "OpenTelemetry",
          "GraphQL",
        ],
        extractedAt: SEED_TIMESTAMP,
      },
      createdAt: SEED_TIMESTAMP,
      updatedAt: SEED_TIMESTAMP,
    },
  ];
}
