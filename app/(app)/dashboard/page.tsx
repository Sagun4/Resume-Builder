import { Suspense } from "react";
import { PageContentSkeleton } from "@/components/app/WorkspaceSkeleton";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageContentSkeleton />}>
      <DashboardClient />
    </Suspense>
  );
}
