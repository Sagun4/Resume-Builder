import { desc, eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { calculateAtsScore } from "@/lib/ats/scorer";
import { PRICING } from "@/lib/config/app";
import { db, ensureUserProfile } from "@/lib/db";
import { mapResumeRowToRecord } from "@/lib/db/mappers";
import { resumes, userProfiles } from "@/lib/db/schema";
import {
  createBlankResumeContent,
  createEmptyTargetJob,
  createStarterResumeContent,
  DEFAULT_SECTION_CONFIG,
  DEFAULT_THEME_CONFIG,
} from "@/lib/types/resume";
import { createResumeSchema } from "@/lib/validation/resume";

const txidSql = sql<string>`pg_current_xact_id()::text`;

export async function GET() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureUserProfile(session.user);

  const rows = await db
    .select()
    .from(resumes)
    .where(eq(resumes.user_id, session.user.id))
    .orderBy(desc(resumes.updated_at));

  return Response.json(
    { resumes: rows.map(mapResumeRowToRecord) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createResumeSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid resume payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await ensureUserProfile(session.user);

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  const existing = await db
    .select({ id: resumes.id })
    .from(resumes)
    .where(eq(resumes.user_id, session.user.id));

  const plan = profile?.plan ?? "free";
  if (plan === "free" && existing.length >= PRICING.free.limits.maxResumes) {
    return Response.json(
      { error: "Free plan allows 1 resume", reason: "resume_limit" },
      { status: 403 }
    );
  }

  if (plan === "free" && parsed.data.templateId !== "standard") {
    return Response.json(
      { error: "Pro template required", reason: "pro_template" },
      { status: 403 }
    );
  }

  const baseContent =
    parsed.data.mode === "starter"
      ? createStarterResumeContent()
      : createBlankResumeContent();

  // Personalize contact header with the signed-in user's real identity
  const content = {
    ...baseContent,
    contact: {
      ...baseContent.contact,
      fullName: profile?.full_name || session.user.name || baseContent.contact.fullName,
      email: session.user.email || baseContent.contact.email,
    },
  };

  const themeConfig = { ...DEFAULT_THEME_CONFIG };
  const sectionConfig = DEFAULT_SECTION_CONFIG.map((s) => ({ ...s }));
  const targetJob = createEmptyTargetJob();
  const ats = calculateAtsScore(content, sectionConfig, themeConfig, targetJob);

  const [inserted] = await db
    .insert(resumes)
    .values({
      ...(parsed.data.id ? { id: parsed.data.id } : {}),
      user_id: session.user.id,
      title: parsed.data.title,
      template_id: parsed.data.templateId,
      theme_config: themeConfig,
      section_config: sectionConfig,
      content,
      target_job: targetJob,
      ats_score: ats.totalScore,
    })
    .returning({
      id: resumes.id,
      user_id: resumes.user_id,
      title: resumes.title,
      template_id: resumes.template_id,
      theme_config: resumes.theme_config,
      section_config: resumes.section_config,
      content: resumes.content,
      target_job: resumes.target_job,
      ats_score: resumes.ats_score,
      created_at: resumes.created_at,
      updated_at: resumes.updated_at,
      txid: txidSql,
    });

  return Response.json(
    {
      resume: mapResumeRowToRecord(inserted),
      txid: inserted.txid,
    },
    { status: 201 }
  );
}
