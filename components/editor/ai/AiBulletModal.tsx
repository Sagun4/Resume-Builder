"use client";

import { useState } from "react";
import { useWorkspace } from "@/lib/store/workspace";
import { RESUME_FIELD_LIMITS } from "@/lib/validation/resume";
import {
  CheckMarkIcon,
  CloseIcon,
  SparkleIcon,
} from "@/components/landing/EditorialIcons";

interface AiBulletModalProps {
  open: boolean;
  role: string;
  company: string;
  targetJobTitle?: string;
  initialNotes?: string;
  onClose: () => void;
  onInsertBullet: (bullet: string) => void;
  onQuotaBlocked: () => void;
}

export function AiBulletModal({
  open,
  role,
  company,
  targetJobTitle,
  initialNotes = "",
  onClose,
  onInsertBullet,
  onQuotaBlocked,
}: AiBulletModalProps) {
  const { user, remainingAiUses, generateAiBullets } = useWorkspace();
  const [mode, setMode] = useState<"rewrite" | "generate">(
    initialNotes.trim() ? "rewrite" : "generate"
  );
  const [rawNotes, setRawNotes] = useState(initialNotes);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [insertedIndexes, setInsertedIndexes] = useState<number[]>([]);

  if (!open) return null;

  const handleGenerate = async () => {
    setErrorMessage(null);
    setLoading(true);
    setInsertedIndexes([]);

    const result = await generateAiBullets({
      role,
      company,
      rawNotes: mode === "rewrite" ? rawNotes : "",
      targetJobTitle,
      mode,
    });

    setLoading(false);

    if (!result.ok) {
      if (result.reason === "ai_quota") {
        onClose();
        onQuotaBlocked();
        return;
      }
      setErrorMessage(result.error ?? "Unable to generate suggestions.");
      return;
    }

    setSuggestions(result.suggestions);
  };

  const handleInsertOne = (bullet: string, index: number) => {
    onInsertBullet(bullet);
    setInsertedIndexes((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-bullet-modal-title"
    >
      <div className="flex max-h-[90dvh] w-full max-w-[600px] flex-col border border-[#0E0E0E] bg-[#FDFDFB] text-[#0E0E0E] shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 bg-[#0E0E0E] px-4 py-3.5 text-[#F5F5F2] sm:px-6 sm:py-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.18em] text-[#BDBDB5] uppercase">
              <SparkleIcon className="h-3 w-3" />
              <span>AI WRITING ASSISTANT</span>
            </p>
            <h2
              id="ai-bullet-modal-title"
              className="mt-1 text-[16px] font-bold tracking-[0.1em] uppercase sm:text-[17px] sm:tracking-[0.12em]"
            >
              BULLET GENERATOR &amp; REWRITER
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI assistant"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 text-[#F5F5F2] hover:bg-white hover:text-[#0E0E0E] sm:h-8 sm:w-8"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:space-y-5 sm:p-6">
          {/* Context strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border border-[#0E0E0E]/15 bg-[#EFEFEB] px-3.5 py-2.5 font-mono text-[10px] uppercase">
            <span className="text-[#262624]">
              CONTEXT:{" "}
              <strong>
                {role || "Role"} {company ? `@ ${company}` : ""}
              </strong>
            </span>
            <span className="text-[#52524E]">
              {user.plan === "pro"
                ? "PRO • UNLIMITED"
                : `${remainingAiUses} FREE AI USES LEFT`}
            </span>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="border border-[#991b1b] bg-[#991b1b]/10 px-3.5 py-2.5 font-mono text-[10.5px] text-[#991b1b]"
            >
              {errorMessage}
            </p>
          )}

          {/* Mode tabs */}
          <div className="grid grid-cols-2 border border-[#0E0E0E]/20 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMode("rewrite")}
              className={`px-1.5 py-2 text-center font-mono text-[9px] font-semibold tracking-[0.08em] uppercase transition-colors sm:text-[10px] sm:tracking-[0.14em] ${
                mode === "rewrite"
                  ? "bg-[#0E0E0E] text-[#F5F5F2]"
                  : "text-[#52524E] hover:text-[#0E0E0E]"
              }`}
            >
              REWRITE ROUGH NOTES
            </button>
            <button
              type="button"
              onClick={() => setMode("generate")}
              className={`px-1.5 py-2 text-center font-mono text-[9px] font-semibold tracking-[0.08em] uppercase transition-colors sm:text-[10px] sm:tracking-[0.14em] ${
                mode === "generate"
                  ? "bg-[#0E0E0E] text-[#F5F5F2]"
                  : "text-[#52524E] hover:text-[#0E0E0E]"
              }`}
            >
              GENERATE FROM ROLE
            </button>
          </div>

          {mode === "rewrite" ? (
            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="ai-raw-notes"
                  className="block font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase"
                >
                  PASTE ROUGH NOTE OR WEAK BULLET
                </label>
                <span className="font-mono text-[9px] tabular-nums text-[#666660]">
                  {rawNotes.length.toLocaleString()} /{" "}
                  {RESUME_FIELD_LIMITS.rawNotes.toLocaleString()}
                </span>
              </div>
              <textarea
                id="ai-raw-notes"
                rows={3}
                maxLength={RESUME_FIELD_LIMITS.rawNotes}
                value={rawNotes}
                onChange={(e) => setRawNotes(e.target.value)}
                placeholder='e.g., "Worked on rebuilding our billing checkout pages and made mobile loading much faster"'
                className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white p-3 text-[16px] leading-relaxed text-[#0E0E0E] outline-none focus:border-[#0E0E0E] sm:text-[13px]"
              />
              <p className="mt-1.5 font-mono text-[9.5px] text-[#666660]">
                Metrics never fabricated — missing numbers use editable [X%] placeholders.
              </p>
            </div>
          ) : (
            <p className="border-l-2 border-[#0E0E0E] bg-[#EFEFEB]/70 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[#454540]">
              Generates 4 tailored, ATS-safe action-verb bullets for{" "}
              <strong className="text-[#0E0E0E]">{role || "your role"}</strong>
              {targetJobTitle ? ` aligned with ${targetJobTitle}` : ""}.
            </p>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#0E0E0E] px-5 py-3 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-60"
          >
            <SparkleIcon className="h-3.5 w-3.5" />
            <span>
              {loading
                ? "DRAFTING ATS BULLETS..."
                : suggestions.length > 0
                  ? "REGENERATE SUGGESTIONS"
                  : "GENERATE BULLETS"}
            </span>
          </button>

          {/* Suggestions list */}
          {suggestions.length > 0 && (
            <div className="space-y-2.5 border-t border-[#0E0E0E]/12 pt-4">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase">
                <span>SELECT BULLETS TO INSERT</span>
                <span>{suggestions.length} OPTIONS</span>
              </div>

              {suggestions.map((bullet, idx) => {
                const inserted = insertedIndexes.includes(idx);
                return (
                  <div
                    key={`sug-${idx}`}
                    className="flex flex-col justify-between gap-3 border border-[#0E0E0E]/16 bg-white p-3.5 sm:flex-row sm:items-start"
                  >
                    <p className="text-[12.5px] leading-[1.55] text-[#1F2937]">{bullet}</p>
                    <button
                      type="button"
                      disabled={inserted}
                      onClick={() => handleInsertOne(bullet, idx)}
                      className={`inline-flex w-full shrink-0 items-center justify-center gap-1.5 px-3 py-2 font-mono text-[9.5px] font-semibold tracking-[0.14em] uppercase transition-colors sm:w-auto sm:py-1.5 ${
                        inserted
                          ? "border border-[#0E0E0E]/20 bg-[#EFEFEB] text-[#52524E]"
                          : "bg-[#0E0E0E] text-[#F5F5F2] hover:bg-[#2A2A27]"
                      }`}
                    >
                      {inserted && <CheckMarkIcon className="h-3 w-3" />}
                      <span>{inserted ? "INSERTED" : "+ INSERT"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-[#0E0E0E]/12 bg-[#EFEFEB] px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="border border-[#0E0E0E] bg-white px-4 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-white"
          >
            DONE
          </button>
        </div>
      </div>
    </div>
  );
}
