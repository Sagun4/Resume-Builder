"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { calculateAtsScore } from "@/lib/ats/scorer";
import { PRICING, ROUTES } from "@/lib/config/app";
import {
  useWorkspace,
  type EntitlementBlockReason,
} from "@/lib/store/workspace";
import type { ResumeRecord } from "@/lib/types/resume";
import {
  AlertTriangleIcon,
  CopyIcon,
  EditPencilIcon,
  LockIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/app/AppIcons";
import { UpgradeModal } from "@/components/app/UpgradeModal";
import { ScaledPreviewContainer } from "@/components/editor/preview/ScaledPreviewContainer";
import { CreateResumeModal } from "./CreateResumeModal";
import { DuplicateResumeModal } from "./DuplicateResumeModal";
import { UsageMeterCard } from "./UsageMeterCard";

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Today";
  }
}

export function DashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    resumes,
    canCreateResume,
    isResumeReadOnly,
    duplicateResume,
    deleteResume,
  } = useWorkspace();

  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [duplicateTarget, setDuplicateTarget] = useState<ResumeRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResumeRecord | null>(null);
  const [upgradeReason, setUpgradeReason] = useState<EntitlementBlockReason | null>(
    () =>
      searchParams.get("requestPro") === "1" && user.plan === "free"
        ? "resume_limit"
        : null
  );
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("requestPro") !== "1") return;
    router.replace(ROUTES.dashboard);
  }, [searchParams, router]);

  const filteredResumes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...resumes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    if (!q) return sorted;
    return sorted.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.content.contact.jobTitle.toLowerCase().includes(q) ||
        r.targetJob.jobTitle.toLowerCase().includes(q) ||
        r.targetJob.company.toLowerCase().includes(q)
    );
  }, [resumes, query]);

  const hasReadOnlyResumes =
    user.plan === "free" && resumes.length > PRICING.free.limits.maxResumes;

  const handleNewResumeClick = () => {
    if (!canCreateResume) {
      setUpgradeReason("resume_limit");
      return;
    }
    setCreateOpen(true);
  };

  const handleDuplicateClick = (resume: ResumeRecord) => {
    if (!canCreateResume) {
      setUpgradeReason("resume_limit");
      return;
    }
    setDuplicateTarget(resume);
  };

  const handleDuplicateConfirm = async (keepTargetJob: boolean) => {
    if (!duplicateTarget) return;
    setStorageError(null);
    const targetId = duplicateTarget.id;
    setDuplicateTarget(null);
    const res = await duplicateResume(targetId, { keepTargetJob });
    if (!res.ok) {
      if (res.reason === "storage_error") {
        setStorageError(res.error);
        return;
      }
      setUpgradeReason(res.reason);
      return;
    }
    router.push(`/resumes/${res.resume.id}`);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setStorageError(null);
    const targetId = deleteTarget.id;
    setDeleteTarget(null);
    const res = await deleteResume(targetId);
    if (!res.ok) {
      setStorageError(res.error);
    }
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
      {/* Top Editorial Workspace Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E0E0E]/12 pb-5 sm:flex-row sm:items-end sm:gap-6 sm:pb-6">
        <div className="min-w-0">
          <p className="truncate font-mono text-[10px] tracking-[0.22em] text-[#666660] uppercase">
            WORKSPACE &bull; {user.fullName.toUpperCase()}
          </p>
          <h1 className="mt-1.5 text-[26px] font-extrabold leading-none tracking-[-0.02em] text-[#0E0E0E] uppercase sm:text-[36px]">
            YOUR RESUMES
          </h1>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resumes or target roles..."
            aria-label="Search resumes"
            className="w-full border border-[#0E0E0E]/20 bg-[#FDFDFB] px-3.5 py-2.5 text-[16px] text-[#0E0E0E] outline-none placeholder:text-[#767670] focus:border-[#0E0E0E] sm:w-[240px] sm:text-[12.5px]"
          />
          <button
            type="button"
            onClick={handleNewResumeClick}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#0E0E0E] px-5 py-3 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:w-auto sm:py-2.5"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            <span>NEW RESUME</span>
          </button>
        </div>
      </div>

      {/* Storage persistence error banner */}
      {storageError && (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#991b1b] bg-[#991b1b] px-5 py-3.5 text-white"
        >
          <p className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.1em] uppercase">
            <AlertTriangleIcon className="h-4 w-4 shrink-0" />
            <span>{storageError}</span>
          </p>
          <button
            type="button"
            onClick={() => setStorageError(null)}
            className="bg-white px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#991b1b] uppercase"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Downgrade Read-Only Preservation Banner (plan.md Section 5.4) */}
      {hasReadOnlyResumes && (
        <div className="mt-6 flex flex-col justify-between gap-4 border border-[#0E0E0E] bg-[#0E0E0E] px-5 py-4 text-[#F5F5F2] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#EAEAE6]" />
            <div>
              <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase">
                FREE PLAN ACTIVE &mdash; EXTRA RESUMES PRESERVED READ-ONLY
              </p>
              <p className="mt-1 text-[12.5px] text-[#C8C8C0]">
                Your {PRICING.free.limits.maxResumes} most recently updated resumes remain
                editable. Extra resumes are safely preserved and never deleted. Request
                free Pro access or remove extras to unlock full editing.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUpgradeReason("read_only_resume")}
            className="shrink-0 bg-[#F5F5F2] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase hover:bg-white"
          >
            {user.proRequestStatus === "pending"
              ? "PRO REQUEST PENDING"
              : "REQUEST FREE PRO"}
          </button>
        </div>
      )}

      {/* Monthly Quota Usage Card */}
      <div className="mt-6">
        <UsageMeterCard onOpenUpgrade={() => setUpgradeReason("resume_limit")} />
      </div>

      {/* Resume Cards Grid */}
      {filteredResumes.length === 0 ? (
        <div className="mt-8 border border-dashed border-[#0E0E0E]/30 bg-[#FDFDFB] px-6 py-16 text-center">
          <p className="font-mono text-[10.5px] tracking-[0.2em] text-[#666660] uppercase">
            {resumes.length === 0 ? "NO RESUMES YET" : "NO MATCHING RESUMES"}
          </p>
          <h2 className="mt-2 text-[22px] font-bold tracking-[0.06em] text-[#0E0E0E] uppercase">
            {resumes.length === 0
              ? "START YOUR FIRST ATS RESUME"
              : "TRY A DIFFERENT SEARCH TERM"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[13.5px] text-[#52524E]">
            {resumes.length === 0
              ? "Launch from a pre-filled quantified Starter Sample or a clean blank single-column canvas."
              : "Clear your search filter to see all saved resumes in your workspace."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {resumes.length === 0 ? (
              <button
                type="button"
                onClick={handleNewResumeClick}
                className="inline-flex items-center gap-2 bg-[#0E0E0E] px-6 py-3 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27]"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span>CREATE RESUME</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="border border-[#0E0E0E] px-5 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.16em] uppercase hover:bg-[#0E0E0E] hover:text-white"
              >
                CLEAR SEARCH
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">
          {filteredResumes.map((resume) => {
            const ats = calculateAtsScore(
              resume.content,
              resume.sectionConfig,
              resume.themeConfig,
              resume.targetJob
            );
            const readOnly = isResumeReadOnly(resume.id);

            return (
              <article
                key={resume.id}
                className="group flex flex-col border border-[#0E0E0E]/16 bg-[#FDFDFB] transition-colors hover:border-[#0E0E0E]/45"
              >
                {/* Live Scaled Preview Thumbnail */}
                <Link
                  href={`/resumes/${resume.id}`}
                  className="relative block h-[285px] overflow-hidden border-b border-[#0E0E0E]/10 bg-[#EAEAE6] px-4 pt-5 transition-colors group-hover:bg-[#E3E3DE] sm:h-[310px] sm:px-6"
                >
                  {/* Top floating pills */}
                  <div className="absolute left-3 top-3 z-10 flex max-w-[60%] flex-wrap items-center gap-1.5 sm:left-3.5 sm:top-3.5">
                    <span className="border border-[#0E0E0E]/15 bg-[#FDFDFB]/95 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase">
                      {resume.templateId}
                    </span>
                    {readOnly && (
                      <span className="inline-flex items-center gap-1 bg-[#0E0E0E] px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#F5F5F2] uppercase">
                        <LockIcon className="h-2.5 w-2.5" /> READ-ONLY
                      </span>
                    )}
                  </div>

                  {/* Top-right Live ATS Score Pill */}
                  <div className="absolute right-3 top-3 z-10 flex items-baseline gap-0.5 bg-[#0E0E0E] px-2.5 py-1 font-mono text-[#F5F5F2] shadow-sm sm:right-3.5 sm:top-3.5">
                    <span className="text-[12px] font-bold tabular-nums">
                      {ats.totalScore}
                    </span>
                    <span className="text-[8.5px] text-[#BDBDB5]">/100 ATS</span>
                  </div>

                  {/* Live HTML Miniature Preview */}
                  <div className="pointer-events-none mx-auto mt-4 max-w-[235px] transition-transform duration-300 group-hover:-translate-y-1">
                    <ScaledPreviewContainer
                      templateId={resume.templateId}
                      themeConfig={resume.themeConfig}
                      sectionConfig={resume.sectionConfig}
                      content={resume.content}
                      maxScale={0.45}
                      interactiveLinks={false}
                    />
                  </div>
                </Link>

                {/* Card Details & Actions */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/resumes/${resume.id}`}
                        className="text-[15px] font-bold leading-snug text-[#0E0E0E] hover:underline"
                      >
                        {resume.title}
                      </Link>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#52524E]">
                      <span>UPDATED {formatShortDate(resume.updatedAt).toUpperCase()}</span>
                      <span>&bull;</span>
                      <span>{resume.themeConfig.pageSize}</span>
                      {ats.keywordMatch.hasTargetJob && (
                        <>
                          <span>&bull;</span>
                          <span className="font-semibold text-[#0E0E0E]">
                            JD {ats.keywordMatch.matchPercent}%
                          </span>
                        </>
                      )}
                    </div>

                    {resume.targetJob.jobTitle && (
                      <p className="mt-2 truncate border-l-2 border-[#0E0E0E] pl-2.5 text-[12px] text-[#454540]">
                        Target: <strong>{resume.targetJob.jobTitle}</strong>
                        {resume.targetJob.company ? ` @ ${resume.targetJob.company}` : ""}
                      </p>
                    )}
                  </div>

                  {/* Card Action Bar */}
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#0E0E0E]/10 pt-4">
                    <Link
                      href={`/resumes/${resume.id}`}
                      className="inline-flex items-center gap-1.5 bg-[#0E0E0E] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:py-2"
                    >
                      <EditPencilIcon className="h-3 w-3" />
                      <span>{readOnly ? "VIEW" : "OPEN EDITOR"}</span>
                    </Link>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDuplicateClick(resume)}
                        title="Duplicate resume for a new role"
                        className="inline-flex h-9 w-9 items-center justify-center border border-[#0E0E0E]/20 text-[#0E0E0E] transition-colors hover:border-[#0E0E0E] hover:bg-[#EFEFEB] sm:h-8 sm:w-8"
                      >
                        <CopyIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(resume)}
                        title="Delete resume"
                        className="inline-flex h-9 w-9 items-center justify-center border border-[#0E0E0E]/20 text-[#0E0E0E] transition-colors hover:border-[#991b1b] hover:bg-[#991b1b] hover:text-white sm:h-8 sm:w-8"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <CreateResumeModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(id) => router.push(`/resumes/${id}`)}
        onProRequired={(reason) => setUpgradeReason(reason)}
      />

      <DuplicateResumeModal
        resumeTitle={duplicateTarget?.title ?? null}
        onClose={() => setDuplicateTarget(null)}
        onConfirm={handleDuplicateConfirm}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90dvh] w-full max-w-[420px] overflow-y-auto border border-[#0E0E0E] bg-[#FDFDFB] p-5 text-[#0E0E0E] shadow-2xl sm:p-6">
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#991b1b] uppercase">
              CONFIRM DELETION
            </p>
            <h2 className="mt-1 text-[18px] font-bold tracking-[0.08em] uppercase">
              DELETE THIS RESUME?
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#52524E]">
              Permanently remove <strong className="text-[#0E0E0E]">{deleteTarget.title}</strong>{" "}
              from your workspace. This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-full border border-[#0E0E0E]/25 px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:border-[#0E0E0E] sm:w-auto sm:py-2"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="w-full bg-[#991b1b] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#7f1d1d] sm:w-auto sm:py-2"
              >
                DELETE RESUME
              </button>
            </div>
          </div>
        </div>
      )}

      <UpgradeModal
        open={upgradeReason !== null}
        reason={upgradeReason}
        onClose={() => setUpgradeReason(null)}
      />
    </main>
  );
}
