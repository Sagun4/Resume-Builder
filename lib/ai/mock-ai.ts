import type { ResumeContent } from "@/lib/types/resume";

export interface BulletSuggestionInput {
  role: string;
  company: string;
  rawNotes: string;
  targetJobTitle?: string;
  mode: "generate" | "rewrite";
}

export function simulateBulletSuggestions(input: BulletSuggestionInput): string[] {
  const role = input.role.trim() || "Specialist";
  const company = input.company.trim() || "the organization";
  const notes = input.rawNotes.trim();
  const focus = input.targetJobTitle?.trim() || role;

  if (notes.length > 8) {
    const cleanedTopic = notes
      .replace(/^(worked on|helped with|responsible for|assisted with|did|handled)\s+/i, "")
      .replace(/\.$/, "")
      .trim();

    return [
      `Engineered and scaled ${cleanedTopic} at ${company}, improving core workflow reliability by [X%] and reducing manual overhead.`,
      `Spearheaded cross-functional delivery of ${cleanedTopic}, accelerating turnaround speed by [25%] across key ${focus.toLowerCase()} initiatives.`,
      `Streamlined ${cleanedTopic} with automated quality checks and clearer documentation, cutting recurring defects by [X%] within one quarter.`,
      `Partnered with product and engineering stakeholders to modernize ${cleanedTopic}, driving a measurable [15%] lift in adoption.`,
    ];
  }

  const lowerRole = role.toLowerCase();
  if (
    lowerRole.includes("engineer") ||
    lowerRole.includes("developer") ||
    lowerRole.includes("frontend") ||
    lowerRole.includes("backend")
  ) {
    return [
      `Architected resilient TypeScript and Next.js features at ${company}, cutting p95 response latency by [35%] across high-traffic routes.`,
      `Automated CI/CD validation and integration test coverage, reducing production regressions by [40%] and shortening release cycles.`,
      `Refactored legacy state and API data-fetching layers to support [50K+] monthly active users with 99.95% uptime.`,
      `Collaborated with design and product leads to launch accessible, responsive interfaces that lifted activation conversion by [X%].`,
    ];
  }

  if (lowerRole.includes("product") || lowerRole.includes("manager")) {
    return [
      `Defined quarterly roadmap and prioritized high-impact features at ${company}, lifting self-serve activation from [40%] to [62%].`,
      `Conducted [30+] structured customer interviews to validate onboarding hypotheses and eliminate top friction points.`,
      `Aligned engineering, design, and go-to-market teams across [3] major launches, delivering ahead of schedule with [X%] adoption.`,
      `Established KPI dashboards and experimentation cadences that drove [$X] in incremental recurring revenue.`,
    ];
  }

  return [
    `Led end-to-end execution of core ${role.toLowerCase()} operations at ${company}, improving team efficiency by [X%].`,
    `Standardized reporting workflows and stakeholder handoffs, reclaiming [8+] hours per week while maintaining 99% accuracy.`,
    `Analyzed operational bottlenecks across [X] key accounts and implemented process improvements that lifted satisfaction scores by [18%].`,
    `Collaborated across departments to deliver quarterly targets aligned with ${focus} objectives under tight deadlines.`,
  ];
}

export function simulateSummaryDraft(
  content: ResumeContent,
  targetRole?: string
): string {
  const role =
    targetRole?.trim() ||
    content.contact.jobTitle.trim() ||
    content.experience[0]?.role.trim() ||
    "Results-driven professional";

  const topSkills = content.skills
    .flatMap((g) => g.items)
    .filter(Boolean)
    .slice(0, 4);

  const companies = content.experience
    .map((e) => e.company.trim())
    .filter(Boolean)
    .slice(0, 2);

  const skillsPhrase =
    topSkills.length >= 2
      ? `Proven expertise in ${topSkills.slice(0, -1).join(", ")}, and ${topSkills[topSkills.length - 1]}.`
      : "Proven track record turning complex requirements into scalable, reliable outcomes.";

  const expPhrase =
    companies.length > 0
      ? `Delivered measurable operational and product impact across roles at ${companies.join(" and ")}.`
      : "Recognized for cross-functional execution, disciplined problem solving, and measurable business outcomes.";

  return `${role} focused on building clean, high-impact solutions with measurable business results. ${skillsPhrase} ${expPhrase}`;
}

const KNOWN_SKILLS_DICTIONARY = [
  "TypeScript",
  "JavaScript",
  "React",
  "React 19",
  "Next.js",
  "Node.js",
  "Python",
  "SQL",
  "PostgreSQL",
  "GraphQL",
  "REST API",
  "Tailwind CSS",
  "Drizzle ORM",
  "Prisma",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Vercel",
  "CI/CD",
  "Playwright",
  "Vitest",
  "Jest",
  "Git",
  "OpenTelemetry",
  "Design Systems",
  "Accessibility",
  "WCAG",
  "Stripe API",
  "Figma",
  "A/B Testing",
  "Product Strategy",
  "Roadmapping",
  "Stakeholder Management",
  "Data Analysis",
  "Tableau",
  "Looker",
  "Snowflake",
  "dbt",
  "Airflow",
  "Financial Modeling",
  "Agile",
  "Scrum",
  "KPIs",
  "Telemetry",
  "Performance Optimization",
  "System Design",
  "Microservices",
  "Redis",
  "OAuth",
];

export function simulateExtractKeywords(
  jobTitle: string,
  description: string
): string[] {
  const haystack = `${jobTitle} ${description}`.toLowerCase();
  const matched: string[] = [];

  for (const term of KNOWN_SKILLS_DICTIONARY) {
    const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    if (rx.test(haystack)) {
      matched.push(term);
    }
  }

  // Ensure a meaningful list even for short or custom pasted JDs
  if (matched.length < 8) {
    const fallbacks =
      jobTitle.toLowerCase().includes("product")
        ? [
            "Product Strategy",
            "Roadmapping",
            "A/B Testing",
            "SQL",
            "Stakeholder Management",
            "KPIs",
            "Agile",
            "Data Analysis",
          ]
        : jobTitle.toLowerCase().includes("data")
          ? [
              "SQL",
              "Python",
              "PostgreSQL",
              "Snowflake",
              "dbt",
              "Looker",
              "Data Analysis",
              "KPIs",
            ]
          : [
              "TypeScript",
              "React",
              "Next.js",
              "PostgreSQL",
              "CI/CD",
              "System Design",
              "Performance Optimization",
              "Playwright",
            ];

    for (const term of fallbacks) {
      if (!matched.includes(term)) matched.push(term);
      if (matched.length >= 10) break;
    }
  }

  return matched.slice(0, 18);
}

export const SAMPLE_JOB_DESCRIPTIONS = [
  {
    id: "swe",
    jobTitle: "Senior Product Engineer",
    company: "Linearity Labs",
    description:
      "Own end-to-end customer product surfaces using TypeScript, Next.js, React, and Tailwind CSS backed by PostgreSQL and Drizzle ORM. Partner closely on Design Systems, Accessibility (WCAG), Stripe API billing flows, Playwright testing, CI/CD automation, OpenTelemetry observability, and GraphQL APIs.",
  },
  {
    id: "pm",
    jobTitle: "Senior Product Manager",
    company: "Vanguard SaaS",
    description:
      "Lead core growth and activation initiatives. Strong track record in Product Strategy, Roadmapping, A/B Testing, SQL, Data Analysis, Stakeholder Management, Agile delivery, KPIs, and Stripe API monetization funnels.",
  },
  {
    id: "data",
    jobTitle: "Analytics Engineer",
    company: "Meridian Metrics",
    description:
      "Design reliable analytics warehouses with SQL, Python, PostgreSQL, Snowflake, dbt, Airflow, Looker, Data Analysis, CI/CD, and executive KPIs reporting.",
  },
] as const;
