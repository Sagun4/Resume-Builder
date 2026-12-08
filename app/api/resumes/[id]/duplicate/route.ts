import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth/server";
import { calculateAtsScore } from "@/lib/ats/scorer";
import { PRICING } from "@/lib/config/app";
import { db, ensureUserProfile } from "@/lib/db";
import { mapResumeRowToRecord } from "@/lib/db/mappers";
import { resumes, userProfiles } from "@/lib/db/schema";
import { createEmptyTargetJob } from "@/lib/types/resume";
import { duplicateResumeSchema } from "@/lib/validation/resume";

const uuidSchema = z.string().uuid();
const txidSql = sql<string>`pg_current_xact_id()::text`;

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return Response.json({ error: "Invalid resume ID" }, { status: 400 });
  }

  let body: unknown = {};
  try {
    const raw = await request.text();
    if (raw.trim().length > 0) {
      body = JSON.parse(raw);
    }
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = duplicateResumeSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid duplicate payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await ensureUserProfile(session.user);

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  const userResumes = await db
    .select({ id: resumes.id })
    .from(resumes)
    .where(eq(resumes.user_id, session.user.id));

  const plan = profile?.plan ?? "free";
  if (plan === "free" && userResumes.length >= PRICING.free.limits.maxResumes) {
    return Response.json(
      { error: "Free plan allows 1 resume", reason: "resume_limit" },
      { status: 403 }
    );
  }

  const [source] = await db
    .select()
    .from(resumes)
    .where(and(eq(resumes.id, id), eq(resumes.user_id, session.user.id)));

  if (!source) {
    return Response.json({ error: "Resume not found" }, { status: 404 });
  }

  const nextTargetJob = parsed.data.keepTargetJob
    ? structuredClone(source.target_job)
    : createEmptyTargetJob();

  const ats = calculateAtsScore(
    source.content,
    source.section_config,
    source.theme_config,
    nextTargetJob
  );

  const [cloned] = await db
    .insert(resumes)
    .values({
      user_id: session.user.id,
      title: `${source.title} (Copy)`,
      template_id: source.template_id,
      theme_config: structuredClone(source.theme_config),
      section_config: structuredClone(source.section_config),
      content: structuredClone(source.content),
      target_job: nextTargetJob,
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
      resume: mapResumeRowToRecord(cloned),
      txid: cloned.txid,
    },
    { status: 201 }
  );
}
