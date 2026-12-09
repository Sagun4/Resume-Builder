import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth/server";
import { calculateAtsScore } from "@/lib/ats/scorer";
import { PRICING } from "@/lib/config/app";
import { db, ensureUserProfile } from "@/lib/db";
import { mapResumeRowToRecord } from "@/lib/db/mappers";
import { resumes, userProfiles } from "@/lib/db/schema";
import { formatZodError, updateResumeSchema } from "@/lib/validation/resume";

const uuidSchema = z.string().uuid();
const txidSql = sql<string>`pg_current_xact_id()::text`;

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return Response.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  const [row] = await db
    .select()
    .from(resumes)
    .where(and(eq(resumes.id, id), eq(resumes.user_id, session.user.id)));

  if (!row) {
    return Response.json({ error: "Resume not found" }, { status: 404 });
  }

  return Response.json(
    { resume: mapResumeRowToRecord(row) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return Response.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateResumeSchema.safeParse(body);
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

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  const userResumes = await db
    .select()
    .from(resumes)
    .where(eq(resumes.user_id, session.user.id))
    .orderBy(desc(resumes.updated_at));

  const existing = userResumes.find((r) => r.id === id);
  if (!existing) {
    return Response.json({ error: "Resume not found" }, { status: 404 });
  }

  const plan = profile?.plan ?? "free";
  const editableIds = new Set(
    userResumes.slice(0, PRICING.free.limits.maxResumes).map((r) => r.id)
  );
  if (
    plan === "free" &&
    userResumes.length > PRICING.free.limits.maxResumes &&
    !editableIds.has(existing.id)
  ) {
    return Response.json(
      { error: "Resume is read-only on Free plan", reason: "read_only_resume" },
      { status: 403 }
    );
  }

  if (
    plan === "free" &&
    parsed.data.templateId !== undefined &&
    !(PRICING.free.limits.templates as readonly string[]).includes(
      parsed.data.templateId
    ) &&
    parsed.data.templateId !== existing.template_id
  ) {
    return Response.json(
      { error: "Pro template required", reason: "pro_template" },
      { status: 403 }
    );
  }

  const nextTitle = parsed.data.title ?? existing.title;
  const nextTemplateId = parsed.data.templateId ?? existing.template_id;
  const nextThemeConfig = parsed.data.themeConfig ?? existing.theme_config;
  const nextSectionConfig = parsed.data.sectionConfig ?? existing.section_config;
  const nextContent = parsed.data.content ?? existing.content;
  const nextTargetJob = parsed.data.targetJob ?? existing.target_job;
  const ats = calculateAtsScore(
    nextContent,
    nextSectionConfig,
    nextThemeConfig,
    nextTargetJob
  );

  const [updated] = await db
    .update(resumes)
    .set({
      title: nextTitle,
      template_id: nextTemplateId,
      theme_config: nextThemeConfig,
      section_config: nextSectionConfig,
      content: nextContent,
      target_job: nextTargetJob,
      ats_score: ats.totalScore,
      updated_at: new Date(),
    })
    .where(and(eq(resumes.id, id), eq(resumes.user_id, session.user.id)))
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

  if (!updated) {
    return Response.json({ error: "Resume not found" }, { status: 404 });
  }

  return Response.json({
    resume: mapResumeRowToRecord(updated),
    txid: updated.txid,
  });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return Response.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  const [deleted] = await db
    .delete(resumes)
    .where(and(eq(resumes.id, id), eq(resumes.user_id, session.user.id)))
    .returning({ id: resumes.id, txid: txidSql });

  if (!deleted) {
    return Response.json({ error: "Resume not found" }, { status: 404 });
  }

  return Response.json({
    deletedId: deleted.id,
    txid: deleted.txid,
  });
}
