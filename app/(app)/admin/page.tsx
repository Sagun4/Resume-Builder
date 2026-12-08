import { Suspense } from "react";
import { AdminClient } from "@/components/admin/AdminClient";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
          LOADING ADMIN CONSOLE...
        </div>
      }
    >
      <AdminClient />
    </Suspense>
  );
}
