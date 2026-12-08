import "server-only";
import { createRealtime } from "@neon/realtime/server";
import { drizzleAdapter } from "@neon/realtime-drizzle";

function getDatabaseName(databaseUrl: string | undefined): string {
  if (!databaseUrl) return "neondb";
  try {
    const parsed = new URL(databaseUrl);
    const name = parsed.pathname.replace(/^\//, "");
    return name || "neondb";
  } catch {
    return "neondb";
  }
}

export const realtime = createRealtime({
  secret: process.env.NEON_REALTIME_SECRET!,
  db: getDatabaseName(process.env.DATABASE_URL),
  adapter: drizzleAdapter(),
  debugMode: process.env.NODE_ENV === "development",
});
