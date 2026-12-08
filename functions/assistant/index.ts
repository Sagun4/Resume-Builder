import { attachDatabasePool } from "@neon/functions";
import { and, count, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { Pool } from "pg";
import {
  extractKeywordsWithGemini,
  generateBulletsWithGemini,
  generateSummaryWithGemini,
  getGeminiModel,
} from "../../lib/ai/gemini";
import { calculateAtsScore } from "../../lib/ats/scorer";
import { PRICING } from "../../lib/config/app";
import { getCurrentUtcMonth } from "../../lib/db/mappers";
import * as schema from "../../lib/db/schema";
import { resumes, usageEvents, userProfiles } from "../../lib/db/schema";
import {
  aiBulletsRequestSchema,
  aiExtractKeywordsRequestSchema,
  aiSummaryRequestSchema,
  atsAuditRequestSchema,
} from "../../lib/validation/resume";

const databaseUrl = (process.env.DATABASE_URL ?? "").replace(
  "sslmode=require",
  "sslmode=verify-full"
);

const pool = new Pool({
  connectionString: databaseUrl,
  max: 5,
});
attachDatabasePool(pool);

const db = drizzle(pool, { schema });

const authBaseUrl = process.env.NEON_AUTH_BASE_URL!;
const jwksUrl =
  process.env.NEON_AUTH_JWKS_URL ?? `${authBaseUrl}/.well-known/jwks.json`;
const authIssuer = new URL(authBaseUrl).origin;
const jwks = createRemoteJWKSet(new URL(jwksUrl));

const txidSql = sql<string>`pg_current_xact_id()::text`;

interface VerifiedCaller {
  userId: string;
  email: string;
  name: string;
}

async function verifyBearerToken(
  authHeader: string | undefined
): Promise<VerifiedCaller | null> {
  if (!authHeader?.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, jwks, { issuer: authIssuer });
    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      return null;
    }
    const email =
      typeof payload.email === "string"
        ? payload.email
        : `${payload.sub}@users.craftcv.local`;
    const name =
      typeof payload.name === "string" && payload.name.trim().length > 0
        ? payload.name.trim()
        : email.split("@")[0] || "CraftCV User";

    return { userId: payload.sub, email, name };
  } catch {
    return null;
  }
}

async function checkAiQuota(caller: VerifiedCaller, monthUtc: string) {
  await db
    .insert(userProfiles)
    .values({
      user_id: caller.userId,
      email: caller.email,
      full_name: caller.name,
      plan: "free",
      subscription_status: "inactive",
    })
    .onConflictDoNothing({ target: userProfiles.user_id });

  const [profile] = await db
    .select({
      plan: userProfiles.plan,
    })
    .from(userProfiles)
    .where(eq(userProfiles.user_id, caller.userId));

  const plan = profile?.plan ?? "free";

  const [usageRow] = await db
    .select({ used: count() })
    .from(usageEvents)
    .where(
      and(
        eq(usageEvents.user_id, caller.userId),
        eq(usageEvents.month_utc, monthUtc),
        eq(usageEvents.event_type, "ai_generate")
      )
    );

  const used = Number(usageRow?.used ?? 0);
  if (plan !== "pro" && used >= PRICING.free.limits.aiUsesPerMonth) {
    return {
      ok: false as const,
      plan,
      used,
      limit: PRICING.free.limits.aiUsesPerMonth,
    };
  }

  return { ok: true as const, plan, used };
}

const app = new Hono();

app.use(
  "*",
  cors({
    origin: (origin) => origin || "*",
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  })
);

app.get("/health", async (c) => {
  const [ping] = await db.execute(sql`SELECT 1 AS ok`).then((r) => r.rows);
  return c.json({
    ok: Boolean(ping),
    service: "craftcv-assistant",
    aiProvider: "gemini",
    model: getGeminiModel(),
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
    ),
    branch: process.env.NEON_BRANCH ?? "unknown",
    branchId: process.env.NEON_BRANCH_ID ?? "unknown",
    timestamp: new Date().toISOString(),
  });
});

app.post("/ai/bullets", async (c) => {
  const caller = await verifyBearerToken(c.req.header("authorization"));
  if (!caller) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = aiBulletsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      400
    );
  }

  const monthUtc = getCurrentUtcMonth();
  const quota = await checkAiQuota(caller, monthUtc);
  if (!quota.ok) {
    return c.json(
      {
        error: "Monthly AI quota reached on Free plan",
        code: "ai_quota",
        used: quota.used,
        limit: quota.limit,
      },
      403
    );
  }

  let suggestions: string[];
  try {
    suggestions = await generateBulletsWithGemini({
      role: parsed.data.role,
      company: parsed.data.company,
      rawNotes: parsed.data.mode === "rewrite" ? parsed.data.rawNotes : "",
      targetJobTitle: parsed.data.targetJobTitle,
      mode: parsed.data.mode,
    });
  } catch (err) {
    console.error("[assistant /ai/bullets] Gemini error:", err);
    return c.json(
      {
        error:
          err instanceof Error && err.message.includes("GEMINI_API_KEY")
            ? "Gemini API key is not configured on the backend."
            : "Gemini could not generate bullet suggestions. Please try again.",
      },
      502
    );
  }

  const model = getGeminiModel();
  const [logged] = await db
    .insert(usageEvents)
    .values({
      user_id: caller.userId,
      event_type: "ai_generate",
      month_utc: monthUtc,
      metadata: {
        action: "bullets",
        provider: "gemini",
        model,
        mode: parsed.data.mode,
        role: parsed.data.role,
      },
    })
    .returning({ id: usageEvents.id, txid: txidSql });

  return c.json({
    suggestions,
    model,
    txid: logged?.txid ?? null,
    usageCount: quota.used + 1,
    monthUtc,
  });
});

app.post("/ai/summary", async (c) => {
  const caller = await verifyBearerToken(c.req.header("authorization"));
  if (!caller) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = aiSummaryRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      400
    );
  }

  const monthUtc = getCurrentUtcMonth();
  const quota = await checkAiQuota(caller, monthUtc);
  if (!quota.ok) {
    return c.json(
      {
        error: "Monthly AI quota reached on Free plan",
        code: "ai_quota",
        used: quota.used,
        limit: quota.limit,
      },
      403
    );
  }

  let summary: string;
  try {
    summary = await generateSummaryWithGemini(
      parsed.data.content,
      parsed.data.targetRole
    );
  } catch (err) {
    console.error("[assistant /ai/summary] Gemini error:", err);
    return c.json(
      {
        error:
          err instanceof Error && err.message.includes("GEMINI_API_KEY")
            ? "Gemini API key is not configured on the backend."
            : "Gemini could not draft the summary. Please try again.",
      },
      502
    );
  }

  const model = getGeminiModel();
  const [logged] = await db
    .insert(usageEvents)
    .values({
      user_id: caller.userId,
      event_type: "ai_generate",
      month_utc: monthUtc,
      metadata: {
        action: "summary",
        provider: "gemini",
        model,
        targetRole: parsed.data.targetRole ?? "",
      },
    })
    .returning({ id: usageEvents.id, txid: txidSql });

  return c.json({
    summary,
    model,
    txid: logged?.txid ?? null,
    usageCount: quota.used + 1,
    monthUtc,
  });
});

app.post("/ai/extract-keywords", async (c) => {
  const caller = await verifyBearerToken(c.req.header("authorization"));
  if (!caller) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = aiExtractKeywordsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      400
    );
  }

  if (parsed.data.resumeId) {
    const [owned] = await db
      .select({ id: resumes.id })
      .from(resumes)
      .where(
        and(
          eq(resumes.id, parsed.data.resumeId),
          eq(resumes.user_id, caller.userId)
        )
      );
    if (!owned) {
      return c.json({ error: "Resume not found" }, 404);
    }
  }

  const monthUtc = getCurrentUtcMonth();
  const quota = await checkAiQuota(caller, monthUtc);
  if (!quota.ok) {
    return c.json(
      {
        error: "Monthly AI quota reached on Free plan",
        code: "ai_quota",
        used: quota.used,
        limit: quota.limit,
      },
      403
    );
  }

  let keywords: string[];
  try {
    keywords = await extractKeywordsWithGemini(
      parsed.data.jobTitle,
      parsed.data.description
    );
  } catch (err) {
    console.error("[assistant /ai/extract-keywords] Gemini error:", err);
    return c.json(
      {
        error:
          err instanceof Error && err.message.includes("GEMINI_API_KEY")
            ? "Gemini API key is not configured on the backend."
            : "Gemini could not extract job keywords. Please try again.",
      },
      502
    );
  }

  const extractedAt = new Date().toISOString();
  const model = getGeminiModel();
  const [logged] = await db
    .insert(usageEvents)
    .values({
      user_id: caller.userId,
      event_type: "ai_generate",
      month_utc: monthUtc,
      metadata: {
        action: "extract_keywords",
        provider: "gemini",
        model,
        jobTitle: parsed.data.jobTitle,
        keywordCount: keywords.length,
      },
    })
    .returning({ id: usageEvents.id, txid: txidSql });

  return c.json({
    keywords,
    extractedAt,
    model,
    txid: logged?.txid ?? null,
    usageCount: quota.used + 1,
    monthUtc,
  });
});

app.post("/ats/audit", async (c) => {
  const caller = await verifyBearerToken(c.req.header("authorization"));
  if (!caller) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = atsAuditRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      400
    );
  }

  const [row] = await db
    .select()
    .from(resumes)
    .where(
      and(
        eq(resumes.id, parsed.data.resumeId),
        eq(resumes.user_id, caller.userId)
      )
    );

  if (!row) {
    return c.json({ error: "Resume not found" }, 404);
  }

  const ats = calculateAtsScore(
    row.content,
    row.section_config,
    row.theme_config,
    row.target_job
  );

  const [updated] = await db
    .update(resumes)
    .set({
      ats_score: ats.totalScore,
      updated_at: new Date(),
    })
    .where(and(eq(resumes.id, row.id), eq(resumes.user_id, caller.userId)))
    .returning({ id: resumes.id, txid: txidSql });

  return c.json({
    resumeId: row.id,
    ats,
    txid: updated?.txid ?? null,
  });
});

export default app;
