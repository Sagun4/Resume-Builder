import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { ResumeContent } from "../types/resume";

export interface BulletSuggestionInput {
  role: string;
  company: string;
  rawNotes: string;
  targetJobTitle?: string;
  mode: "generate" | "rewrite";
}

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export function getGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  return configured && configured.length > 0
    ? configured
    : DEFAULT_GEMINI_MODEL;
}

function getGenerationConfig(model: string, maxTokens: number) {
  if (model.includes("flash-lite")) {
    return {
      thinking_level: "minimal" as const,
      max_output_tokens: maxTokens,
    };
  }
  return {
    thinking_level: "low" as const,
    max_output_tokens: Math.max(maxTokens, 4096),
  };
}

let cachedClient: GoogleGenAI | null = null;
let cachedKey: string | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured on the assistant function."
    );
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: 30_000 },
    });
    cachedKey = apiKey;
  }
  return cachedClient;
}

function parseJsonResponse<T>(rawText: string | null | undefined, schema: z.ZodType<T>): T {
  const text = (rawText ?? "").trim();
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Strip accidental markdown code fences if present
    const stripped = text
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    parsed = JSON.parse(stripped);
  }

  return schema.parse(parsed);
}

const bulletsResponseSchema = z.object({
  bullets: z.array(z.string().trim().min(1)).min(1).max(6),
});

export async function generateBulletsWithGemini(
  input: BulletSuggestionInput
): Promise<string[]> {
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const role = input.role.trim() || "Professional";
  const company = input.company.trim() || "the organization";
  const targetJobTitle = input.targetJobTitle?.trim();
  const rawNotes = input.rawNotes.trim();

  const promptParts = [
    `Mode: ${input.mode === "rewrite" && rawNotes ? "Rewrite rough notes into 4 distinct ATS resume bullets" : "Generate 4 distinct ATS resume bullets from role context"}`,
    `Role: ${role}`,
    `Company: ${company}`,
  ];
  if (targetJobTitle) {
    promptParts.push(`Target Job Title: ${targetJobTitle}`);
  }
  if (input.mode === "rewrite" && rawNotes) {
    promptParts.push(`Rough Notes / Existing Bullet:\n${rawNotes}`);
  }

  const interaction = await ai.interactions.create({
    model,
    store: false,
    system_instruction: [
      "You are an expert ATS resume writer.",
      "Return exactly 4 concise, single-sentence resume bullet points as JSON.",
      "Rules:",
      "- Start every bullet with a strong action verb (e.g., Architected, Led, Optimized, Built, Reduced, Shipped).",
      "- Never use first-person pronouns (I, me, my, we).",
      "- Never fabricate metrics or numbers. If the input lacks numbers, include an editable placeholder like [X%], [$X], or [N+] where quantification strengthens the bullet.",
      "- Keep each bullet under 26 words, plain text only, with no leading bullet symbols or numbering.",
    ].join("\n"),
    input: promptParts.join("\n"),
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          bullets: {
            type: "array",
            items: { type: "string" },
            minItems: 4,
            maxItems: 4,
            description: "Exactly 4 concise ATS-safe resume bullet points",
          },
        },
        required: ["bullets"],
      },
    },
    generation_config: getGenerationConfig(model, 1200),
  });

  const data = parseJsonResponse(interaction.output_text, bulletsResponseSchema);
  return data.bullets
    .map((b) => b.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 4);
}

const summaryResponseSchema = z.object({
  summary: z.string().trim().min(10),
});

export async function generateSummaryWithGemini(
  content: ResumeContent,
  targetRole?: string
): Promise<string> {
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const contextPayload = {
    targetRole: targetRole?.trim() || content.contact.jobTitle.trim() || null,
    jobTitle: content.contact.jobTitle.trim() || null,
    skills: content.skills.map((g) => ({
      category: g.category,
      items: g.items,
    })),
    experience: content.experience.slice(0, 4).map((e) => ({
      role: e.role,
      company: e.company,
      startDate: e.startDate,
      endDate: e.current ? "Present" : e.endDate,
      bullets: e.bullets.filter((b) => b.trim()).slice(0, 3),
    })),
    education: content.education.slice(0, 2).map((e) => ({
      degree: e.degree,
      field: e.field,
      institution: e.institution,
    })),
    projects: content.projects.slice(0, 2).map((p) => ({
      name: p.name,
      role: p.role,
      technologies: p.technologies,
    })),
  };

  const interaction = await ai.interactions.create({
    model,
    store: false,
    system_instruction: [
      "You are an expert ATS resume writer.",
      "Write a crisp 2-3 sentence professional summary (40-75 words) grounded strictly in the candidate's provided resume data.",
      "Rules:",
      "- Never use first-person pronouns (I, me, my, we).",
      "- Never invent degrees, companies, years of experience, or metrics not present in the provided data.",
      "- Plain text only (no markdown, no bullet points).",
    ].join("\n"),
    input: `Candidate Resume Context (JSON):\n${JSON.stringify(contextPayload, null, 2)}`,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          summary: {
            type: "string",
            description: "2-3 sentence ATS-safe professional summary",
          },
        },
        required: ["summary"],
      },
    },
    generation_config: getGenerationConfig(model, 800),
  });

  const data = parseJsonResponse(interaction.output_text, summaryResponseSchema);
  return data.summary;
}

const keywordsResponseSchema = z.object({
  keywords: z.array(z.string().trim().min(1)).min(1).max(25),
});

export async function extractKeywordsWithGemini(
  jobTitle: string,
  description: string
): Promise<string[]> {
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const interaction = await ai.interactions.create({
    model,
    store: false,
    system_instruction: [
      "You are an ATS keyword extraction engine.",
      "Extract 8 to 18 high-signal, concrete, deduplicated resume keywords from the job title and description.",
      "Rules:",
      "- Focus on hard skills, technologies, frameworks, tools, methodologies, and core domain competencies.",
      "- Keep each keyword short (1-3 words) and use canonical industry casing (e.g., TypeScript, PostgreSQL, CI/CD, Design Systems).",
      "- Exclude generic fluff words (e.g., passionate, fast-paced, team player, competitive salary).",
    ].join("\n"),
    input: `Job Title: ${jobTitle.trim() || "Unspecified"}\n\nJob Description:\n${description.trim()}`,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          keywords: {
            type: "array",
            items: { type: "string" },
            minItems: 5,
            maxItems: 18,
            description: "Deduplicated high-signal ATS keywords",
          },
        },
        required: ["keywords"],
      },
    },
    generation_config: getGenerationConfig(model, 1000),
  });

  const data = parseJsonResponse(interaction.output_text, keywordsResponseSchema);
  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const kw of data.keywords) {
    const clean = kw.trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      deduped.push(clean);
    }
    if (deduped.length >= 18) break;
  }
  return deduped;
}
