"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { calculateAtsScore } from "@/lib/ats/scorer";
import { PRICING, ROUTES } from "@/lib/config/app";
import {
  useWorkspace,
  type EntitlementBlockReason,
  type PersistResult,
} from "@/lib/store/workspace";
import {
  SECTION_LABELS,
  type ResumeRecord,
  type SectionId,
} from "@/lib/types/resume";
import {
  AlertTriangleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  EditPencilIcon,
  EyeIcon,
  EyeOffIcon,
} from "@/components/app/AppIcons";
import { ScanTargetIcon } from "@/components/landing/EditorialIcons";
import { UpgradeModal } from "@/components/app/UpgradeModal";
import { PageContentSkeleton } from "@/components/app/WorkspaceSkeleton";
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
  } = useWorkspace();

  const storedResume = resumes.find((r) => r.id === resumeId) ?? null;

  if (!hydrated) {
    return <PageContentSkeleton />;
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
          It may have been deleted or belongs to a different account.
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
      liveResume={storedResume}
      readOnly={isResumeReadOnly(storedResume.id)}
      userPlan={user.plan}
      proRequestStatus={user.proRequestStatus}
      onPersist={(patch, options) => updateResume(storedResume.id, patch, options)}
      checkPrintDialogQuota={checkPrintDialogQuota}
      consumePrintDialogQuota={(templateId) =>
        consumePrintDialogQuota(templateId, storedResume.id)
      }
    />
  );
}

function ResumeEditorLoaded({
  liveResume,
  readOnly,
  userPlan,
  proRequestStatus,
  onPersist,
  checkPrintDialogQuota,
  consumePrintDialogQuota,
}: {
  liveResume: ResumeRecord;
  readOnly: boolean;
  userPlan: "free" | "pro";
  proRequestStatus: "none" | "pending" | "approved" | "rejected";
  onPersist: (
    patch: Partial<{
      title: string;
      templateId: ResumeRecord["templateId"];
      themeConfig: ResumeRecord["themeConfig"];
      sectionConfig: ResumeRecord["sectionConfig"];
      content: ResumeRecord["content"];
      targetJob: ResumeRecord["targetJob"];
    }>,
    options?: { keepalive?: boolean }
  ) => Promise<PersistResult>;
  checkPrintDialogQuota: (
    templateId: ResumeRecord["templateId"]
  ) => { ok: true } | { ok: false; reason: "pro_template" | "print_quota" };
  consumePrintDialogQuota: (
    templateId: ResumeRecord["templateId"]
  ) => Promise<
    { ok: true } | { ok: false; reason: "pro_template" | "print_quota" | "error"; error?: string }
  >;
}) {
  const [draft, setDraft] = useState<ResumeRecord>(liveResume);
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
  const draftVersionRef = useRef(0);
  const savedVersionRef = useRef(0);
  const inFlightRef = useRef(false);
  const latestDraftRef = useRef<{ version: number; snapshot: ResumeRecord }>({
    version: 0,
    snapshot: liveResume,
  });
  const onPersistRef = useRef(onPersist);

  useEffect(() => {
    onPersistRef.current = onPersist;
  }, [onPersist]);

  // Apply external Neon Realtime updates only when no local edit or save is in flight
  useEffect(() => {
    if (
      !inFlightRef.current &&
      latestDraftRef.current.version === savedVersionRef.current &&
      liveResume.updatedAt !== draft.updatedAt
    ) {
      latestDraftRef.current = {
        version: savedVersionRef.current,
        snapshot: liveResume,
      };
      setDraft(liveResume);
    }
  }, [liveResume, draft.updatedAt]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const persistSnapshot = (
    snapshot: ResumeRecord,
    options?: { keepalive?: boolean }
  ): Promise<PersistResult> =>
    onPersistRef.current(
      {
        title: snapshot.title,
        templateId: snapshot.templateId,
        themeConfig: snapshot.themeConfig,
        sectionConfig: snapshot.sectionConfig,
        content: snapshot.content,
        targetJob: snapshot.targetJob,
      },
      options
    );

  // Single-flight serialized save queue: prevents out-of-order overwrites and premature "saved" status
  const drainSaveQueue = async (notifyOnSuccess = false) => {
    if (inFlightRef.current) return;
    if (latestDraftRef.current.version <= savedVersionRef.current) {
      setSaveStatus("saved");
      return;
    }

    inFlightRef.current = true;
    try {
      while (latestDraftRef.current.version > savedVersionRef.current) {
        const target = latestDraftRef.current;
        setSaveStatus("saving");
        const result = await persistSnapshot(target.snapshot);
        if (!result.ok) {
          setSaveError(result.error);
          setSaveStatus("error");
          return;
        }
        savedVersionRef.current = Math.max(savedVersionRef.current, target.version);
      }

      setSaveError(null);
      setSaveStatus("saved");
      if (notifyOnSuccess) {
        showToast("Changes saved.");
      }
    } finally {
      inFlightRef.current = false;
      // If another edit arrived right before exiting, drain once more
      if (
        latestDraftRef.current.version > savedVersionRef.current &&
        saveTimerRef.current === null
      ) {
        void drainSaveQueue(false);
      }
    }
  };

  // Debounced auto-save (~850ms per plan.md Section 1.3)
  const mutateDraft = (updater: (prev: ResumeRecord) => ResumeRecord) => {
    if (readOnly) return;
    setDraft((prev) => {
      const next = updater(prev);
      const nextVersion = draftVersionRef.current + 1;
      draftVersionRef.current = nextVersion;
      latestDraftRef.current = { version: nextVersion, snapshot: next };
      setSaveStatus("saving");

      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        void drainSaveQueue(false);
      }, 850);
      return next;
    });
  };

  const handleRetrySave = async () => {
    if (readOnly) return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (latestDraftRef.current.version <= savedVersionRef.current) {
      const nextVersion = draftVersionRef.current + 1;
      draftVersionRef.current = nextVersion;
      latestDraftRef.current = { version: nextVersion, snapshot: draft };
    }
    await drainSaveQueue(true);
  };

  useEffect(() => {
    const flushOnLeave = () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (latestDraftRef.current.version > savedVersionRef.current) {
        const target = latestDraftRef.current;
        savedVersionRef.current = target.version;
        void persistSnapshot(target.snapshot, { keepalive: true });
      }
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (
        inFlightRef.current ||
        latestDraftRef.current.version > savedVersionRef.current
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener("pagehide", flushOnLeave);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("pagehide", flushOnLeave);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      flushOnLeave();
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
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`editor-section-${section}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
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

  const handleExportPdf = async () => {
    if (exportingPdf) return;
    const preCheck = checkPrintDialogQuota(draft.templateId);
    if (!preCheck.ok) {
      setUpgradeReason(preCheck.reason);
      return;
    }

    setExportingPdf(true);
    const consumed = await consumePrintDialogQuota(draft.templateId);
    setExportingPdf(false);

    if (!consumed.ok) {
      if (consumed.reason === "error") {
        showToast(consumed.error ?? "Unable to check export quota.");
        return;
      }
      setUpgradeReason(consumed.reason);
      return;
    }

    showToast("Print dialog opened — choose 'Save as PDF' to save your resume.");
    window.print();
  };

  const hasDowngradedProTemplate =
    userPlan === "free" &&
    !(PRICING.free.limits.templates as readonly string[]).includes(
      draft.templateId
    );

  const zoomOverride =
    zoomMode === "fit" ? null : zoomMode === "75" ? 0.75 : 1.0;

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-90px)] lg:overflow-hidden print:h-auto print:overflow-visible">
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
              {saveError ?? "Unable to save changes. Please retry."}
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
              READ-ONLY RESUME (FREE PLAN) &mdash; REQUEST FREE PRO TO EDIT MULTIPLE RESUMES
            </span>
          </p>
          <button
            type="button"
            onClick={() => setUpgradeReason("read_only_resume")}
            className="bg-[#F5F5F2] px-3 py-1 font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase"
          >
            {proRequestStatus === "pending"
              ? "PRO REQUEST PENDING"
              : "REQUEST FREE PRO"}
          </button>
        </div>
      )}

      {!readOnly && hasDowngradedProTemplate && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#0E0E0E]/15 bg-[#EFEFEB] px-5 py-2.5 text-[#0E0E0E]">
          <p className="font-mono text-[10px] tracking-[0.1em] uppercase">
            THIS RESUME USES THE <strong>{draft.templateId.toUpperCase()}</strong> PRO
            TEMPLATE. SWITCH TO STANDARD OR REQUEST FREE PRO TO EXPORT PDF.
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
              REQUEST PRO
            </button>
          </div>
        </div>
      )}

      {/* MAIN SPLIT-SCREEN WORKSPACE */}
      <div className="no-print mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 lg:overflow-hidden">
        {/* LEFT PANE: Structured 6-Section Editor */}
        <div
          className={`w-full overflow-y-auto bg-[#F5F5F2] p-3.5 sm:p-5 lg:block lg:h-full lg:w-[460px] lg:shrink-0 lg:border-r lg:border-[#0E0E0E]/12 xl:w-[510px] ${
            mobileTab === "edit" ? "block" : "hidden"
          }`}
        >
          <div className="space-y-3.5 pb-24 lg:pb-12">
            {/* 1. Pinned Contact Info Section */}
            <section
              id="editor-section-contact"
              className="scroll-mt-24 border border-[#0E0E0E]/18 bg-[#FDFDFB]"
            >
              <button
                type="button"
                onClick={() => toggleSectionOpen("contact")}
                className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left sm:px-4"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-2.5">
                  <span className="font-mono text-[9.5px] text-[#767670]">00</span>
                  <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase">
                    CONTACT INFO
                  </span>
                  <span className="border border-[#0E0E0E]/15 bg-[#EFEFEB] px-1.5 py-0.5 font-mono text-[8.5px] text-[#52524E] uppercase">
                    PINNED
                  </span>
                </div>
                <span className="shrink-0">
                  {openSections.contact ? <ChevronUpIcon /> : <ChevronDownIcon />}
                </span>
              </button>

              {openSections.contact && (
                <div className="border-t border-[#0E0E0E]/10 p-3.5 sm:p-4">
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
                  className={`scroll-mt-24 border transition-opacity ${
                    sec.visible
                      ? "border-[#0E0E0E]/18 bg-[#FDFDFB]"
                      : "border-dashed border-[#0E0E0E]/20 bg-[#EFEFEB]/70 opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3">
                    <button
                      type="button"
                      onClick={() => toggleSectionOpen(sec.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left sm:gap-2.5"
                    >
                      <span className="shrink-0 font-mono text-[9.5px] text-[#767670]">
                        0{idx + 1}
                      </span>
                      <span className="truncate font-mono text-[11px] font-bold tracking-[0.12em] text-[#0E0E0E] uppercase sm:tracking-[0.14em]">
                        {SECTION_LABELS[sec.id]}
                      </span>
                      {!sec.visible && (
                        <span className="shrink-0 font-mono text-[8.5px] tracking-[0.1em] text-[#767670] uppercase">
                          (HIDDEN)
                        </span>
                      )}
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={readOnly || idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Move section up"
                        aria-label={`Move ${SECTION_LABELS[sec.id]} up`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#0E0E0E]/15 text-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-30 sm:h-7 sm:w-7"
                      >
                        <ChevronUpIcon className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={readOnly || idx === draft.sectionConfig.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Move section down"
                        aria-label={`Move ${SECTION_LABELS[sec.id]} down`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#0E0E0E]/15 text-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-30 sm:h-7 sm:w-7"
                      >
                        <ChevronDownIcon className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={readOnly}
                        onClick={() => toggleSectionVisibility(sec.id)}
                        title={sec.visible ? "Hide section" : "Show section"}
                        aria-label={sec.visible ? `Hide ${SECTION_LABELS[sec.id]}` : `Show ${SECTION_LABELS[sec.id]}`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-[#0E0E0E]/15 text-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-30 sm:h-7 sm:w-7"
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
                    <div className="border-t border-[#0E0E0E]/10 p-3.5 sm:p-4">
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
          className={`min-h-0 flex-1 flex-col overflow-hidden bg-[#EAEAE6] lg:flex lg:h-full ${
            mobileTab === "preview" ? "flex" : "hidden"
          }`}
        >
          {/* Preview Sub-toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#0E0E0E]/10 bg-[#EAEAE6] px-3.5 py-2.5 sm:px-5">
            <span className="font-mono text-[9.5px] tracking-[0.12em] text-[#52524E] uppercase sm:tracking-[0.14em]">
              <span className="hidden sm:inline">LIVE PREVIEW &bull; </span>
              {draft.templateId} &bull;{" "}
              {draft.themeConfig.pageSize === "LETTER" ? "US LETTER" : "A4"}
            </span>
            <div className="flex items-center gap-1 border border-[#0E0E0E]/20 bg-[#FDFDFB] p-0.5">
              {(["fit", "75", "100"] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoomMode(z)}
                  className={`px-2.5 py-1 font-mono text-[9px] uppercase sm:px-2 sm:py-0.5 ${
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

          <div className="min-h-0 flex-1 overflow-auto p-3 pb-24 sm:p-8 lg:pb-8">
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
          className={`w-full bg-[#FDFDFB] lg:h-full lg:w-[340px] lg:shrink-0 lg:overflow-hidden lg:border-l lg:border-[#0E0E0E]/15 xl:w-[370px] ${
            mobileTab === "ats"
              ? "block"
              : atsOpenDesktop
                ? "hidden lg:block"
                : "hidden"
          }`}
        >
          <AtsJdPanel
            resumeId={draft.id}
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

      {/* Persistent Mobile / Tablet Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Editor views"
        className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[#0E0E0E]/20 bg-[#FDFDFB]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_-12px_rgba(14,14,14,0.2)] backdrop-blur-md lg:hidden"
      >
        {(
          [
            { id: "edit", label: "EDIT", Icon: EditPencilIcon },
            { id: "preview", label: "PREVIEW", Icon: EyeIcon },
            { id: "ats", label: `ATS (${ats.totalScore})`, Icon: ScanTargetIcon },
          ] as Array<{
            id: MobileTab;
            label: string;
            Icon: typeof EditPencilIcon;
          }>
        ).map(({ id, label, Icon }) => {
          const active = mobileTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setMobileTab(id)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 font-mono text-[9.5px] font-semibold tracking-[0.14em] uppercase transition-colors ${
                active
                  ? "bg-[#0E0E0E] text-[#F5F5F2]"
                  : "text-[#52524E] hover:bg-[#EFEFEB] hover:text-[#0E0E0E]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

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
          className="no-print fixed inset-x-3 bottom-16 z-50 border border-[#0E0E0E] bg-[#0E0E0E] px-4 py-3 text-center font-mono text-[10px] tracking-[0.12em] text-[#F5F5F2] uppercase shadow-2xl sm:inset-x-auto sm:right-5 sm:max-w-md sm:text-left sm:text-[10.5px] lg:bottom-5"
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
