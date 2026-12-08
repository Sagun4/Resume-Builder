import "server-only";
import { eq } from "drizzle-orm";
import { db, ensureUserProfile } from "@/lib/db";
import { userProfiles, type UserProfileRow } from "@/lib/db/schema";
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
      profile: UserProfileRow;
    };

export async function requireAdminSession(): Promise<AdminSessionResult> {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  await ensureUserProfile(session.user);

  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  if (
    !profile ||
    !resolveIsAdmin({
      sessionUser: session.user,
      profileRole: profile.role,
    })
  ) {
    return { ok: false, status: 403, error: "Admin access required" };
  }

  return { ok: true, session, profile };
}
