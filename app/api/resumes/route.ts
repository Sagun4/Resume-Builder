import { count, desc, eq, sql } from "drizzle-orm";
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
import { createResumeSchema, formatZodError } from "@/lib/validation/resume";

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
      {
        error: formatZodError(parsed.error),
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  await ensureUserProfile(session.user);

  const txResult = await db.transaction(async (tx) => {
    // Lock this user's profile row to serialize concurrent resume creations
    const [profile] = await tx
      .select({
        plan: userProfiles.plan,
        full_name: userProfiles.full_name,
      })
      .from(userProfiles)
      .where(eq(userProfiles.user_id, session.user.id))
      .for("update");

    const plan = profile?.plan ?? "free";

    const [countRow] = await tx
      .select({ total: count() })
      .from(resumes)
      .where(eq(resumes.user_id, session.user.id));

    const existingCount = Number(countRow?.total ?? 0);
    if (plan === "free" && existingCount >= PRICING.free.limits.maxResumes) {
      return {
        ok: false as const,
        status: 403,
        error: `Free plan allows up to ${PRICING.free.limits.maxResumes} resumes`,
        reason: "resume_limit" as const,
      };
    }

    if (
      plan === "free" &&
      !(PRICING.free.limits.templates as readonly string[]).includes(
        parsed.data.templateId
      )
    ) {
      return {
        ok: false as const,
        status: 403,
        error: "Pro template required",
        reason: "pro_template" as const,
      };
    }

    const baseContent =
      parsed.data.mode === "starter"
        ? createStarterResumeContent()
        : createBlankResumeContent();

    const content = {
      ...baseContent,
      contact: {
        ...baseContent.contact,
        fullName:
          profile?.full_name || session.user.name || baseContent.contact.fullName,
        email: session.user.email || baseContent.contact.email,
      },
    };

    const themeConfig = { ...DEFAULT_THEME_CONFIG };
    const sectionConfig = DEFAULT_SECTION_CONFIG.map((s) => ({ ...s }));
    const targetJob = createEmptyTargetJob();
    const ats = calculateAtsScore(content, sectionConfig, themeConfig, targetJob);

    const [inserted] = await tx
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

    return { ok: true as const, inserted };
  });

  if (!txResult.ok) {
    return Response.json(
      { error: txResult.error, reason: txResult.reason },
      { status: txResult.status }
    );
  }

  return Response.json(
    {
      resume: mapResumeRowToRecord(txResult.inserted),
      txid: txResult.inserted.txid,
    },
    { status: 201 }
  );
}
