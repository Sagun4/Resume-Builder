"use client";

import { useState } from "react";
import { CloseIcon } from "@/components/landing/EditorialIcons";

interface DuplicateResumeModalProps {
  resumeTitle: string | null;
  onClose: () => void;
  onConfirm: (keepTargetJob: boolean) => void;
}

export function DuplicateResumeModal({
  resumeTitle,
  onClose,
  onConfirm,
}: DuplicateResumeModalProps) {
  const [keepTargetJob, setKeepTargetJob] = useState(false);

  if (!resumeTitle) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90dvh] w-full max-w-[440px] flex-col border border-[#0E0E0E] bg-[#FDFDFB] text-[#0E0E0E] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#0E0E0E]/12 bg-[#0E0E0E] px-4 py-3.5 text-[#F5F5F2] sm:px-5 sm:py-4">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#BDBDB5] uppercase">
              TAILOR FOR NEW ROLE
            </p>
            <h2 className="mt-0.5 text-[16px] font-bold tracking-[0.12em] uppercase">
              DUPLICATE RESUME
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close duplicate dialog"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-white/20 text-[#F5F5F2] hover:bg-white hover:text-[#0E0E0E] sm:h-7 sm:w-7"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <p className="text-[13px] leading-relaxed text-[#454540]">
            Cloning <strong className="text-[#0E0E0E]">{resumeTitle}</strong>. Choose
            whether to clear the attached target job description for a fresh application.
          </p>

          <label className="flex cursor-pointer items-start gap-3 border border-[#0E0E0E]/20 bg-[#EFEFEB] p-3.5">
            <input
              type="checkbox"
              checked={keepTargetJob}
              onChange={(e) => setKeepTargetJob(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#0E0E0E]"
            />
            <span className="text-[12.5px] leading-snug text-[#262624]">
              <strong className="block font-semibold text-[#0E0E0E]">
                Keep existing Target Job &amp; keywords
              </strong>
              Leave unchecked to start with an empty JD Matcher for a different job posting.
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full border border-[#0E0E0E]/25 px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:border-[#0E0E0E] sm:w-auto sm:py-2"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={() => onConfirm(keepTargetJob)}
              className="w-full bg-[#0E0E0E] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27] sm:w-auto sm:py-2"
            >
              DUPLICATE &amp; EDIT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
