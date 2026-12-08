import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdminSession } from "@/lib/auth/admin";
import { ROUTES } from "@/lib/config/app";
import { AdminClient } from "@/components/admin/AdminClient";

async function AdminGate() {
  await connection();

  const admin = await requireAdminSession();
  if (!admin.ok) {
    if (admin.status === 401) {
      redirect(ROUTES.signIn);
    }
    redirect(ROUTES.dashboard);
  }

  return <AdminClient />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
          LOADING ADMIN CONSOLE...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
