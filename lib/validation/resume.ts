import { z } from "zod";
import { SECTION_IDS } from "../types/resume";

export const RESUME_FIELD_LIMITS = {
  title: 200,
  contactShort: 160,
  phone: 60,
  url: 240,
  summary: 2500,
  roleOrCompany: 160,
  date: 60,
  bullet: 600,
  institution: 200,
  gpa: 40,
  skillCategory: 120,
  skillItem: 80,
  jobDescription: 15000,
  rawNotes: 2000,
  proRequestNote: 500,
} as const;

export const templateIdSchema = z.enum(["standard", "modern", "compact"]);

export const themeConfigSchema = z.object({
  fontSize: z.enum(["sm", "md", "lg"]),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  margins: z.enum(["compact", "normal", "relaxed"]),
  pageSize: z.enum(["LETTER", "A4"]),
});

export const sectionConfigItemSchema = z.object({
  id: z.enum(SECTION_IDS),
  visible: z.boolean(),
});

export const contactInfoSchema = z.object({
  fullName: z.string().max(RESUME_FIELD_LIMITS.contactShort),
  jobTitle: z.string().max(RESUME_FIELD_LIMITS.contactShort),
  email: z.string().max(RESUME_FIELD_LIMITS.contactShort),
  phone: z.string().max(RESUME_FIELD_LIMITS.phone),
  location: z.string().max(RESUME_FIELD_LIMITS.contactShort),
  linkedin: z.string().max(RESUME_FIELD_LIMITS.url),
  website: z.string().max(RESUME_FIELD_LIMITS.url),
});

export const experienceItemSchema = z.object({
  id: z.string().min(1).max(80),
  company: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  role: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  location: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  startDate: z.string().max(RESUME_FIELD_LIMITS.date),
  endDate: z.string().max(RESUME_FIELD_LIMITS.date),
  current: z.boolean(),
  bullets: z.array(z.string().max(RESUME_FIELD_LIMITS.bullet)).max(20),
});

export const educationItemSchema = z.object({
  id: z.string().min(1).max(80),
  institution: z.string().max(RESUME_FIELD_LIMITS.institution),
  degree: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  field: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  location: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  startDate: z.string().max(RESUME_FIELD_LIMITS.date),
  endDate: z.string().max(RESUME_FIELD_LIMITS.date),
  gpa: z.string().max(RESUME_FIELD_LIMITS.gpa),
});

export const skillGroupSchema = z.object({
  id: z.string().min(1).max(80),
  category: z.string().max(RESUME_FIELD_LIMITS.skillCategory),
  items: z.array(z.string().max(RESUME_FIELD_LIMITS.skillItem)).max(50),
});

export const projectItemSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  role: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  url: z.string().max(RESUME_FIELD_LIMITS.url),
  technologies: z.array(z.string().max(RESUME_FIELD_LIMITS.skillItem)).max(30),
  bullets: z.array(z.string().max(RESUME_FIELD_LIMITS.bullet)).max(15),
});

export const resumeContentSchema = z.object({
  contact: contactInfoSchema,
  summary: z.string().max(RESUME_FIELD_LIMITS.summary),
  experience: z.array(experienceItemSchema).max(25),
  education: z.array(educationItemSchema).max(15),
  skills: z.array(skillGroupSchema).max(20),
  projects: z.array(projectItemSchema).max(20),
});

export const targetJobSchema = z.object({
  jobTitle: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  company: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany),
  description: z.string().max(RESUME_FIELD_LIMITS.jobDescription),
  extractedKeywords: z.array(z.string().max(RESUME_FIELD_LIMITS.skillItem)).max(50),
  extractedAt: z.string().nullable(),
});

export const createResumeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(RESUME_FIELD_LIMITS.title),
  mode: z.enum(["starter", "blank"]),
  templateId: templateIdSchema.default("standard"),
});

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1).max(RESUME_FIELD_LIMITS.title).optional(),
  templateId: templateIdSchema.optional(),
  themeConfig: themeConfigSchema.optional(),
  sectionConfig: z.array(sectionConfigItemSchema).min(1).max(10).optional(),
  content: resumeContentSchema.optional(),
  targetJob: targetJobSchema.optional(),
});

export const duplicateResumeSchema = z.object({
  keepTargetJob: z.boolean().default(false),
});

// Pro plan changes must only occur through verified admin approvals, never profile PATCH
export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(1).max(RESUME_FIELD_LIMITS.contactShort),
  })
  .strict();

export const createProRequestSchema = z
  .object({
    note: z.string().trim().max(RESUME_FIELD_LIMITS.proRequestNote).optional(),
  })
  .strict();

export const adminProDecisionSchema = z
  .object({
    action: z.enum(["approve", "grant", "reject", "revoke"]),
    reviewNote: z
      .string()
      .trim()
      .max(RESUME_FIELD_LIMITS.proRequestNote)
      .optional(),
    expectedRequestedAt: z.string().datetime().nullable().optional(),
  })
  .strict();

export const printUsageSchema = z.object({
  templateId: templateIdSchema,
  resumeId: z.string().uuid().optional(),
});

export const aiBulletsRequestSchema = z.object({
  role: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany).default(""),
  company: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany).default(""),
  rawNotes: z.string().max(RESUME_FIELD_LIMITS.rawNotes).default(""),
  targetJobTitle: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany).optional(),
  mode: z.enum(["generate", "rewrite"]).default("generate"),
});

export const aiSummaryRequestSchema = z.object({
  content: resumeContentSchema,
  targetRole: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany).optional(),
});

export const aiExtractKeywordsRequestSchema = z.object({
  jobTitle: z.string().max(RESUME_FIELD_LIMITS.roleOrCompany).default(""),
  description: z.string().min(1).max(RESUME_FIELD_LIMITS.jobDescription),
  resumeId: z.string().uuid().optional(),
});

export const atsAuditRequestSchema = z.object({
  resumeId: z.string().uuid(),
});

const FIELD_LABELS: Record<string, string> = {
  title: "Resume title",
  "content.summary": "Professional summary",
  "content.contact.fullName": "Full name",
  "content.contact.jobTitle": "Target job title",
  "content.contact.email": "Email",
  "content.contact.phone": "Phone",
  "content.contact.location": "Location",
  "content.contact.linkedin": "LinkedIn URL",
  "content.contact.website": "Portfolio / Website",
  "targetJob.jobTitle": "Target job title",
  "targetJob.company": "Target company",
  "targetJob.description": "Job description",
};

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return "Invalid request payload.";
  const pathKey = first.path.join(".");
  const label =
    FIELD_LABELS[pathKey] ??
    (pathKey.startsWith("content.experience")
      ? "Work experience"
      : pathKey.startsWith("content.education")
        ? "Education"
        : pathKey.startsWith("content.skills")
          ? "Skills"
          : pathKey.startsWith("content.projects")
            ? "Projects"
            : pathKey || "Input");

  return `${label}: ${first.message}`;
}
