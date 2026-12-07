export const APP_NAME = "CraftCV";

export const APP_TAGLINE = "Single-column ATS resumes crafted with precision.";

export const APP_DESCRIPTION =
  "Build clean, single-column ATS-friendly resumes, tailor bullets and summaries with AI, check your live 0–100 ATS score and job-description keyword match, and export text-selectable Letter or A4 PDFs.";

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  dashboard: "/dashboard",
  settings: "/settings",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export const PRICING = {
  free: {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    badge: "ESSENTIAL",
    subtitle: "Everything you need to build and export your core ATS resume.",
    limits: {
      maxResumes: 1,
      templates: ["standard"] as const,
      aiUsesPerMonth: 10,
      printDialogOpensPerMonth: 2,
    },
    features: [
      "1 structured single-column resume",
      "Standard ATS-safe template",
      "10 AI bullet & summary uses / month",
      "2 PDF print-dialog opens / month",
      "Live 0–100 deterministic ATS score",
      "Job description keyword matching",
      "US Letter & A4 page sizing",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceMonthly: 9,
    badge: "UNLIMITED",
    subtitle:
      "Tailor a dedicated resume for every application without caps or compromises.",
    limits: {
      maxResumes: Infinity,
      templates: ["standard", "modern", "compact"] as const,
      aiUsesPerMonth: Infinity,
      printDialogOpensPerMonth: Infinity,
    },
    features: [
      "Unlimited resumes & 1-click role duplicates",
      "All 3 templates: Standard, Modern & Compact",
      "Unlimited AI bullet rewrites, summaries & JD scans",
      "Unlimited Letter & A4 PDF print-dialog opens",
      "Full font-size, margin & accent controls",
      "Read-only data preservation if you ever cancel",
      "Instant billing management via Stripe Portal",
    ],
  },
} as const;
