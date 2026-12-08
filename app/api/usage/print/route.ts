import { and, count, eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { PRICING } from "@/lib/config/app";
import { db, ensureUserProfile } from "@/lib/db";
import { getCurrentUtcMonth } from "@/lib/db/mappers";
import { usageEvents, userProfiles } from "@/lib/db/schema";
import { printUsageSchema } from "@/lib/validation/resume";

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
      { error: "Invalid print usage payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await ensureUserProfile(session.user);

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  const plan = profile?.plan ?? "free";
  if (plan === "free" && parsed.data.templateId !== "standard") {
    return Response.json(
      { error: "Pro template export blocked on Free plan", reason: "pro_template" },
      { status: 403 }
    );
  }

  const monthUtc = getCurrentUtcMonth();
  const [usageRow] = await db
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
    used >= PRICING.free.limits.printDialogOpensPerMonth
  ) {
    return Response.json(
      { error: "Monthly PDF print limit reached", reason: "print_quota" },
      { status: 403 }
    );
  }

  const [inserted] = await db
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

  return Response.json({
    ok: true,
    txid: inserted?.txid ?? null,
    used: used + 1,
    monthUtc,
  });
}
