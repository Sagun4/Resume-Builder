import { Suspense } from "react";
import { PageContentSkeleton } from "@/components/app/WorkspaceSkeleton";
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
    <Suspense fallback={<PageContentSkeleton />}>
      <ResumeEditorLoader params={params} />
    </Suspense>
  );
}
