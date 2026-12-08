import { eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db, ensureUserProfile } from "@/lib/db";
import { mapUserProfileRow } from "@/lib/db/mappers";
import { userProfiles } from "@/lib/db/schema";
import { formatZodError, updateProfileSchema } from "@/lib/validation/resume";

const txidSql = sql<string>`pg_current_xact_id()::text`;

export async function GET() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureUserProfile(session.user);

  const [row] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  return Response.json(
    {
      profile: mapUserProfileRow(row, {
        fullName: session.user.name || session.user.email,
        email: session.user.email,
      }),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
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

  // Explicitly reject attempts to self-assign subscription plans, roles, or Pro approvals via profile update
  const forbiddenProfileKeys = [
    "plan",
    "role",
    "subscriptionStatus",
    "subscription_status",
    "proRequestStatus",
    "pro_request_status",
    "proRequestNote",
    "pro_request_note",
    "proRequestedAt",
    "pro_requested_at",
    "proReviewedAt",
    "pro_reviewed_at",
    "proReviewedBy",
    "pro_reviewed_by",
    "proReviewNote",
    "pro_review_note",
  ];

  if (
    typeof body === "object" &&
    body !== null &&
    forbiddenProfileKeys.some((key) => key in body)
  ) {
    return Response.json(
      {
        error:
          "Plan, role, and Pro approval changes require admin approval and cannot be updated from profile settings.",
      },
      { status: 403 }
    );
  }

  const parsed = updateProfileSchema.safeParse(body);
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

  const [updated] = await db
    .update(userProfiles)
    .set({
      full_name: parsed.data.fullName,
      updated_at: new Date(),
    })
    .where(eq(userProfiles.user_id, session.user.id))
    .returning({
      user_id: userProfiles.user_id,
      email: userProfiles.email,
      full_name: userProfiles.full_name,
      plan: userProfiles.plan,
      role: userProfiles.role,
      subscription_status: userProfiles.subscription_status,
      current_period_end: userProfiles.current_period_end,
      pro_request_status: userProfiles.pro_request_status,
      pro_request_note: userProfiles.pro_request_note,
      pro_requested_at: userProfiles.pro_requested_at,
      pro_reviewed_at: userProfiles.pro_reviewed_at,
      pro_reviewed_by: userProfiles.pro_reviewed_by,
      pro_review_note: userProfiles.pro_review_note,
      created_at: userProfiles.created_at,
      updated_at: userProfiles.updated_at,
      txid: txidSql,
    });

  return Response.json({
    profile: mapUserProfileRow(updated, {
      fullName: session.user.name || session.user.email,
      email: session.user.email,
    }),
    txid: updated?.txid ?? null,
  });
}
