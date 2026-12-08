import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { userProfiles } from "@/lib/db/schema";

export async function DELETE() {
  const { data: session } = await auth.getSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Cascades to resumes and usage_events via FK ON DELETE CASCADE
  await db
    .delete(userProfiles)
    .where(eq(userProfiles.user_id, session.user.id));

  return Response.json({ ok: true });
}
