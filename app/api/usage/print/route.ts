import { and, count, eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { PRICING } from "@/lib/config/app";
import { db, ensureUserProfile } from "@/lib/db";
import { getCurrentUtcMonth } from "@/lib/db/mappers";
import { usageEvents, userProfiles } from "@/lib/db/schema";
import { formatZodError, printUsageSchema } from "@/lib/validation/resume";

const txidSql = sql<string>`pg_current_xact_id()::text`;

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

  const parsed = printUsageSchema.safeParse(body);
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

  const monthUtc = getCurrentUtcMonth();

  const txResult = await db.transaction(async (tx) => {
    // Lock this user's profile row to serialize concurrent print quota checks
    const [profile] = await tx
      .select({ plan: userProfiles.plan })
      .from(userProfiles)
      .where(eq(userProfiles.user_id, session.user.id))
      .for("update");

    const plan = profile?.plan ?? "free";
    if (
      plan === "free" &&
      !(PRICING.free.limits.templates as readonly string[]).includes(
        parsed.data.templateId
      )
    ) {
      return {
        ok: false as const,
        status: 403,
        error: "Pro template export blocked on Free plan",
        reason: "pro_template" as const,
      };
    }

    const [usageRow] = await tx
      .select({ used: count() })
      .from(usageEvents)
      .where(
        and(
          eq(usageEvents.user_id, session.user.id),
          eq(usageEvents.month_utc, monthUtc),
          eq(usageEvents.event_type, "pdf_print")
        )
      );

    const used = Number(usageRow?.used ?? 0);
    if (
      plan === "free" &&
      Number.isFinite(PRICING.free.limits.printDialogOpensPerMonth) &&
      used >= PRICING.free.limits.printDialogOpensPerMonth
    ) {
      return {
        ok: false as const,
        status: 403,
        error: "Monthly PDF print limit reached",
        reason: "print_quota" as const,
      };
    }

    const [inserted] = await tx
      .insert(usageEvents)
      .values({
        user_id: session.user.id,
        event_type: "pdf_print",
        month_utc: monthUtc,
        metadata: {
          templateId: parsed.data.templateId,
          resumeId: parsed.data.resumeId ?? null,
        },
      })
      .returning({ id: usageEvents.id, txid: txidSql });

    return {
      ok: true as const,
      txid: inserted?.txid ?? null,
      used: used + 1,
    };
  });

  if (!txResult.ok) {
    return Response.json(
      { error: txResult.error, reason: txResult.reason },
      { status: txResult.status }
    );
  }

  return Response.json({
    ok: true,
    txid: txResult.txid,
    used: txResult.used,
    monthUtc,
  });
}
