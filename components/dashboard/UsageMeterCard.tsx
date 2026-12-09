"use client";

import { PRICING } from "@/lib/config/app";
import { useWorkspace } from "@/lib/store/workspace";
import { ArrowRightIcon } from "@/components/landing/EditorialIcons";

interface UsageMeterCardProps {
  onOpenUpgrade: () => void;
}

export function UsageMeterCard({ onOpenUpgrade }: UsageMeterCardProps) {
  const { user, resumes, usage } = useWorkspace();
  const isPro = user.plan === "pro";
  const isPending = !isPro && user.proRequestStatus === "pending";

  const resumeRatio = isPro
    ? 100
    : Math.min(100, (resumes.length / PRICING.free.limits.maxResumes) * 100);
  const aiRatio = isPro
    ? 100
    : Math.min(100, (usage.aiUsesThisMonth / PRICING.free.limits.aiUsesPerMonth) * 100);
  const isUnlimitedPrints =
    isPro || !Number.isFinite(PRICING.free.limits.printDialogOpensPerMonth);
  const printRatio = isUnlimitedPrints
    ? 100
    : Math.min(
        100,
        (usage.printDialogOpensThisMonth /
          PRICING.free.limits.printDialogOpensPerMonth) *
          100
      );

  return (
    <div className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E0E0E]/10 pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#666660] uppercase">
            MONTHLY QUOTA (UTC)
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h2 className="text-[15px] font-bold tracking-[0.12em] text-[#0E0E0E] uppercase sm:text-[16px]">
              {isPro ? "PRO UNLIMITED" : "FREE PLAN USAGE"}
            </h2>
            <span
              className={`px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.14em] uppercase ${
                isPro
                  ? "bg-[#0E0E0E] text-[#F5F5F2]"
                  : isPending
                    ? "bg-[#0E0E0E] text-amber-300"
                    : "border border-[#0E0E0E]/25 bg-[#EFEFEB] text-[#0E0E0E]"
              }`}
            >
              {isPro ? "FREE • APPROVED" : isPending ? "PRO PENDING" : "$0 / MO"}
            </span>
          </div>
        </div>

        {!isPro && (
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#0E0E0E] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:w-fit sm:py-2"
          >
            <span>
              {isPending ? "VIEW PENDING REQUEST" : "REQUEST FREE PRO"}
            </span>
            <ArrowRightIcon className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {/* Resumes */}
        <div>
          <div className="flex items-baseline justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
            <span className="text-[#52524E]">RESUMES</span>
            <span className="font-bold text-[#0E0E0E] tabular-nums">
              {isPro
                ? `${resumes.length} / ∞`
                : `${resumes.length} / ${PRICING.free.limits.maxResumes}`}
            </span>
          </div>
          <div className="mt-2 h-[4px] w-full bg-[#0E0E0E]/10">
            <div
              className="h-full bg-[#0E0E0E] transition-all duration-300"
              style={{ width: `${resumeRatio}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-[#666660]">
            {isPro
              ? "Unlimited job-specific duplicates"
              : `Up to ${PRICING.free.limits.maxResumes} resumes • Request Pro for unlimited`}
          </p>
        </div>

        {/* AI Uses */}
        <div>
          <div className="flex items-baseline justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
            <span className="text-[#52524E]">AI ASSISTANT</span>
            <span className="font-bold text-[#0E0E0E] tabular-nums">
              {isPro
                ? `${usage.aiUsesThisMonth} / ∞`
                : `${usage.aiUsesThisMonth} / ${PRICING.free.limits.aiUsesPerMonth}`}
            </span>
          </div>
          <div className="mt-2 h-[4px] w-full bg-[#0E0E0E]/10">
            <div
              className="h-full bg-[#0E0E0E] transition-all duration-300"
              style={{ width: `${aiRatio}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-[#666660]">
            Bullet rewrites, summaries &amp; JD scans
          </p>
        </div>

        {/* PDF Print-Dialog Opens */}
        <div>
          <div className="flex items-baseline justify-between font-mono text-[10px] tracking-[0.12em] uppercase">
            <span className="text-[#52524E]">PDF PRINT OPENS</span>
            <span className="font-bold text-[#0E0E0E] tabular-nums">
              {isUnlimitedPrints
                ? `${usage.printDialogOpensThisMonth} / ∞`
                : `${usage.printDialogOpensThisMonth} / ${PRICING.free.limits.printDialogOpensPerMonth}`}
            </span>
          </div>
          <div className="mt-2 h-[4px] w-full bg-[#0E0E0E]/10">
            <div
              className="h-full bg-[#0E0E0E] transition-all duration-300"
              style={{ width: `${printRatio}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-[#666660]">
            {isUnlimitedPrints
              ? "Unlimited US Letter & A4 print-to-PDF opens"
              : "Counts each US Letter & A4 print-dialog open"}
          </p>
        </div>
      </div>
    </div>
  );
}
