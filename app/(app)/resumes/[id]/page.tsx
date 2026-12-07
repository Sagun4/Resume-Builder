import { Suspense } from "react";
import { ResumeEditorWorkspace } from "@/components/editor/ResumeEditorWorkspace";

async function ResumeEditorLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResumeEditorWorkspace resumeId={id} />;
}

export default function ResumeEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
          LOADING RESUME WORKSPACE...
        </div>
      }
    >
      <ResumeEditorLoader params={params} />
    </Suspense>
  );
}
