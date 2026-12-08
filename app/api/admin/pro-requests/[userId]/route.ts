import { count, eq, getTableColumns, sql } from "drizzle-orm";
import { isAdminEmail, requireAdminSession } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { toIsoString } from "@/lib/db/mappers";
import { resumes, userProfiles, type UserProfileRow } from "@/lib/db/schema";
import type { AdminUserSummary } from "@/lib/types/resume";
import { adminProDecisionSchema, formatZodError } from "@/lib/validation/resume";

const txidSql = sql<string>`pg_current_xact_id()::text`;

type RouteContext = {
  params: Promise<{ userId: string }>;
};

function mapRowToAdminSummary(
  row: UserProfileRow,
  resumeCount: number
): AdminUserSummary {
  return {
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
    resumeCount,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function normalizeIsoTimestamp(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? toIsoString(value) : parsed.toISOString();
}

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
  const { action, expectedRequestedAt } = parsed.data;

  const txResult = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select(getTableColumns(userProfiles))
      .from(userProfiles)
      .where(eq(userProfiles.user_id, targetUserId))
      .for("update");

    if (!existing) {
      return { ok: false as const, status: 404, error: "User not found." };
    }

    const [countRow] = await tx
      .select({ total: count() })
      .from(resumes)
      .where(eq(resumes.user_id, targetUserId));
    const resumeCount = Number(countRow?.total ?? 0);

    const conflict = (error: string) => ({
      ok: false as const,
      status: 409,
      error,
      user: mapRowToAdminSummary(existing, resumeCount),
    });

    const requestedAtMismatch =
      expectedRequestedAt !== undefined &&
      normalizeIsoTimestamp(existing.pro_requested_at) !==
        normalizeIsoTimestamp(expectedRequestedAt);

    if (action === "approve") {
      if (existing.plan === "pro") {
        return conflict(
          "This user already has Pro access. Refresh to see the latest status."
        );
      }
      if (existing.pro_request_status !== "pending") {
        return conflict(
          "This Pro request is no longer pending (it may have been reviewed or withdrawn)."
        );
      }
      if (requestedAtMismatch) {
        return conflict(
          "This Pro request changed since you loaded the page. Review the latest request before deciding."
        );
      }
    } else if (action === "grant") {
      if (existing.plan === "pro") {
        return conflict("This user already has Pro access.");
      }
      if (existing.pro_request_status === "pending") {
        return conflict(
          "This user has a pending Pro request. Refresh to review and approve it instead."
        );
      }
    } else if (action === "reject") {
      if (existing.plan === "pro") {
        return conflict("Cannot reject: this user already has Pro access.");
      }
      if (existing.pro_request_status !== "pending") {
        return conflict("Cannot reject: this Pro request is no longer pending.");
      }
      if (requestedAtMismatch) {
        return conflict(
          "This Pro request changed since you loaded the page. Review the latest request before deciding."
        );
      }
    } else if (action === "revoke") {
      if (existing.plan !== "pro") {
        return conflict("Cannot revoke: this user is already on the Free plan.");
      }
    }

    const patch =
      action === "approve" || action === "grant"
        ? {
            plan: "pro" as const,
            subscription_status: "active" as const,
            pro_request_status: "approved" as const,
            pro_reviewed_at: now,
            pro_reviewed_by: reviewerEmail,
            pro_review_note: reviewNote,
            updated_at: now,
          }
        : action === "reject"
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

    return {
      ok: true as const,
      updated,
      resumeCount,
    };
  });

  if (!txResult.ok) {
    return Response.json(
      {
        error: txResult.error,
        ...("user" in txResult && txResult.user ? { user: txResult.user } : {}),
      },
      { status: txResult.status }
    );
  }

  return Response.json({
    user: mapRowToAdminSummary(txResult.updated, txResult.resumeCount),
    txid: txResult.updated.txid ?? null,
  });
}
