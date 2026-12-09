"use client";

import { useState, type FormEvent } from "react";
import { APP_NAME, PRICING } from "@/lib/config/app";
import {
  useWorkspace,
  type EntitlementBlockReason,
} from "@/lib/store/workspace";
import { RESUME_FIELD_LIMITS } from "@/lib/validation/resume";
import { CheckMarkIcon, CloseIcon } from "@/components/landing/EditorialIcons";

interface UpgradeModalProps {
  open: boolean;
  reason: EntitlementBlockReason | null;
  onClose: () => void;
}

const REASON_COPY: Record<
  EntitlementBlockReason,
  { eyebrow: string; title: string; detail: string }
> = {
  resume_limit: {
    eyebrow: `FREE PLAN LIMIT (${PRICING.free.limits.maxResumes}/${PRICING.free.limits.maxResumes})`,
    title: "UNLOCK UNLIMITED RESUMES",
    detail: `The Free plan includes up to ${PRICING.free.limits.maxResumes} active resumes. Pro is completely free ($0) — request admin approval to create unlimited role-specific resumes and duplicates.`,
  },
  pro_template: {
    eyebrow: "PRO TEMPLATE ACCESS",
    title: "ALL TEMPLATES INCLUDED",
    detail:
      "Standard, Modern, and Compact single-column ATS templates are all available. Request free Pro access for unlimited resumes and unlimited AI generations.",
  },
  ai_quota: {
    eyebrow: `MONTHLY AI LIMIT (${PRICING.free.limits.aiUsesPerMonth}/${PRICING.free.limits.aiUsesPerMonth})`,
    title: "UNLIMITED AI WRITING",
    detail: `You've used all ${PRICING.free.limits.aiUsesPerMonth} Free AI generations this month. Request free Pro access for unlimited bullet rewrites, summaries, and job-description keyword scans.`,
  },
  print_quota: {
    eyebrow: "PDF PRINT EXPORTS",
    title: "UNLIMITED PDF PRINT OPENS",
    detail:
      "US Letter & A4 print-to-PDF exports are unlimited on both Free and Pro plans.",
  },
  read_only_resume: {
    eyebrow: "READ-ONLY RESUME PRESERVATION",
    title: "EDIT ALL YOUR RESUMES",
    detail: `Your ${PRICING.free.limits.maxResumes} most recently updated resumes stay editable and extra resumes are safely preserved on the Free plan. Request free Pro access (admin approval required) to resume editing every copy.`,
  },
};

function formatShortDateTime(iso: string | null): string {
  if (!iso) return "Just now";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function UpgradeModal({ open, reason, onClose }: UpgradeModalProps) {
  const { user, requestProAccess, cancelProRequest } = useWorkspace();
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!open || !reason) return null;

  const copy = REASON_COPY[reason];
  const isPro = user.plan === "pro";
  const isPending = !isPro && user.proRequestStatus === "pending";
  const isRejected = !isPro && user.proRequestStatus === "rejected";

  const handleRequestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);
    const res = await requestProAccess(note);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }
    setNote("");
  };

  const handleWithdraw = async () => {
    setErrorMessage(null);
    setSubmitting(true);
    const res = await cancelProRequest();
    setSubmitting(false);
    if (!res.ok) {
      setErrorMessage(res.error);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="flex max-h-[90dvh] w-full max-w-[500px] flex-col border border-[#0E0E0E] bg-[#FDFDFB] text-[#0E0E0E] shadow-2xl">
        {/* Top dark header */}
        <div className="flex shrink-0 items-start justify-between gap-3 bg-[#0E0E0E] px-4 py-4 text-[#F5F5F2] sm:px-6 sm:py-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#BDBDB5] uppercase">
              {copy.eyebrow}
            </p>
            <h2
              id="upgrade-modal-title"
              className="mt-1.5 text-[18px] font-bold tracking-[0.1em] uppercase sm:text-[20px]"
            >
              {copy.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Pro access modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 text-[#F5F5F2] transition-colors hover:bg-white hover:text-[#0E0E0E] sm:h-8 sm:w-8"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <p className="text-[13.5px] leading-[1.65] text-[#454540]">
            {copy.detail}
          </p>

          <div className="mt-5 border border-[#0E0E0E]/15 bg-[#EFEFEB] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#0E0E0E]/12 pb-3">
              <span className="text-[13px] font-bold tracking-[0.14em] uppercase">
                {APP_NAME} PRO
              </span>
              <span className="font-mono text-[22px] font-bold">
                ${PRICING.pro.priceMonthly}
                <span className="text-[11px] font-normal text-[#666660]">
                  {" "}
                  / FREE &middot; ADMIN APPROVAL
                </span>
              </span>
            </div>
            <ul className="mt-3 space-y-2">
              {PRICING.pro.features.slice(0, 5).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[12.5px] text-[#262624]"
                >
                  <CheckMarkIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E0E0E]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 border border-[#991b1b] bg-[#991b1b]/10 px-3.5 py-2.5 font-mono text-[10.5px] text-[#991b1b]"
            >
              {errorMessage}
            </p>
          )}

          {isPro ? (
            <div className="mt-5 space-y-4">
              <div className="border-l-2 border-[#0f766e] bg-[#0f766e]/10 px-3.5 py-2.5 font-mono text-[10.5px] tracking-[0.08em] text-[#0f766e] uppercase">
                YOUR WORKSPACE ALREADY HAS FREE PRO ACCESS APPROVED.
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-[#0E0E0E] px-5 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27]"
                >
                  CLOSE
                </button>
              </div>
            </div>
          ) : isPending ? (
            <div className="mt-5 space-y-4">
              <div className="border border-[#0E0E0E] bg-[#0E0E0E] px-4 py-3 text-[#F5F5F2]">
                <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-amber-300 uppercase">
                  PRO ACCESS REQUEST PENDING ADMIN APPROVAL
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#C8C8C0]">
                  SUBMITTED: {formatShortDateTime(user.proRequestedAt)}
                </p>
                {user.proRequestNote && (
                  <p className="mt-2 border-l-2 border-white/40 pl-2.5 text-[12px] text-[#EFEFEB]">
                    {user.proRequestNote}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleWithdraw()}
                  className="w-full border border-[#991b1b] bg-white px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#991b1b] uppercase transition-colors hover:bg-[#991b1b] hover:text-white disabled:opacity-55 sm:w-auto"
                >
                  {submitting ? "WITHDRAWING..." : "WITHDRAW REQUEST"}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full bg-[#0E0E0E] px-5 py-2.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:w-auto"
                >
                  CLOSE
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRequestSubmit} className="mt-5 space-y-4">
              {isRejected && (
                <div className="border-l-2 border-[#991b1b] bg-[#991b1b]/10 px-3.5 py-2.5 text-[12px] text-[#991b1b]">
                  <p className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase">
                    PREVIOUS REQUEST WAS NOT APPROVED
                  </p>
                  {user.proReviewNote && (
                    <p className="mt-1">Admin note: {user.proReviewNote}</p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="pro-request-note"
                  className="block font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase"
                >
                  NOTE FOR ADMIN (OPTIONAL)
                </label>
                <textarea
                  id="pro-request-note"
                  rows={2}
                  maxLength={RESUME_FIELD_LIMITS.proRequestNote}
                  disabled={submitting}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add an optional note for the admin..."
                  className="mt-1.5 w-full border border-[#0E0E0E]/20 bg-white px-3.5 py-2 text-[16px] text-[#0E0E0E] outline-none placeholder:text-[#767670] focus:border-[#0E0E0E] sm:text-[13px]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="w-full border border-[#0E0E0E]/25 px-4 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase hover:border-[#0E0E0E] sm:w-auto"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#0E0E0E] px-5 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-55 sm:w-auto"
                >
                  {submitting ? "SUBMITTING..." : "REQUEST FREE PRO"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
