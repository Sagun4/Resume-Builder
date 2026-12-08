import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userProfiles } from "@/lib/db/schema";
import { getConfiguredAdminEmails, isAdminEmail } from "./admin-emails";
import { auth } from "./server";

export { getConfiguredAdminEmails, isAdminEmail };

export function resolveIsAdmin(params: {
  sessionUser: { email: string; role?: string | null };
  profileRole?: string | null;
}): boolean {
  if (params.profileRole === "admin") return true;
  if (params.sessionUser.role === "admin") return true;
  return isAdminEmail(params.sessionUser.email);
}

export type AdminSessionResult =
  | { ok: false; status: 401; error: "Unauthorized" }
  | { ok: false; status: 403; error: "Admin access required" }
  | {
      ok: true;
      session: NonNullable<
        Awaited<ReturnType<typeof auth.getSession>>["data"]
      >;
    };

export async function requireAdminSession(): Promise<AdminSessionResult> {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  // Fast path: env or Neon Auth admin does not need a Postgres lookup
  if (resolveIsAdmin({ sessionUser: session.user })) {
    return { ok: true, session };
  }

  const [profile] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  if (profile?.role !== "admin") {
    return { ok: false, status: 403, error: "Admin access required" };
  }

  return { ok: true, session };
}
