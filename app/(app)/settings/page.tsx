import { Suspense } from "react";
import { PageContentSkeleton } from "@/components/app/WorkspaceSkeleton";
import { SettingsClient } from "@/components/settings/SettingsClient";

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageContentSkeleton compact />}>
      <SettingsClient />
    </Suspense>
  );
}
