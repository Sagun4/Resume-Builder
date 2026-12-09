"use client";

import { useState } from "react";
import { SAMPLE_JOB_DESCRIPTIONS } from "@/lib/ai/engine";
import { useWorkspace } from "@/lib/store/workspace";
import type { AtsResult, SectionId, TargetJob } from "@/lib/types/resume";
import { RESUME_FIELD_LIMITS } from "@/lib/validation/resume";
import { CheckMarkIcon, SparkleIcon } from "@/components/landing/EditorialIcons";

interface AtsJdPanelProps {
  resumeId: string;
  ats: AtsResult;
  targetJob: TargetJob;
  readOnly: boolean;
  initialTab?: "ats" | "jd";
  onChangeTargetJob: (next: TargetJob) => void;
  onJumpToSection: (section: "contact" | SectionId) => void;
  onQuickAddSkill: (skill: string) => void;
  onQuotaBlocked: () => void;
}

export function AtsJdPanel({
  resumeId,
  ats,
  targetJob,
  readOnly,
  initialTab = "ats",
  onChangeTargetJob,
  onJumpToSection,
  onQuickAddSkill,
  onQuotaBlocked,
}: AtsJdPanelProps) {
  const { user, remainingAiUses, extractAiKeywords } = useWorkspace();
  const [tab, setTab] = useState<"ats" | "jd">(initialTab);
  const [analyzing, setAnalyzing] = useState(false);
  const [jdError, setJdError] = useState<string | null>(null);

  const circumference = 2 * Math.PI * 34;
  const dashOffset = circumference * (1 - ats.totalScore / 100);

  const handleAnalyzeJd = async () => {
    if (!targetJob.description.trim()) return;
    setJdError(null);
    setAnalyzing(true);
    const result = await extractAiKeywords({
      jobTitle: targetJob.jobTitle,
      description: targetJob.description,
      resumeId,
    });
    setAnalyzing(false);

    if (!result.ok) {
      if (result.reason === "ai_quota") {
        onQuotaBlocked();
        return;
      }
      setJdError(result.error ?? "Unable to extract keywords.");
      return;
    }

    onChangeTargetJob({
      ...targetJob,
      extractedKeywords: result.keywords,
      extractedAt: result.extractedAt,
    });
  };

  const handleLoadSample = (sample: (typeof SAMPLE_JOB_DESCRIPTIONS)[number]) => {
    setJdError(null);
    onChangeTargetJob({
      jobTitle: sample.jobTitle,
      company: sample.company,
      description: sample.description,
      extractedKeywords: [],
      extractedAt: null,
    });
  };

  return (
    <div className="flex h-full flex-col bg-[#FDFDFB] text-[#0E0E0E]">
      {/* Tab header */}
      <div className="grid grid-cols-2 border-b border-[#0E0E0E]/15 bg-[#EFEFEB] p-1">
        <button
          type="button"
          onClick={() => setTab("ats")}
          className={`py-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors ${
            tab === "ats"
              ? "bg-[#0E0E0E] text-[#F5F5F2]"
              : "text-[#52524E] hover:text-[#0E0E0E]"
          }`}
        >
          ATS SCORE ({ats.totalScore})
        </button>
        <button
          type="button"
          onClick={() => setTab("jd")}
          className={`py-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors ${
            tab === "jd"
              ? "bg-[#0E0E0E] text-[#F5F5F2]"
              : "text-[#52524E] hover:text-[#0E0E0E]"
          }`}
        >
          JD MATCHER{" "}
          {ats.keywordMatch.hasTargetJob ? `(${ats.keywordMatch.matchPercent}%)` : ""}
        </button>
      </div>

      {/* Scrollable panel body */}
      <div className="flex-1 overflow-y-auto p-4 pb-24 sm:p-5 lg:pb-5">
        {tab === "ats" ? (
          <div className="space-y-5">
            {/* Score ring card */}
            <div className="flex items-center gap-4 border border-[#0E0E0E]/15 bg-[#F7F7F5] p-4">
              <div className="relative flex h-[82px] w-[82px] shrink-0 items-center justify-center">
                <svg viewBox="0 0 82 82" className="h-full w-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="41"
                    cy="41"
                    r="34"
                    fill="none"
                    stroke="#0E0E0E"
                    strokeOpacity="0.12"
                    strokeWidth="5.5"
                  />
                  <circle
                    cx="41"
                    cy="41"
                    r="34"
                    fill="none"
                    stroke="#0E0E0E"
                    strokeWidth="5.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-300 ease-out"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="font-mono text-[22px] font-bold leading-none tabular-nums">
                    {ats.totalScore}
                  </span>
                  <span className="block font-mono text-[8.5px] text-[#666660]">/100</span>
                </div>
              </div>

              <div>
                <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                  DETERMINISTIC ATS
                </p>
                <p className="mt-0.5 text-[14px] font-bold text-[#0E0E0E]">
                  {ats.totalScore >= 88
                    ? "Strong Interview Ready"
                    : ats.totalScore >= 70
                      ? "Good — Polish Gaps"
                      : "Needs Key Fixes"}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#666660]">
                  {ats.wordCount} words &bull; ~{ats.estimatedPages} pg
                </p>
              </div>
            </div>

            {/* 4 Sub-Score Bars */}
            <div className="space-y-3">
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                SCORE BREAKDOWN
              </p>

              {[
                {
                  label: "Contact Completeness",
                  earned: ats.breakdown.contact.earned,
                  max: ats.breakdown.contact.max,
                },
                {
                  label: "Action Verbs & Metrics",
                  earned: ats.breakdown.bullets.earned,
                  max: ats.breakdown.bullets.max,
                },
                ...(ats.breakdown.keywords.active
                  ? [
                      {
                        label: "JD Keyword Alignment",
                        earned: ats.breakdown.keywords.earned,
                        max: ats.breakdown.keywords.max,
                      },
                    ]
                  : []),
                {
                  label: "1-Page Length & Structure",
                  earned: ats.breakdown.length.earned,
                  max: ats.breakdown.length.max,
                },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#333330]">{row.label}</span>
                    <span className="font-bold tabular-nums text-[#0E0E0E]">
                      {row.earned}/{row.max}
                    </span>
                  </div>
                  <div className="mt-1 h-[4px] w-full bg-[#0E0E0E]/10">
                    <div
                      className="h-full bg-[#0E0E0E] transition-all duration-300"
                      style={{ width: `${row.max > 0 ? (row.earned / row.max) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Clickable Fix Checklist */}
            <div className="space-y-2 border-t border-[#0E0E0E]/12 pt-4">
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                FIX CHECKLIST (CLICK TO JUMP)
              </p>

              {ats.checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.targetSection === "jd") {
                      setTab("jd");
                    } else {
                      onJumpToSection(item.targetSection);
                    }
                  }}
                  className="flex w-full items-start gap-3 border border-[#0E0E0E]/12 bg-white p-3 text-left transition-colors hover:border-[#0E0E0E]"
                >
                  <span
                    className={`mt-0.5 shrink-0 px-1.5 py-0.5 font-mono text-[8.5px] font-bold tracking-[0.1em] uppercase ${
                      item.status === "pass"
                        ? "bg-[#0E0E0E] text-[#F5F5F2]"
                        : item.status === "warn"
                          ? "border border-[#0E0E0E] bg-[#EFEFEB] text-[#0E0E0E]"
                          : "bg-[#991b1b] text-white"
                    }`}
                  >
                    {item.status}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold leading-snug text-[#0E0E0E]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-[#52524E]">
                      {item.detail}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* One-click Sample JDs */}
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                LOAD SAMPLE JOB POSTING
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SAMPLE_JOB_DESCRIPTIONS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    disabled={readOnly}
                    onClick={() => handleLoadSample(sample)}
                    className="border border-[#0E0E0E]/20 bg-white px-2.5 py-1 font-mono text-[9.5px] tracking-[0.08em] text-[#0E0E0E] uppercase hover:border-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-40"
                  >
                    {sample.jobTitle}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Job Inputs */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[9.5px] tracking-[0.14em] text-[#52524E] uppercase">
                  Target Role
                </label>
                <input
                  type="text"
                  disabled={readOnly}
                  maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                  value={targetJob.jobTitle}
                  onChange={(e) =>
                    onChangeTargetJob({ ...targetJob, jobTitle: e.target.value })
                  }
                  placeholder="Senior Product Engineer"
                  className="mt-1 w-full border border-[#0E0E0E]/20 bg-white px-2.5 py-2 text-[16px] outline-none focus:border-[#0E0E0E] sm:py-1.5 sm:text-[12.5px]"
                />
              </div>
              <div>
                <label className="block font-mono text-[9.5px] tracking-[0.14em] text-[#52524E] uppercase">
                  Company
                </label>
                <input
                  type="text"
                  disabled={readOnly}
                  maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                  value={targetJob.company}
                  onChange={(e) =>
                    onChangeTargetJob({ ...targetJob, company: e.target.value })
                  }
                  placeholder="Linearity Labs"
                  className="mt-1 w-full border border-[#0E0E0E]/20 bg-white px-2.5 py-2 text-[16px] outline-none focus:border-[#0E0E0E] sm:py-1.5 sm:text-[12.5px]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="block font-mono text-[9.5px] tracking-[0.14em] text-[#52524E] uppercase">
                  Job Description
                </label>
                <span
                  className={`font-mono text-[9px] tabular-nums ${
                    targetJob.description.length > RESUME_FIELD_LIMITS.jobDescription
                      ? "font-bold text-[#991b1b]"
                      : "text-[#666660]"
                  }`}
                >
                  {targetJob.description.length.toLocaleString()} /{" "}
                  {RESUME_FIELD_LIMITS.jobDescription.toLocaleString()}
                </span>
              </div>
              <textarea
                rows={5}
                disabled={readOnly}
                maxLength={RESUME_FIELD_LIMITS.jobDescription}
                value={targetJob.description}
                onChange={(e) =>
                  onChangeTargetJob({ ...targetJob, description: e.target.value })
                }
                placeholder="Paste the job posting here to extract high-signal keywords..."
                className={`mt-1 w-full border bg-white p-2.5 text-[16px] leading-relaxed outline-none sm:text-[12px] ${
                  targetJob.description.length > RESUME_FIELD_LIMITS.jobDescription
                    ? "border-[#991b1b] focus:border-[#991b1b]"
                    : "border-[#0E0E0E]/20 focus:border-[#0E0E0E]"
                }`}
              />
              {targetJob.description.length > RESUME_FIELD_LIMITS.jobDescription && (
                <p role="alert" className="mt-1 font-mono text-[9.5px] text-[#991b1b]">
                  Job description exceeds the{" "}
                  {RESUME_FIELD_LIMITS.jobDescription.toLocaleString()}-character limit.
                  Shorten it by{" "}
                  {(
                    targetJob.description.length - RESUME_FIELD_LIMITS.jobDescription
                  ).toLocaleString()}{" "}
                  characters to save.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="font-mono text-[9.5px] text-[#666660] uppercase">
                {user.plan === "pro"
                  ? "PRO • UNLIMITED"
                  : `${remainingAiUses} AI USES LEFT`}
              </span>
              <button
                type="button"
                disabled={
                  readOnly ||
                  analyzing ||
                  !targetJob.description.trim() ||
                  targetJob.description.length > RESUME_FIELD_LIMITS.jobDescription
                }
                onClick={handleAnalyzeJd}
                className="inline-flex w-full items-center justify-center gap-1.5 bg-[#0E0E0E] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27] disabled:opacity-45 sm:w-auto sm:py-2"
              >
                <SparkleIcon className="h-3 w-3" />
                <span>{analyzing ? "EXTRACTING..." : "ANALYZE JD"}</span>
              </button>
            </div>

            {jdError && (
              <p
                role="alert"
                className="border border-[#991b1b] bg-[#991b1b]/10 px-3 py-2 font-mono text-[10px] text-[#991b1b]"
              >
                {jdError}
              </p>
            )}

            {/* Keyword Results */}
            {ats.keywordMatch.hasTargetJob && (
              <div className="space-y-4 border-t border-[#0E0E0E]/12 pt-4">
                <div className="flex items-center justify-between border border-[#0E0E0E] bg-[#0E0E0E] px-3.5 py-2.5 text-[#F5F5F2]">
                  <div>
                    <p className="font-mono text-[9px] tracking-[0.14em] text-[#BDBDB5] uppercase">
                      CACHED KEYWORD MATCH
                    </p>
                    <p className="text-[12px] font-medium">
                      {ats.keywordMatch.matched.length} of{" "}
                      {ats.keywordMatch.matched.length + ats.keywordMatch.missing.length}{" "}
                      matched
                    </p>
                  </div>
                  <span className="font-mono text-[20px] font-bold tabular-nums">
                    {ats.keywordMatch.matchPercent}%
                  </span>
                </div>

                {/* Missing keywords with 1-click Add to Skills */}
                {ats.keywordMatch.missing.length > 0 && (
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#991b1b] uppercase">
                      MISSING KEYWORDS (CLICK TO ADD TO SKILLS)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {ats.keywordMatch.missing.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          disabled={readOnly}
                          onClick={() => onQuickAddSkill(kw)}
                          className="inline-flex items-center gap-1 border border-dashed border-[#0E0E0E]/55 bg-white px-2.5 py-1 font-mono text-[10.5px] text-[#0E0E0E] transition-colors hover:border-[#0E0E0E] hover:bg-[#0E0E0E] hover:text-white disabled:opacity-40"
                        >
                          <span>+</span>
                          <span>{kw}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Matched keywords */}
                {ats.keywordMatch.matched.length > 0 && (
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#0f766e] uppercase">
                      MATCHED IN RESUME
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {ats.keywordMatch.matched.map((kw) => (
                        <span
                          key={kw}
                          className="inline-flex items-center gap-1 bg-[#0E0E0E] px-2.5 py-1 font-mono text-[10.5px] text-[#F5F5F2]"
                        >
                          <CheckMarkIcon className="h-3 w-3" />
                          <span>{kw}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
