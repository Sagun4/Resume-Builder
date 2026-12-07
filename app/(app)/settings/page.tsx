import { Suspense } from "react";
import { SettingsClient } from "@/components/settings/SettingsClient";

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1040px] px-6 py-12 font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
          LOADING SETTINGS...
        </div>
      }
    >
      <SettingsClient />
    </Suspense>
  );
}
