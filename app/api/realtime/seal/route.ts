import { z } from "zod";
import { auth } from "@/lib/auth/server";
import { getCurrentUtcMonth } from "@/lib/db/mappers";
import {
  userMonthlyUsageQuery,
  userProfileQuery,
  userResumesQuery,
} from "@/lib/realtime/queries";
import { realtime } from "@/lib/realtime/server";

const sealRequestSchema = z.object({
  kind: z.enum(["profile", "resumes", "usage"]),
  userId: z.string().min(1),
  monthUtc: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
});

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

  const parsed = sealRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid seal request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Enforce session user match per Neon Realtime SSR session-change guidance
  if (parsed.data.userId !== session.user.id) {
    return Response.json({ error: "Session user mismatch" }, { status: 401 });
  }

  const userId = session.user.id;
  if (parsed.data.kind === "profile") {
    const sealed = await realtime.seal({ query: userProfileQuery(userId) });
    return Response.json(sealed, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (parsed.data.kind === "resumes") {
    const sealed = await realtime.seal({ query: userResumesQuery(userId) });
    return Response.json(sealed, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const monthUtc = parsed.data.monthUtc ?? getCurrentUtcMonth();
  const sealed = await realtime.seal({
    query: userMonthlyUsageQuery(userId, monthUtc),
  });
  return Response.json(sealed, {
    headers: { "Cache-Control": "no-store" },
  });
}
