import { z } from "zod";
import { SECTION_IDS } from "../types/resume";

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
  fullName: z.string().max(160),
  jobTitle: z.string().max(160),
  email: z.string().max(160),
  phone: z.string().max(60),
  location: z.string().max(160),
  linkedin: z.string().max(240),
  website: z.string().max(240),
});

export const experienceItemSchema = z.object({
  id: z.string().min(1).max(80),
  company: z.string().max(160),
  role: z.string().max(160),
  location: z.string().max(160),
  startDate: z.string().max(60),
  endDate: z.string().max(60),
  current: z.boolean(),
  bullets: z.array(z.string().max(600)).max(20),
});

export const educationItemSchema = z.object({
  id: z.string().min(1).max(80),
  institution: z.string().max(200),
  degree: z.string().max(160),
  field: z.string().max(160),
  location: z.string().max(160),
  startDate: z.string().max(60),
  endDate: z.string().max(60),
  gpa: z.string().max(40),
});

export const skillGroupSchema = z.object({
  id: z.string().min(1).max(80),
  category: z.string().max(120),
  items: z.array(z.string().max(80)).max(50),
});

export const projectItemSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().max(160),
  role: z.string().max(160),
  url: z.string().max(240),
  technologies: z.array(z.string().max(80)).max(30),
  bullets: z.array(z.string().max(600)).max(15),
});

export const resumeContentSchema = z.object({
  contact: contactInfoSchema,
  summary: z.string().max(2500),
  experience: z.array(experienceItemSchema).max(25),
  education: z.array(educationItemSchema).max(15),
  skills: z.array(skillGroupSchema).max(20),
  projects: z.array(projectItemSchema).max(20),
});

export const targetJobSchema = z.object({
  jobTitle: z.string().max(160),
  company: z.string().max(160),
  description: z.string().max(15000),
  extractedKeywords: z.array(z.string().max(80)).max(50),
  extractedAt: z.string().nullable(),
});

export const createResumeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(200),
  mode: z.enum(["starter", "blank"]),
  templateId: templateIdSchema.default("standard"),
});

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  templateId: templateIdSchema.optional(),
  themeConfig: themeConfigSchema.optional(),
  sectionConfig: z.array(sectionConfigItemSchema).min(1).max(10).optional(),
  content: resumeContentSchema.optional(),
  targetJob: targetJobSchema.optional(),
});

export const duplicateResumeSchema = z.object({
  keepTargetJob: z.boolean().default(false),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(1).max(160).optional(),
  plan: z.enum(["free", "pro"]).optional(),
});

export const printUsageSchema = z.object({
  templateId: templateIdSchema,
  resumeId: z.string().uuid().optional(),
});

export const aiBulletsRequestSchema = z.object({
  role: z.string().max(160).default(""),
  company: z.string().max(160).default(""),
  rawNotes: z.string().max(2000).default(""),
  targetJobTitle: z.string().max(160).optional(),
  mode: z.enum(["generate", "rewrite"]).default("generate"),
});

export const aiSummaryRequestSchema = z.object({
  content: resumeContentSchema,
  targetRole: z.string().max(160).optional(),
});

export const aiExtractKeywordsRequestSchema = z.object({
  jobTitle: z.string().max(160).default(""),
  description: z.string().min(1).max(15000),
  resumeId: z.string().uuid().optional(),
});

export const atsAuditRequestSchema = z.object({
  resumeId: z.string().uuid(),
});
