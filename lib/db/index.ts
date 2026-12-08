import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { isAdminEmail } from "../auth/admin-emails";
import * as schema from "./schema";

const globalForDb = globalThis as typeof globalThis & {
  __craftcvPgPool?: Pool;
};

function createPool(): Pool {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) {
    throw new Error("DATABASE_URL is not configured");
  }

  const connectionString = rawUrl.replace(
    "sslmode=require",
    "sslmode=verify-full"
  );

  const pool = new Pool({
    connectionString,
    max: 10,
  });

  // Prevent idle disconnect (e.g. Neon scale-to-zero) from crashing the Node process
  pool.on("error", (error: Error) => {
    console.error("[pg pool] idle client error:", error.message);
  });

  return pool;
}

export const pool = globalForDb.__craftcvPgPool ?? createPool();
if (process.env.NODE_ENV !== "production") {
  globalForDb.__craftcvPgPool = pool;
}

export const db = drizzle(pool, { schema });

export async function ensureUserProfile(user: {
  id: string;
  email: string;
  name?: string | null;
  role?: string | null;
}) {
  const fallbackName =
    user.name?.trim() || user.email.split("@")[0] || "CraftCV User";
  const initialRole =
    isAdminEmail(user.email) || user.role === "admin" ? "admin" : "user";

  await db
    .insert(schema.userProfiles)
    .values({
      user_id: user.id,
      email: user.email,
      full_name: fallbackName,
      plan: "free",
      role: initialRole,
      subscription_status: "inactive",
    })
    .onConflictDoNothing({ target: schema.userProfiles.user_id });
}
