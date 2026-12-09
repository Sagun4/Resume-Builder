"use client";

import { useState, type FormEvent } from "react";
import { TEMPLATE_DEFINITIONS, type TemplateId } from "@/lib/templates/tokens";
import { useWorkspace, type EntitlementBlockReason } from "@/lib/store/workspace";
import { CloseIcon } from "@/components/landing/EditorialIcons";
import { LockIcon } from "@/components/app/AppIcons";

interface CreateResumeModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (resumeId: string) => void;
  onProRequired: (reason: EntitlementBlockReason) => void;
}

export function CreateResumeModal({
  open,
  onClose,
  onCreated,
  onProRequired,
}: CreateResumeModalProps) {
  const { createResume, canUseTemplate } = useWorkspace();
  const [title, setTitle] = useState("Product Engineer — Tailored Copy");
  const [mode, setMode] = useState<"starter" | "blank">("starter");
  const [templateId, setTemplateId] = useState<TemplateId>("standard");
  const [creating, setCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setCreating(true);
    const res = await createResume({
      title: title.trim() || "Untitled Resume",
      mode,
      templateId,
    });
    setCreating(false);
    if (!res.ok) {
      if (res.reason === "storage_error") {
        setErrorMessage(res.error);
        return;
      }
      onClose();
      onProRequired(res.reason);
      return;
    }
    onCreated(res.resume.id);
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-resume-title"
    >
      <div className="flex max-h-[90dvh] w-full max-w-[540px] flex-col border border-[#0E0E0E] bg-[#FDFDFB] text-[#0E0E0E] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#0E0E0E]/12 bg-[#0E0E0E] px-4 py-3.5 text-[#F5F5F2] sm:px-6 sm:py-4">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.2em] text-[#BDBDB5] uppercase">
              NEW DOCUMENT
            </p>
            <h2
              id="create-resume-title"
              className="mt-0.5 text-[17px] font-bold tracking-[0.12em] uppercase sm:text-[18px]"
            >
              CREATE RESUME
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-white/20 text-[#F5F5F2] hover:bg-white hover:text-[#0E0E0E] sm:h-8 sm:w-8"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {errorMessage && (
            <p
              role="alert"
              className="border border-[#991b1b] bg-[#991b1b]/10 px-3.5 py-2.5 font-mono text-[10.5px] text-[#991b1b]"
            >
              {errorMessage}
            </p>
          )}
          <div>
            <label
              htmlFor="new-resume-title"
              className="block font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase"
            >
              RESUME TITLE
            </label>
            <input
              id="new-resume-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Senior Frontend Engineer — Stripe"
              className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white px-3.5 py-2.5 text-[16px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E] sm:text-[13.5px]"
            />
          </div>

          {/* Starting point: Starter Sample vs Blank */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase">
              STARTING CONTENT
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMode("starter")}
                className={`border p-3.5 text-left transition-colors ${
                  mode === "starter"
                    ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                    : "border-[#0E0E0E]/20 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
                }`}
              >
                <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase">
                  STARTER SAMPLE
                </p>
                <p
                  className={`mt-1 text-[11.5px] leading-snug ${
                    mode === "starter" ? "text-[#C8C8C0]" : "text-[#52524E]"
                  }`}
                >
                  Pre-filled with quantified ATS bullets ready to customize.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("blank")}
                className={`border p-3.5 text-left transition-colors ${
                  mode === "blank"
                    ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                    : "border-[#0E0E0E]/20 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
                }`}
              >
                <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase">
                  BLANK CANVAS
                </p>
                <p
                  className={`mt-1 text-[11.5px] leading-snug ${
                    mode === "blank" ? "text-[#C8C8C0]" : "text-[#52524E]"
                  }`}
                >
                  Clean empty 6-section structure built from scratch.
                </p>
              </button>
            </div>
          </div>

          {/* Initial template */}
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase">
              TEMPLATE EDITION
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {TEMPLATE_DEFINITIONS.map((tpl) => {
                const allowed = canUseTemplate(tpl.id);
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      if (!allowed) {
                        onClose();
                        onProRequired("pro_template");
                        return;
                      }
                      setTemplateId(tpl.id);
                    }}
                    className={`border p-3 text-left transition-colors ${
                      selected
                        ? "border-[#0E0E0E] bg-[#EFEFEB]"
                        : "border-[#0E0E0E]/18 bg-white hover:border-[#0E0E0E]"
                    } ${!allowed ? "opacity-75" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase">
                        {tpl.name}
                      </span>
                      {!allowed ? (
                        <span className="inline-flex items-center gap-0.5 bg-[#0E0E0E] px-1.5 py-0.5 font-mono text-[8px] text-white">
                          <LockIcon className="h-2.5 w-2.5" /> PRO
                        </span>
                      ) : (
                        <span className="font-mono text-[8.5px] text-[#666660] uppercase">
                          {tpl.tier}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[10.5px] leading-snug text-[#52524E]">
                      {tpl.specs[0]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-[#0E0E0E]/12 pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-full border border-[#0E0E0E]/25 px-5 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase hover:border-[#0E0E0E] sm:w-auto"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={creating}
              className="w-full bg-[#0E0E0E] px-6 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27] disabled:opacity-55 sm:w-auto"
            >
              {creating ? "CREATING..." : "CREATE & OPEN EDITOR"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
