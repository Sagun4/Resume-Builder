export const APP_NAME = "ICRAFTCV";

export const APP_TAGLINE = "Single-column ATS resumes crafted with precision.";

export const APP_DESCRIPTION =
  "Build clean, single-column ATS-friendly resumes, tailor bullets and summaries with AI, check your live 0–100 ATS score and job-description keyword match, and export text-selectable Letter or A4 PDFs.";

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://icraftcv.vercel.app";

export const ROUTES = {
  home: "/",
  signIn: "/sign-in",
  signUp: "/sign-up",
  dashboard: "/dashboard",
  settings: "/settings",
  admin: "/admin",
  privacy: "/privacy",
  terms: "/terms",
} as const;

export const PRICING = {
  free: {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    badge: "FULL ACCESS",
    subtitle:
      "Every Pro feature and all 3 templates included — with up to 10 resumes, 15 AI uses/month, and unlimited PDF exports.",
    limits: {
      maxResumes: 10,
      templates: ["standard", "modern", "compact"] as const,
      aiUsesPerMonth: 15,
      printDialogOpensPerMonth: Infinity,
    },
    features: [
      "Up to 10 structured single-column resumes & duplicates",
      "All 3 templates: Standard, Modern & Compact",
      "15 AI bullet, summary & JD keyword uses / month",
      "Unlimited US Letter & A4 PDF print-dialog opens",
      "Full font-size, margin & accent controls",
      "Live 0–100 deterministic ATS score",
      "Job description keyword matching",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceMonthly: 0,
    badge: "UNLIMITED • FREE",
    subtitle:
      "Everything in Free — plus unlimited resumes and unlimited AI generations once approved by an admin.",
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
      "Unlimited US Letter & A4 PDF print-dialog opens",
      "Full font-size, margin & accent controls",
      "Read-only data preservation if Pro access is ever revoked",
      "100% free forever — unlocked upon admin approval",
    ],
  },
} as const;
