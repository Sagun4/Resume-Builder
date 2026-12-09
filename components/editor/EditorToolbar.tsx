"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/lib/config/app";
import {
  ACCENT_COLORS,
  TEMPLATE_DEFINITIONS,
  type FontSizeKey,
  type MarginKey,
  type PageSizeKey,
  type TemplateId,
  type ThemeConfig,
} from "@/lib/templates/tokens";
import { useWorkspace } from "@/lib/store/workspace";
import { RESUME_FIELD_LIMITS } from "@/lib/validation/resume";
import {
  ArrowLeftIcon,
  DownloadIcon,
  LockIcon,
  SlidersIcon,
} from "@/components/app/AppIcons";
import { CloseIcon, ScanTargetIcon } from "@/components/landing/EditorialIcons";

interface EditorToolbarProps {
  title: string;
  templateId: TemplateId;
  themeConfig: ThemeConfig;
  atsScore: number;
  saveStatus: "saved" | "saving" | "error";
  readOnly: boolean;
  atsOpen: boolean;
  exportingPdf: boolean;
  onChangeTitle: (title: string) => void;
  onChangeTemplate: (templateId: TemplateId) => void;
  onChangeTheme: (themeConfig: ThemeConfig) => void;
  onToggleAtsPanel: () => void;
  onExportPdf: () => void;
  onRetrySave: () => void;
  onProTemplateBlocked: () => void;
}

export function EditorToolbar({
  title,
  templateId,
  themeConfig,
  atsScore,
  saveStatus,
  readOnly,
  atsOpen,
  exportingPdf,
  onChangeTitle,
  onChangeTemplate,
  onChangeTheme,
  onToggleAtsPanel,
  onExportPdf,
  onRetrySave,
  onProTemplateBlocked,
}: EditorToolbarProps) {
  const { canUseTemplate } = useWorkspace();
  const [designOpen, setDesignOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!designOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setDesignOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDesignOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [designOpen]);

  return (
    <div className="no-print border-b border-[#0E0E0E]/15 bg-[#FDFDFB]">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2.5 px-3.5 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6">
        {/* Left: Back + Editable Title + Save Status */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <Link
            href={ROUTES.dashboard}
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#0E0E0E]/20 text-[#0E0E0E] transition-colors hover:bg-[#0E0E0E] hover:text-white sm:h-8 sm:w-8"
          >
            <ArrowLeftIcon />
          </Link>

          <input
            type="text"
            disabled={readOnly}
            maxLength={RESUME_FIELD_LIMITS.title}
            value={title}
            onChange={(e) => onChangeTitle(e.target.value)}
            aria-label="Resume title"
            className="min-w-0 flex-1 border border-transparent bg-transparent px-1.5 py-1 text-[16px] font-bold text-[#0E0E0E] outline-none hover:border-[#0E0E0E]/20 focus:border-[#0E0E0E] focus:bg-white sm:max-w-[320px] sm:text-[15px]"
          />

          {!readOnly && saveStatus === "error" ? (
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="font-mono text-[9px] font-bold tracking-[0.12em] text-[#991b1b] uppercase sm:text-[9.5px] sm:tracking-[0.14em]">
                UNSAVED
              </span>
              <button
                type="button"
                onClick={onRetrySave}
                className="border border-[#991b1b] bg-white px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#991b1b] uppercase hover:bg-[#991b1b] hover:text-white"
              >
                RETRY
              </button>
            </div>
          ) : (
            <span className="shrink-0 font-mono text-[9px] tracking-[0.12em] text-[#666660] uppercase sm:text-[9.5px] sm:tracking-[0.14em]">
              {readOnly
                ? "READ-ONLY"
                : saveStatus === "saving"
                  ? "SAVING..."
                  : "SAVED"}
            </span>
          )}
        </div>

        {/* Right: Template/Theme Popover, ATS Drawer Toggle, Export PDF */}
        <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto">
          {/* Template & Theme Popover */}
          <div ref={popoverRef} className="relative">
            <button
              type="button"
              disabled={readOnly}
              onClick={() => setDesignOpen((prev) => !prev)}
              className={`inline-flex w-full items-center justify-center gap-1.5 border px-3 py-2 font-mono text-[10px] font-semibold tracking-[0.13em] uppercase transition-colors disabled:opacity-50 sm:w-auto ${
                designOpen
                  ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                  : "border-[#0E0E0E]/25 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
              }`}
            >
              <SlidersIcon />
              <span className="hidden sm:inline">
                {templateId} &bull; {themeConfig.pageSize}
              </span>
              <span className="sm:hidden">STYLE</span>
            </button>

            {designOpen && (
              <>
                <div
                  aria-hidden="true"
                  onClick={() => setDesignOpen(false)}
                  className="fixed inset-0 z-40 bg-[#0E0E0E]/50 backdrop-blur-[1px] sm:hidden"
                />
                <div className="fixed inset-x-3 bottom-3 z-50 max-h-[82dvh] overflow-y-auto border border-[#0E0E0E] bg-[#FDFDFB] p-4 shadow-2xl sm:absolute sm:inset-auto sm:right-0 sm:top-[calc(100%+8px)] sm:max-h-[calc(100dvh-140px)] sm:w-[340px]">
                  {/* Mobile sheet header */}
                  <div className="mb-3.5 flex items-center justify-between border-b border-[#0E0E0E]/12 pb-2.5 sm:hidden">
                    <span className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-[#0E0E0E] uppercase">
                      TEMPLATE &amp; LAYOUT
                    </span>
                    <button
                      type="button"
                      onClick={() => setDesignOpen(false)}
                      aria-label="Close style options"
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#0E0E0E]/20 text-[#0E0E0E]"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Template selector */}
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                      SINGLE-COLUMN TEMPLATE
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {TEMPLATE_DEFINITIONS.map((tpl) => {
                        const allowed = canUseTemplate(tpl.id);
                        const active = templateId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => {
                              if (!allowed) {
                                setDesignOpen(false);
                                onProTemplateBlocked();
                                return;
                              }
                              onChangeTemplate(tpl.id);
                            }}
                            className={`border px-2 py-2 text-center font-mono text-[9.5px] uppercase transition-colors ${
                              active
                                ? "border-[#0E0E0E] bg-[#0E0E0E] font-bold text-[#F5F5F2]"
                                : "border-[#0E0E0E]/20 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
                            }`}
                          >
                            <span className="block">{tpl.name}</span>
                            {!allowed && (
                              <span className="mt-0.5 inline-flex items-center gap-0.5 text-[8px] opacity-75">
                                <LockIcon className="h-2.5 w-2.5" /> PRO
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Accent color */}
                  <div className="mt-4 border-t border-[#0E0E0E]/10 pt-3.5">
                    <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                      ATS-SAFE ACCENT COLOR
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      {ACCENT_COLORS.map((c) => {
                        const active = themeConfig.accentColor === c.hex;
                        return (
                          <button
                            key={c.hex}
                            type="button"
                            title={c.name}
                            aria-label={c.name}
                            onClick={() =>
                              onChangeTheme({ ...themeConfig, accentColor: c.hex })
                            }
                            className={`h-7 w-7 rounded-full transition-transform sm:h-6 sm:w-6 ${
                              active
                                ? "scale-110 ring-2 ring-[#0E0E0E] ring-offset-2"
                                : "opacity-80 hover:opacity-100"
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Font size */}
                  <div className="mt-4 border-t border-[#0E0E0E]/10 pt-3.5">
                    <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                      FONT SIZE
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { key: "sm", label: "SM 9.5PT" },
                          { key: "md", label: "MD 10.5PT" },
                          { key: "lg", label: "LG 11.5PT" },
                        ] as Array<{ key: FontSizeKey; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            onChangeTheme({ ...themeConfig, fontSize: opt.key })
                          }
                          className={`border py-2 font-mono text-[9px] uppercase sm:py-1.5 ${
                            themeConfig.fontSize === opt.key
                              ? "border-[#0E0E0E] bg-[#0E0E0E] text-white"
                              : "border-[#0E0E0E]/20 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Margins */}
                  <div className="mt-4 border-t border-[#0E0E0E]/10 pt-3.5">
                    <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                      PAGE MARGINS
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { key: "compact", label: "COMPACT" },
                          { key: "normal", label: "NORMAL" },
                          { key: "relaxed", label: "RELAXED" },
                        ] as Array<{ key: MarginKey; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            onChangeTheme({ ...themeConfig, margins: opt.key })
                          }
                          className={`border py-2 font-mono text-[9px] uppercase sm:py-1.5 ${
                            themeConfig.margins === opt.key
                              ? "border-[#0E0E0E] bg-[#0E0E0E] text-white"
                              : "border-[#0E0E0E]/20 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Page size */}
                  <div className="mt-4 border-t border-[#0E0E0E]/10 pt-3.5">
                    <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#52524E] uppercase">
                      PAPER SIZE
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {(["LETTER", "A4"] as PageSizeKey[]).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() =>
                            onChangeTheme({ ...themeConfig, pageSize: size })
                          }
                          className={`border py-2 font-mono text-[9.5px] uppercase sm:py-1.5 ${
                            themeConfig.pageSize === size
                              ? "border-[#0E0E0E] bg-[#0E0E0E] text-white"
                              : "border-[#0E0E0E]/20 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
                          }`}
                        >
                          {size === "LETTER" ? "US LETTER" : "A4"}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Desktop ATS & JD Drawer Toggle */}
          <button
            type="button"
            onClick={onToggleAtsPanel}
            className={`hidden items-center gap-1.5 border px-3 py-2 font-mono text-[10px] font-semibold tracking-[0.13em] uppercase transition-colors lg:inline-flex ${
              atsOpen
                ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                : "border-[#0E0E0E]/25 bg-white text-[#0E0E0E] hover:border-[#0E0E0E]"
            }`}
          >
            <ScanTargetIcon className="h-3.5 w-3.5" />
            <span>ATS {atsScore}/100</span>
          </button>

          {/* Export PDF Button */}
          <button
            type="button"
            disabled={exportingPdf}
            onClick={onExportPdf}
            className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap bg-[#0E0E0E] px-3 py-2 font-mono text-[10px] font-semibold tracking-[0.12em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-55 sm:w-auto sm:px-4 sm:tracking-[0.14em]"
          >
            <DownloadIcon />
            <span>{exportingPdf ? "EXPORTING..." : "DOWNLOAD PDF"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
