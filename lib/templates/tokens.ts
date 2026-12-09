export type TemplateId = "standard" | "modern" | "compact";

export type FontSizeKey = "sm" | "md" | "lg";
export type MarginKey = "compact" | "normal" | "relaxed";
export type PageSizeKey = "LETTER" | "A4";

export interface ThemeConfig {
  fontSize: FontSizeKey;
  accentColor: string;
  margins: MarginKey;
  pageSize: PageSizeKey;
}

export const ACCENT_COLORS = [
  { hex: "#111827", name: "Obsidian" },
  { hex: "#1d4ed8", name: "Cobalt" },
  { hex: "#0f766e", name: "Teal" },
  { hex: "#4338ca", name: "Indigo" },
  { hex: "#991b1b", name: "Crimson" },
] as const;

export const PAGE_DIMENSIONS: Record<
  PageSizeKey,
  { widthPt: number; heightPt: number; label: string; ratio: string }
> = {
  LETTER: {
    widthPt: 612,
    heightPt: 792,
    label: "US Letter",
    ratio: "8.5 × 11 in",
  },
  A4: {
    widthPt: 595,
    heightPt: 842,
    label: "A4",
    ratio: "210 × 297 mm",
  },
};

export const FONT_SIZE_PT: Record<FontSizeKey, number> = {
  sm: 9.5,
  md: 10.5,
  lg: 11.5,
};

export const MARGIN_PT: Record<MarginKey, number> = {
  compact: 28,
  normal: 36,
  relaxed: 44,
};

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  edition: string;
  tier: "free" | "pro";
  tagline: string;
  bestFor: string;
  specs: string[];
}

export const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
  {
    id: "standard",
    name: "Standard",
    edition: "EDITION 01",
    tier: "free",
    tagline:
      "Classic single-column hierarchy with crisp hairline dividers and balanced whitespace.",
    bestFor: "General roles, product, operations & consulting",
    specs: ["Centered Header", "Hairline Rules", "Zero Parser Traps"],
  },
  {
    id: "modern",
    name: "Modern",
    edition: "EDITION 02",
    tier: "free",
    tagline:
      "Architectural left accent bar, bold typographic cadence, and inline category skills.",
    bestFor: "Software engineering, design systems & tech leadership",
    specs: ["Accent Header Rail", "Bold Section Titles", "Clean Inline Skills"],
  },
  {
    id: "compact",
    name: "Compact",
    edition: "EDITION 03",
    tier: "free",
    tagline:
      "Tighter vertical rhythm and inline role/company metadata built to hold dense careers on one page.",
    bestFor: "Senior engineers, finance & multi-project portfolios",
    specs: ["Inline Role Rows", "High Information Density", "Strict 1-Page Fit"],
  },
];

export interface SampleResumeData {
  contact: {
    fullName: string;
    jobTitle: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    website: string;
  };
  summary: string;
  experience: Array<{
    company: string;
    role: string;
    location: string;
    dates: string;
    bullets: string[];
  }>;
  education: {
    institution: string;
    degree: string;
    dates: string;
    gpa: string;
  };
  skills: Array<{
    category: string;
    items: string[];
  }>;
  projects: Array<{
    name: string;
    role: string;
    tech: string[];
    bullet: string;
  }>;
}

export const SAMPLE_RESUME: SampleResumeData = {
  contact: {
    fullName: "ELENA VANCE",
    jobTitle: "Senior Product Engineer",
    email: "elena.vance@domain.com",
    phone: "(415) 555-0194",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/elenavance",
    website: "elenavance.dev",
  },
  summary:
    "Product-minded full-stack engineer with 6+ years shipping high-throughput TypeScript and React applications. Specialized in design systems, telemetry-driven UX optimization, and reducing checkout latency across enterprise web platforms.",
  experience: [
    {
      company: "Northstar Cloud",
      role: "Senior Frontend Engineer",
      location: "San Francisco, CA",
      dates: "2023 – Present",
      bullets: [
        "Architected a unified React 19 & TypeScript design system adopted across 14 squads, cutting UI regression bugs by 42%.",
        "Optimized server-rendered dashboard queries and caching layers, reducing p95 load latency from 1.8s to 390ms.",
        "Led migration of billing and onboarding funnels, lifting self-serve activation conversion by 19% (+$1.4M ARR).",
      ],
    },
    {
      company: "Atelier Systems",
      role: "Full-Stack Software Engineer",
      location: "New York, NY",
      dates: "2020 – 2023",
      bullets: [
        "Built real-time collaborative document pipelines in Next.js and PostgreSQL serving 85,000+ monthly active users.",
        "Automated CI visual regression and accessibility checks across 60+ components, trimming release cycles by 35%.",
      ],
    },
  ],
  education: {
    institution: "University of Michigan",
    degree: "B.S. in Computer Science",
    dates: "2016 – 2020",
    gpa: "3.85 / 4.0",
  },
  skills: [
    {
      category: "Languages",
      items: ["TypeScript", "JavaScript", "SQL", "Python", "HTML/CSS"],
    },
    {
      category: "Frameworks",
      items: ["Next.js", "React", "Node.js", "Tailwind CSS", "Drizzle ORM"],
    },
    {
      category: "Infrastructure",
      items: ["PostgreSQL", "Vercel", "Stripe API", "CI/CD", "Playwright"],
    },
  ],
  projects: [
    {
      name: "MetricLens CLI",
      role: "Creator",
      tech: ["TypeScript", "PostgreSQL", "OpenTelemetry"],
      bullet:
        "Shipped an open-source bundle and web-vitals auditor with 2,400+ GitHub stars used in 180+ CI pipelines.",
    },
  ],
};
