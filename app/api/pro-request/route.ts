import { eq, getTableColumns, sql } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db, ensureUserProfile } from "@/lib/db";
import { mapUserProfileRow } from "@/lib/db/mappers";
import { userProfiles } from "@/lib/db/schema";
import { createProRequestSchema, formatZodError } from "@/lib/validation/resume";

const txidSql = sql<string>`pg_current_xact_id()::text`;

export async function POST(request: Request) {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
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

  const parsed = createProRequestSchema.safeParse(body);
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
    const [profile] = await tx
      .select({
        plan: userProfiles.plan,
        pro_request_status: userProfiles.pro_request_status,
      })
      .from(userProfiles)
      .where(eq(userProfiles.user_id, session.user.id))
      .for("update");

    if (profile?.plan === "pro") {
      return {
        ok: false as const,
        status: 400,
        error: "Your workspace already has Pro access.",
      };
    }

    if (profile?.pro_request_status === "pending") {
      return {
        ok: false as const,
        status: 409,
        error:
          "You already have a pending Pro access request awaiting admin approval.",
      };
    }

    const now = new Date();
    const note = parsed.data.note ? parsed.data.note : null;

    const [updated] = await tx
      .update(userProfiles)
      .set({
        pro_request_status: "pending",
        pro_request_note: note,
        pro_requested_at: now,
        pro_reviewed_at: null,
        pro_reviewed_by: null,
        pro_review_note: null,
        updated_at: now,
      })
      .where(eq(userProfiles.user_id, session.user.id))
      .returning({
        ...getTableColumns(userProfiles),
        txid: txidSql,
      });

    return { ok: true as const, updated };
  });

  if (!txResult.ok) {
    return Response.json(
      { error: txResult.error },
      { status: txResult.status }
    );
  }

  return Response.json({
    profile: mapUserProfileRow(txResult.updated, {
      fullName: session.user.name || session.user.email,
      email: session.user.email,
    }),
    txid: txResult.updated?.txid ?? null,
  });
}

export async function DELETE() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureUserProfile(session.user);

  const txResult = await db.transaction(async (tx) => {
    const [profile] = await tx
      .select({
        pro_request_status: userProfiles.pro_request_status,
      })
      .from(userProfiles)
      .where(eq(userProfiles.user_id, session.user.id))
      .for("update");

    if (profile?.pro_request_status !== "pending") {
      return {
        ok: false as const,
        status: 400,
        error: "No pending Pro request to withdraw.",
      };
    }

    const now = new Date();
    const [updated] = await tx
      .update(userProfiles)
      .set({
        pro_request_status: "none",
        pro_request_note: null,
        pro_requested_at: null,
        updated_at: now,
      })
      .where(eq(userProfiles.user_id, session.user.id))
      .returning({
        ...getTableColumns(userProfiles),
        txid: txidSql,
      });

    return { ok: true as const, updated };
  });

  if (!txResult.ok) {
    return Response.json(
      { error: txResult.error },
      { status: txResult.status }
    );
  }

  return Response.json({
    profile: mapUserProfileRow(txResult.updated, {
      fullName: session.user.name || session.user.email,
      email: session.user.email,
    }),
    txid: txResult.updated?.txid ?? null,
  });
}
