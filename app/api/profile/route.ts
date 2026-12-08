import { eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db, ensureUserProfile } from "@/lib/db";
import { mapUserProfileRow } from "@/lib/db/mappers";
import { userProfiles } from "@/lib/db/schema";
import { updateProfileSchema } from "@/lib/validation/resume";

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

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid profile payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await ensureUserProfile(session.user);

  const updates: Partial<typeof userProfiles.$inferInsert> = {
    updated_at: new Date(),
  };

  if (parsed.data.fullName !== undefined) {
    updates.full_name = parsed.data.fullName;
  }

  if (parsed.data.plan !== undefined) {
    updates.plan = parsed.data.plan;
    updates.subscription_status =
      parsed.data.plan === "pro" ? "active" : "canceled";
    updates.current_period_end =
      parsed.data.plan === "pro"
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        : null;
  }

  const [updated] = await db
    .update(userProfiles)
    .set(updates)
    .where(eq(userProfiles.user_id, session.user.id))
    .returning({
      user_id: userProfiles.user_id,
      email: userProfiles.email,
      full_name: userProfiles.full_name,
      plan: userProfiles.plan,
      subscription_status: userProfiles.subscription_status,
      current_period_end: userProfiles.current_period_end,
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
