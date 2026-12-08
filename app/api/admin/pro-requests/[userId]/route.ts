import { count, eq, getTableColumns, sql } from "drizzle-orm";
import { requireAdminSession } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { toIsoString } from "@/lib/db/mappers";
import { resumes, userProfiles } from "@/lib/db/schema";
import type { AdminUserSummary } from "@/lib/types/resume";
import { adminProDecisionSchema, formatZodError } from "@/lib/validation/resume";

const txidSql = sql<string>`pg_current_xact_id()::text`;

type RouteContext = {
  params: Promise<{ userId: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await requireAdminSession();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  const { userId: rawUserId } = await params;
  const targetUserId = decodeURIComponent(rawUserId).trim();
  if (!targetUserId) {
    return Response.json({ error: "Invalid user ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = adminProDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: formatZodError(parsed.error),
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const now = new Date();
  const reviewNote = parsed.data.reviewNote ? parsed.data.reviewNote : null;
  const reviewerEmail = admin.session.user.email;

  const txResult = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ user_id: userProfiles.user_id })
      .from(userProfiles)
      .where(eq(userProfiles.user_id, targetUserId))
      .for("update");

    if (!existing) {
      return { ok: false as const, status: 404, error: "User not found." };
    }

    const patch =
      parsed.data.action === "approve"
        ? {
            plan: "pro" as const,
            subscription_status: "active" as const,
            pro_request_status: "approved" as const,
            pro_reviewed_at: now,
            pro_reviewed_by: reviewerEmail,
            pro_review_note: reviewNote,
            updated_at: now,
          }
        : parsed.data.action === "reject"
          ? {
              plan: "free" as const,
              subscription_status: "inactive" as const,
              pro_request_status: "rejected" as const,
              pro_reviewed_at: now,
              pro_reviewed_by: reviewerEmail,
              pro_review_note: reviewNote,
              updated_at: now,
            }
          : {
              plan: "free" as const,
              subscription_status: "canceled" as const,
              pro_request_status: "none" as const,
              pro_reviewed_at: now,
              pro_reviewed_by: reviewerEmail,
              pro_review_note: reviewNote,
              updated_at: now,
            };

    const [updated] = await tx
      .update(userProfiles)
      .set(patch)
      .where(eq(userProfiles.user_id, targetUserId))
      .returning({
        ...getTableColumns(userProfiles),
        txid: txidSql,
      });

    const [countRow] = await tx
      .select({ total: count() })
      .from(resumes)
      .where(eq(resumes.user_id, targetUserId));

    return {
      ok: true as const,
      updated,
      resumeCount: Number(countRow?.total ?? 0),
    };
  });

  if (!txResult.ok) {
    return Response.json(
      { error: txResult.error },
      { status: txResult.status }
    );
  }

  const row = txResult.updated;
  const user: AdminUserSummary = {
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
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
    resumeCount: txResult.resumeCount,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };

  return Response.json({
    user,
    txid: row.txid ?? null,
  });
}
