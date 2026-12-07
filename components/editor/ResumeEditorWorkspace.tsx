"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { calculateAtsScore } from "@/lib/ats/scorer";
import { ROUTES } from "@/lib/config/app";
import {
  useMockWorkspace,
  type EntitlementBlockReason,
  type PersistResult,
} from "@/lib/store/mock-workspace";
import {
  SECTION_LABELS,
  type ResumeRecord,
  type SectionId,
} from "@/lib/types/resume";
import {
  AlertTriangleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  EyeIcon,
  EyeOffIcon,
} from "@/components/app/AppIcons";
import { UpgradeModal } from "@/components/app/UpgradeModal";
import { AiBulletModal } from "./ai/AiBulletModal";
import { AtsJdPanel } from "./ats/AtsJdPanel";
import { EditorToolbar } from "./EditorToolbar";
import {
  ContactForm,
  EducationForm,
  ExperienceForm,
  ProjectsForm,
  SkillsForm,
  SummaryForm,
} from "./forms/SectionForms";
import { ResumePreviewSheet } from "./preview/ResumePreviewSheet";
import { ScaledPreviewContainer } from "./preview/ScaledPreviewContainer";

interface ResumeEditorWorkspaceProps {
  resumeId: string;
}

type MobileTab = "edit" | "preview" | "ats";
type ActiveSectionKey = "contact" | SectionId;

export function ResumeEditorWorkspace({ resumeId }: ResumeEditorWorkspaceProps) {
  const {
    hydrated,
    user,
    resumes,
    isResumeReadOnly,
    updateResume,
    checkPrintDialogQuota,
    consumePrintDialogQuota,
  } = useMockWorkspace();

  const storedResume = resumes.find((r) => r.id === resumeId) ?? null;

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[1440px] px-6 py-16 font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
        LOADING RESUME EDITOR...
      </div>
    );
  }

  if (!storedResume) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#666660] uppercase">
          DOCUMENT NOT FOUND
        </p>
        <h1 className="mt-2 text-[24px] font-bold tracking-[0.06em] uppercase">
          THIS RESUME NO LONGER EXISTS
        </h1>
        <p className="mt-2 text-[13.5px] text-[#52524E]">
          It may have been deleted or belongs to a reset demo session.
        </p>
        <Link
          href={ROUTES.dashboard}
          className="mt-6 inline-flex bg-[#0E0E0E] px-6 py-3 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27]"
        >
          RETURN TO DASHBOARD
        </Link>
      </div>
    );
  }

  return (
    <ResumeEditorLoaded
      key={storedResume.id}
      initialResume={storedResume}
      readOnly={isResumeReadOnly(storedResume.id)}
      userPlan={user.plan}
      onPersist={(patch) => updateResume(storedResume.id, patch)}
      checkPrintDialogQuota={checkPrintDialogQuota}
      consumePrintDialogQuota={consumePrintDialogQuota}
    />
  );
}

function ResumeEditorLoaded({
  initialResume,
  readOnly,
  userPlan,
  onPersist,
  checkPrintDialogQuota,
  consumePrintDialogQuota,
}: {
  initialResume: ResumeRecord;
  readOnly: boolean;
  userPlan: "free" | "pro";
  onPersist: (
    patch: Partial<{
      title: string;
      templateId: ResumeRecord["templateId"];
      themeConfig: ResumeRecord["themeConfig"];
      sectionConfig: ResumeRecord["sectionConfig"];
      content: ResumeRecord["content"];
      targetJob: ResumeRecord["targetJob"];
    }>
  ) => PersistResult;
  checkPrintDialogQuota: (
    templateId: ResumeRecord["templateId"]
  ) => { ok: true } | { ok: false; reason: "pro_template" | "print_quota" };
  consumePrintDialogQuota: (
    templateId: ResumeRecord["templateId"]
  ) => { ok: true } | { ok: false; reason: "pro_template" | "print_quota" };
}) {
  const [draft, setDraft] = useState<ResumeRecord>(initialResume);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<ActiveSectionKey, boolean>>({
    contact: true,
    summary: true,
    experience: true,
    education: false,
    skills: true,
    projects: false,
  });
  const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
  const [atsOpenDesktop, setAtsOpenDesktop] = useState(true);
  const [zoomMode, setZoomMode] = useState<"fit" | "75" | "100">("fit");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [upgradeReason, setUpgradeReason] = useState<EntitlementBlockReason | null>(null);
  const [aiModalContext, setAiModalContext] = useState<{
    section: "experience" | "projects";
    entryId: string;
    role: string;
    company: string;
    initialNotes?: string;
  } | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const pendingDraftRef = useRef<ResumeRecord | null>(null);
  const onPersistRef = useRef(onPersist);

  useEffect(() => {
    onPersistRef.current = onPersist;
  }, [onPersist]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const persistSnapshot = (snapshot: ResumeRecord): PersistResult =>
    onPersistRef.current({
      title: snapshot.title,
      templateId: snapshot.templateId,
      themeConfig: snapshot.themeConfig,
      sectionConfig: snapshot.sectionConfig,
      content: snapshot.content,
      targetJob: snapshot.targetJob,
    });

  // Debounced auto-save (~850ms per plan.md Section 1.3)
  const mutateDraft = (updater: (prev: ResumeRecord) => ResumeRecord) => {
    if (readOnly) return;
    setDraft((prev) => {
      const next = updater(prev);
      pendingDraftRef.current = next;
      setSaveStatus("saving");
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        const pending = pendingDraftRef.current;
        if (!pending) return;
        const result = persistSnapshot(pending);
        if (result.ok) {
          if (pendingDraftRef.current === pending) {
            pendingDraftRef.current = null;
          }
          setSaveError(null);
          setSaveStatus("saved");
        } else {
          setSaveError(result.error);
          setSaveStatus("error");
        }
      }, 850);
      return next;
    });
  };

  const handleRetrySave = () => {
    if (readOnly) return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const target = pendingDraftRef.current ?? draft;
    setSaveStatus("saving");
    const result = persistSnapshot(target);
    if (result.ok) {
      if (pendingDraftRef.current === target) {
        pendingDraftRef.current = null;
      }
      setSaveError(null);
      setSaveStatus("saved");
      showToast("Changes saved to browser storage.");
    } else {
      pendingDraftRef.current = target;
      setSaveError(result.error);
      setSaveStatus("error");
    }
  };

  useEffect(() => {
    const flushPendingDraft = () => {
      if (pendingDraftRef.current !== null) {
        const pending = pendingDraftRef.current;
        const result = persistSnapshot(pending);
        if (result.ok && pendingDraftRef.current === pending) {
          pendingDraftRef.current = null;
        }
      }
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };

    window.addEventListener("pagehide", flushPendingDraft);
    return () => {
      window.removeEventListener("pagehide", flushPendingDraft);
      flushPendingDraft();
      if (exportTimerRef.current !== null) {
        window.clearTimeout(exportTimerRef.current);
        exportTimerRef.current = null;
      }
    };
  }, []);

  // Deterministic live 0-100 ATS score recalculated instantaneously on every keystroke
  const ats = useMemo(
    () =>
      calculateAtsScore(
        draft.content,
        draft.sectionConfig,
        draft.themeConfig,
        draft.targetJob
      ),
    [draft.content, draft.sectionConfig, draft.themeConfig, draft.targetJob]
  );

  const toggleSectionOpen = (key: ActiveSectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= draft.sectionConfig.length) return;
    mutateDraft((prev) => {
      const next = [...prev.sectionConfig];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, sectionConfig: next };
    });
  };

  const toggleSectionVisibility = (id: SectionId) => {
    mutateDraft((prev) => ({
      ...prev,
      sectionConfig: prev.sectionConfig.map((s) =>
        s.id === id ? { ...s, visible: !s.visible } : s
      ),
    }));
  };

  const handleJumpToSection = (section: ActiveSectionKey) => {
    setOpenSections((prev) => ({ ...prev, [section]: true }));
    setMobileTab("edit");
    const el = document.getElementById(`editor-section-${section}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleQuickAddSkill = (skill: string) => {
    mutateDraft((prev) => {
      const groups = [...prev.content.skills];
      if (groups.length === 0) {
        groups.push({
          id: "skill-auto",
          category: "Core Skills",
          items: [skill],
        });
      } else {
        const first = groups[0];
        if (!first.items.some((s) => s.toLowerCase() === skill.toLowerCase())) {
          groups[0] = { ...first, items: [...first.items, skill] };
        }
      }
      return {
        ...prev,
        content: { ...prev.content, skills: groups },
      };
    });
    showToast(`Added "${skill}" to Skills — ATS score updated.`);
  };

  const handleInsertAiBullet = (bullet: string) => {
    if (!aiModalContext) return;
    if (aiModalContext.section === "experience") {
      mutateDraft((prev) => ({
        ...prev,
        content: {
          ...prev.content,
          experience: prev.content.experience.map((exp) => {
            if (exp.id !== aiModalContext.entryId) return exp;
            const cleaned = exp.bullets.filter((b) => b.trim().length > 0);
            return { ...exp, bullets: [...cleaned, bullet] };
          }),
        },
      }));
    } else {
      mutateDraft((prev) => ({
        ...prev,
        content: {
          ...prev.content,
          projects: prev.content.projects.map((proj) => {
            if (proj.id !== aiModalContext.entryId) return proj;
            const cleaned = proj.bullets.filter((b) => b.trim().length > 0);
            return { ...proj, bullets: [...cleaned, bullet] };
          }),
        },
      }));
    }
    showToast("Inserted AI bullet into resume.");
  };

  const handleExportPdf = () => {
    if (exportingPdf) return;
    const preCheck = checkPrintDialogQuota(draft.templateId);
    if (!preCheck.ok) {
      setUpgradeReason(preCheck.reason);
      return;
    }

    setExportingPdf(true);
    exportTimerRef.current = window.setTimeout(() => {
      exportTimerRef.current = null;
      setExportingPdf(false);
      const consumed = consumePrintDialogQuota(draft.templateId);
      if (!consumed.ok) {
        setUpgradeReason(consumed.reason);
        return;
      }
      showToast("Print dialog opened — choose 'Save as PDF' to save your resume.");
      window.print();
    }, 550);
  };

  const hasDowngradedProTemplate =
    userPlan === "free" && draft.templateId !== "standard";

  const zoomOverride =
    zoomMode === "fit" ? null : zoomMode === "75" ? 0.75 : 1.0;

  return (
    <div className="flex flex-col">
      {/* Top Editor Toolbar */}
      <EditorToolbar
        title={draft.title}
        templateId={draft.templateId}
        themeConfig={draft.themeConfig}
        atsScore={ats.totalScore}
        saveStatus={saveStatus}
        readOnly={readOnly}
        atsOpen={atsOpenDesktop}
        exportingPdf={exportingPdf}
        onChangeTitle={(title) => mutateDraft((prev) => ({ ...prev, title }))}
        onChangeTemplate={(templateId) =>
          mutateDraft((prev) => ({ ...prev, templateId }))
        }
        onChangeTheme={(themeConfig) =>
          mutateDraft((prev) => ({ ...prev, themeConfig }))
        }
        onToggleAtsPanel={() => setAtsOpenDesktop((prev) => !prev)}
        onExportPdf={handleExportPdf}
        onRetrySave={handleRetrySave}
        onProTemplateBlocked={() => setUpgradeReason("pro_template")}
      />

      {/* Unsaved Storage Error Banner with Manual Retry */}
      {!readOnly && saveStatus === "error" && (
        <div
          role="alert"
          className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#991b1b]/30 bg-[#991b1b] px-5 py-2.5 text-white"
        >
          <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] uppercase">
            <AlertTriangleIcon className="h-3.5 w-3.5 shrink-0" />
            <span>
              SAVE FAILED (UNSAVED CHANGES):{" "}
              {saveError ?? "Unable to write to browser storage."}
            </span>
          </p>
          <button
            type="button"
            onClick={handleRetrySave}
            className="bg-white px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#991b1b] uppercase hover:bg-[#F5F5F2]"
          >
            RETRY SAVE
          </button>
        </div>
      )}

      {/* Read-Only or Downgraded Template Banners */}
      {readOnly && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-[#0E0E0E] px-5 py-2.5 text-[#F5F5F2]">
          <p className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
            <AlertTriangleIcon className="h-3.5 w-3.5" />
            <span>
              READ-ONLY RESUME (FREE PLAN) &mdash; UPGRADE TO PRO TO EDIT MULTIPLE RESUMES
            </span>
          </p>
          <button
            type="button"
            onClick={() => setUpgradeReason("read_only_resume")}
            className="bg-[#F5F5F2] px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase"
          >
            UPGRADE TO PRO
          </button>
        </div>
      )}

      {!readOnly && hasDowngradedProTemplate && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#0E0E0E]/15 bg-[#EFEFEB] px-5 py-2.5 text-[#0E0E0E]">
          <p className="font-mono text-[10px] tracking-[0.1em] uppercase">
            THIS RESUME USES THE <strong>{draft.templateId.toUpperCase()}</strong> PRO
            TEMPLATE. SWITCH TO STANDARD OR UPGRADE TO EXPORT PDF.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                mutateDraft((prev) => ({ ...prev, templateId: "standard" }))
              }
              className="border border-[#0E0E0E] bg-white px-3 py-1 font-mono text-[9.5px] font-semibold uppercase hover:bg-[#0E0E0E] hover:text-white"
            >
              SWITCH TO STANDARD
            </button>
            <button
              type="button"
              onClick={() => setUpgradeReason("pro_template")}
              className="bg-[#0E0E0E] px-3 py-1 font-mono text-[9.5px] font-semibold text-white uppercase"
            >
              UPGRADE
            </button>
          </div>
        </div>
      )}

      {/* Mobile / Tablet 3-Tab Switcher (< lg) */}
      <div className="no-print grid grid-cols-3 border-b border-[#0E0E0E]/15 bg-[#EAEAE6] p-1 lg:hidden">
        {(
          [
            { id: "edit", label: "EDIT" },
            { id: "preview", label: "PREVIEW" },
            { id: "ats", label: `ATS (${ats.totalScore})` },
          ] as Array<{ id: MobileTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`py-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase ${
              mobileTab === tab.id
                ? "bg-[#0E0E0E] text-[#F5F5F2]"
                : "text-[#52524E]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MAIN SPLIT-SCREEN WORKSPACE */}
      <div className="no-print mx-auto flex w-full max-w-[1600px] flex-1 lg:h-[calc(100vh-146px)] lg:overflow-hidden">
        {/* LEFT PANE: Structured 6-Section Editor */}
        <div
          className={`w-full overflow-y-auto border-r border-[#0E0E0E]/12 bg-[#F5F5F2] p-4 sm:p-5 lg:block lg:w-[460px] lg:shrink-0 xl:w-[510px] ${
            mobileTab === "edit" ? "block" : "hidden"
          }`}
        >
          <div className="space-y-3.5 pb-12">
            {/* 1. Pinned Contact Info Section */}
            <section
              id="editor-section-contact"
              className="border border-[#0E0E0E]/18 bg-[#FDFDFB]"
            >
              <button
                type="button"
                onClick={() => toggleSectionOpen("contact")}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[9.5px] text-[#767670]">00</span>
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase">
                    CONTACT INFO
                  </span>
                  <span className="border border-[#0E0E0E]/15 bg-[#EFEFEB] px-1.5 py-0.5 font-mono text-[8.5px] text-[#52524E] uppercase">
                    PINNED
                  </span>
                </div>
                {openSections.contact ? <ChevronUpIcon /> : <ChevronDownIcon />}
              </button>

              {openSections.contact && (
                <div className="border-t border-[#0E0E0E]/10 p-4">
                  <ContactForm
                    value={draft.content.contact}
                    disabled={readOnly}
                    onChange={(contact) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        content: { ...prev.content, contact },
                      }))
                    }
                  />
                </div>
              )}
            </section>

            {/* 2–6. Reorderable & Hideable Core Sections */}
            {draft.sectionConfig.map((sec, idx) => {
              const isOpen = openSections[sec.id];
              return (
                <section
                  key={sec.id}
                  id={`editor-section-${sec.id}`}
                  className={`border transition-opacity ${
                    sec.visible
                      ? "border-[#0E0E0E]/18 bg-[#FDFDFB]"
                      : "border-dashed border-[#0E0E0E]/20 bg-[#EFEFEB]/70 opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSectionOpen(sec.id)}
                      className="flex flex-1 items-center gap-2.5 text-left"
                    >
                      <span className="font-mono text-[9.5px] text-[#767670]">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase">
                        {SECTION_LABELS[sec.id]}
                      </span>
                      {!sec.visible && (
                        <span className="font-mono text-[8.5px] tracking-[0.1em] text-[#767670] uppercase">
                          (HIDDEN)
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={readOnly || idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Move section up"
                        className="inline-flex h-7 w-7 items-center justify-center border border-[#0E0E0E]/15 text-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-30"
                      >
                        <ChevronUpIcon className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={readOnly || idx === draft.sectionConfig.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Move section down"
                        className="inline-flex h-7 w-7 items-center justify-center border border-[#0E0E0E]/15 text-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-30"
                      >
                        <ChevronDownIcon className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => toggleSectionVisibility(sec.id)}
                        title={sec.visible ? "Hide section" : "Show section"}
                        className="inline-flex h-7 w-7 items-center justify-center border border-[#0E0E0E]/15 text-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-30"
                      >
                        {sec.visible ? (
                          <EyeIcon className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOffIcon className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="border-t border-[#0E0E0E]/10 p-4">
                      {sec.id === "summary" && (
                        <SummaryForm
                          content={draft.content}
                          targetRole={draft.targetJob.jobTitle}
                          disabled={readOnly}
                          onChange={(summary) =>
                            mutateDraft((prev) => ({
                              ...prev,
                              content: { ...prev.content, summary },
                            }))
                          }
                          onQuotaBlocked={() => setUpgradeReason("ai_quota")}
                        />
                      )}

                      {sec.id === "experience" && (
                        <ExperienceForm
                          items={draft.content.experience}
                          disabled={readOnly}
                          onChange={(experience) =>
                            mutateDraft((prev) => ({
                              ...prev,
                              content: { ...prev.content, experience },
                            }))
                          }
                          onOpenAiModal={(payload) =>
                            setAiModalContext({ section: "experience", ...payload })
                          }
                        />
                      )}

                      {sec.id === "education" && (
                        <EducationForm
                          items={draft.content.education}
                          disabled={readOnly}
                          onChange={(education) =>
                            mutateDraft((prev) => ({
                              ...prev,
                              content: { ...prev.content, education },
                            }))
                          }
                        />
                      )}

                      {sec.id === "skills" && (
                        <SkillsForm
                          groups={draft.content.skills}
                          disabled={readOnly}
                          onChange={(skills) =>
                            mutateDraft((prev) => ({
                              ...prev,
                              content: { ...prev.content, skills },
                            }))
                          }
                        />
                      )}

                      {sec.id === "projects" && (
                        <ProjectsForm
                          items={draft.content.projects}
                          disabled={readOnly}
                          onChange={(projects) =>
                            mutateDraft((prev) => ({
                              ...prev,
                              content: { ...prev.content, projects },
                            }))
                          }
                          onOpenAiModal={(payload) =>
                            setAiModalContext({ section: "projects", ...payload })
                          }
                        />
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>

        {/* CENTER/RIGHT PANE: Live Scaled Paper Preview */}
        <div
          className={`flex-1 flex-col overflow-y-auto bg-[#EAEAE6] lg:flex ${
            mobileTab === "preview" ? "flex" : "hidden"
          }`}
        >
          {/* Preview Sub-toolbar */}
          <div className="flex items-center justify-between border-b border-[#0E0E0E]/10 bg-[#EAEAE6] px-5 py-2.5">
            <span className="font-mono text-[9.5px] tracking-[0.14em] text-[#52524E] uppercase">
              LIVE PREVIEW &bull; {draft.templateId} &bull;{" "}
              {draft.themeConfig.pageSize === "LETTER" ? "US LETTER" : "A4"}
            </span>
            <div className="flex items-center gap-1 border border-[#0E0E0E]/20 bg-[#FDFDFB] p-0.5">
              {(["fit", "75", "100"] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoomMode(z)}
                  className={`px-2 py-0.5 font-mono text-[9px] uppercase ${
                    zoomMode === z
                      ? "bg-[#0E0E0E] text-white"
                      : "text-[#52524E] hover:text-[#0E0E0E]"
                  }`}
                >
                  {z === "fit" ? "FIT" : `${z}%`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-auto p-5 sm:p-8">
            <ScaledPreviewContainer
              templateId={draft.templateId}
              themeConfig={draft.themeConfig}
              sectionConfig={draft.sectionConfig}
              content={draft.content}
              showPageBoundary
              zoomOverride={zoomOverride}
              maxScale={1.08}
            />
          </div>
        </div>

        {/* FAR-RIGHT PANE: Live ATS Score & JD Matcher Inspector */}
        <aside
          className={`w-full border-l border-[#0E0E0E]/15 bg-[#FDFDFB] lg:w-[340px] lg:shrink-0 xl:w-[370px] ${
            mobileTab === "ats"
              ? "block"
              : atsOpenDesktop
                ? "hidden lg:block"
                : "hidden"
          }`}
        >
          <AtsJdPanel
            ats={ats}
            targetJob={draft.targetJob}
            readOnly={readOnly}
            onChangeTargetJob={(targetJob) =>
              mutateDraft((prev) => ({ ...prev, targetJob }))
            }
            onJumpToSection={handleJumpToSection}
            onQuickAddSkill={handleQuickAddSkill}
            onQuotaBlocked={() => setUpgradeReason("ai_quota")}
          />
        </aside>
      </div>

      {/* Dedicated Unscaled Print-Only Portal for Clean PDF Export */}
      <div className="resume-print-portal hidden">
        <style media="print">{`@page { size: ${
          draft.themeConfig.pageSize === "A4" ? "A4" : "letter"
        }; margin: 0; }`}</style>
        <ResumePreviewSheet
          templateId={draft.templateId}
          themeConfig={draft.themeConfig}
          sectionConfig={draft.sectionConfig}
          content={draft.content}
          unit="pt"
        />
      </div>

      {/* Crisp Monochrome Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 border border-[#0E0E0E] bg-[#0E0E0E] px-4 py-3 font-mono text-[10.5px] tracking-[0.12em] text-[#F5F5F2] uppercase shadow-2xl"
        >
          {toastMessage}
        </div>
      )}

      {/* AI Bullet Generator / Rewriter Modal */}
      <AiBulletModal
        open={aiModalContext !== null}
        role={aiModalContext?.role ?? ""}
        company={aiModalContext?.company ?? ""}
        targetJobTitle={draft.targetJob.jobTitle}
        initialNotes={aiModalContext?.initialNotes}
        onClose={() => setAiModalContext(null)}
        onInsertBullet={handleInsertAiBullet}
        onQuotaBlocked={() => setUpgradeReason("ai_quota")}
      />

      {/* Upgrade Modal */}
      <UpgradeModal
        open={upgradeReason !== null}
        reason={upgradeReason}
        onClose={() => setUpgradeReason(null)}
      />
    </div>
  );
}
