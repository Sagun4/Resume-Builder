import { connection } from "next/server";
import { requireAdminSession } from "@/lib/auth/admin";
import { loadAdminUsers } from "@/lib/db/admin-queries";

export async function GET() {
  await connection();

  const admin = await requireAdminSession();
  if (!admin.ok) {
    return Response.json({ error: admin.error }, { status: admin.status });
  }

  const users = await loadAdminUsers();

  const counts = {
    pending: users.filter(
      (u) => u.plan !== "pro" && u.proRequestStatus === "pending"
    ).length,
    pro: users.filter((u) => u.plan === "pro").length,
    free: users.filter((u) => u.plan === "free").length,
    rejected: users.filter(
      (u) => u.plan !== "pro" && u.proRequestStatus === "rejected"
    ).length,
    total: users.length,
  };

  return Response.json(
    { users, counts },
    { headers: { "Cache-Control": "no-store" } }
  );
}
