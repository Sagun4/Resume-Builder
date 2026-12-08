"use client";

import { useState } from "react";
import { PRICING } from "@/lib/config/app";
import {
  useWorkspace,
  type EntitlementBlockReason,
} from "@/lib/store/workspace";
import {
  ArrowRightIcon,
  CheckMarkIcon,
  CloseIcon,
} from "@/components/landing/EditorialIcons";

interface UpgradeModalProps {
  open: boolean;
  reason: EntitlementBlockReason | null;
  onClose: () => void;
  onUpgraded?: () => void;
}

const REASON_COPY: Record<
  EntitlementBlockReason,
  { eyebrow: string; title: string; detail: string }
> = {
  resume_limit: {
    eyebrow: "FREE PLAN LIMIT REACHED",
    title: "UNLOCK UNLIMITED RESUMES",
    detail:
      "The Free plan includes 1 active resume. Upgrade to Pro to create unlimited role-specific resumes and duplicate copies for every job application.",
  },
  pro_template: {
    eyebrow: "PRO TEMPLATE LOCKED",
    title: "UNLOCK MODERN & COMPACT",
    detail:
      "Standard is included on Free. Upgrade to Pro to unlock and export both the Modern and Compact single-column ATS templates.",
  },
  ai_quota: {
    eyebrow: "MONTHLY AI LIMIT (10/10)",
    title: "UNLIMITED AI WRITING",
    detail:
      "You've used all 10 Free AI generations this month. Upgrade to Pro for unlimited bullet rewrites, summaries, and job-description keyword scans.",
  },
  print_quota: {
    eyebrow: "MONTHLY PRINT LIMIT (2/2)",
    title: "UNLIMITED PDF PRINT OPENS",
    detail:
      "You've used both Free PDF print-dialog opens this month. Upgrade to Pro for unlimited US Letter & A4 print-to-PDF sessions.",
  },
  read_only_resume: {
    eyebrow: "READ-ONLY RESUME PRESERVATION",
    title: "EDIT ALL YOUR RESUMES",
    detail:
      "Your extra resumes are safely preserved after downgrading to Free. Upgrade back to Pro anytime to resume editing every copy.",
  },
};

export function UpgradeModal({
  open,
  reason,
  onClose,
  onUpgraded,
}: UpgradeModalProps) {
  const { setPlan } = useWorkspace();
  const [upgrading, setUpgrading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!open || !reason) return null;

  const copy = REASON_COPY[reason];

  const handleUpgrade = async () => {
    setErrorMessage(null);
    setUpgrading(true);
    const result = await setPlan("pro");
    setUpgrading(false);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }
    onUpgraded?.();
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="w-full max-w-[500px] border border-[#0E0E0E] bg-[#FDFDFB] text-[#0E0E0E] shadow-2xl">
        {/* Top dark header */}
        <div className="flex items-start justify-between bg-[#0E0E0E] px-6 py-5 text-[#F5F5F2]">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#BDBDB5] uppercase">
              {copy.eyebrow}
            </p>
            <h2
              id="upgrade-modal-title"
              className="mt-1.5 text-[20px] font-bold tracking-[0.1em] uppercase"
            >
              {copy.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade modal"
            className="inline-flex h-8 w-8 items-center justify-center border border-white/20 text-[#F5F5F2] transition-colors hover:bg-white hover:text-[#0E0E0E]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-[13.5px] leading-[1.65] text-[#454540]">{copy.detail}</p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 border border-[#991b1b] bg-[#991b1b]/10 px-3.5 py-2 font-mono text-[10.5px] text-[#991b1b]"
            >
              {errorMessage}
            </p>
          )}

          <div className="mt-5 border border-[#0E0E0E]/15 bg-[#EFEFEB] p-4">
            <div className="flex items-baseline justify-between border-b border-[#0E0E0E]/12 pb-3">
              <span className="text-[13px] font-bold tracking-[0.14em] uppercase">
                CRAFTCV PRO
              </span>
              <span className="font-mono text-[22px] font-bold">
                ${PRICING.pro.priceMonthly}
                <span className="text-[11px] font-normal text-[#666660]"> / mo</span>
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

          <p className="mt-4 font-mono text-[10px] tracking-[0.1em] text-[#666660] uppercase">
            STORED ON YOUR ACCOUNT IN NEON POSTGRES &bull; INSTANT REALTIME ENTITLEMENT SYNC
          </p>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={upgrading}
              onClick={handleUpgrade}
              className="inline-flex flex-1 items-center justify-center gap-2 bg-[#0E0E0E] px-5 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-55"
            >
              <span>{upgrading ? "ACTIVATING PRO..." : "ACTIVATE PRO PLAN"}</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={upgrading}
              onClick={onClose}
              className="border border-[#0E0E0E]/25 px-5 py-3 text-[11px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase transition-colors hover:border-[#0E0E0E]"
            >
              NOT NOW
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
