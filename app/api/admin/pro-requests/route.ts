import { connection } from "next/server";
import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { isAdminEmail, requireAdminSession } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { toIsoString } from "@/lib/db/mappers";
import { resumes, userProfiles } from "@/lib/db/schema";
import type { AdminUserSummary } from "@/lib/types/resume";

export async function GET() {
  await connection();

  const admin = await requireAdminSession();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  const rows = await db
    .select({
      ...getTableColumns(userProfiles),
      resumeCount: sql<number>`count(${resumes.id})::int`,
    })
    .from(userProfiles)
    .leftJoin(resumes, eq(resumes.user_id, userProfiles.user_id))
    .groupBy(userProfiles.user_id)
    .orderBy(
      sql`CASE WHEN ${userProfiles.pro_request_status} = 'pending' THEN 0 ELSE 1 END`,
      sql`${userProfiles.pro_requested_at} DESC NULLS LAST`,
      desc(userProfiles.updated_at)
    );

  const users: AdminUserSummary[] = rows.map((row) => ({
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name,
    role: row.role === "admin" || isAdminEmail(row.email) ? "admin" : "user",
    plan: row.plan,
    subscriptionStatus: row.subscription_status,
    proRequestStatus: row.pro_request_status,
    proRequestNote: row.pro_request_note ?? null,
    proRequestedAt: row.pro_requested_at
      ? toIsoString(row.pro_requested_at)
      : null,
    proReviewedAt: row.pro_reviewed_at
      ? toIsoString(row.pro_reviewed_at)
      : null,
    proReviewedBy: row.pro_reviewed_by ?? null,
    proReviewNote: row.pro_review_note ?? null,
    resumeCount: Number(row.resumeCount ?? 0),
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  }));

  const counts = {
    pending: users.filter(
      (u) => u.plan !== "pro" && u.proRequestStatus === "pending"
    ).length,
    pro: users.filter((u) => u.plan === "pro").length,
    free: users.filter((u) => u.plan === "free").length,
    rejected: users.filter(
      (u) => u.plan !== "pro" && u.proRequestStatus === "rejected"
    ).length,
    total: users.length,
  };

  return Response.json(
    { users, counts },
    { headers: { "Cache-Control": "no-store" } }
  );
}
