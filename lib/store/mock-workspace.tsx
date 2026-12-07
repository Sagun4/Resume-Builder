"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PRICING } from "@/lib/config/app";
import type { TemplateId, ThemeConfig } from "@/lib/templates/tokens";
import {
  createBlankResumeContent,
  createEmptyTargetJob,
  createSeedResumes,
  createStarterResumeContent,
  DEFAULT_SECTION_CONFIG,
  DEFAULT_THEME_CONFIG,
  type PlanTier,
  type ResumeContent,
  type ResumeRecord,
  type SectionConfigItem,
  type TargetJob,
  type UsageCounters,
  type UserProfileMock,
} from "@/lib/types/resume";

const STORAGE_KEY = "craftcv_mock_workspace_v1";

interface PersistedWorkspace {
  user: UserProfileMock;
  resumes: ResumeRecord[];
  usage: UsageCounters;
}

function getDefaultWorkspace(): PersistedWorkspace {
  return {
    user: {
      fullName: "Elena Vance",
      email: "elena.vance@domain.com",
      plan: "free",
      subscriptionStatus: "inactive",
      currentPeriodEnd: null,
    },
    resumes: createSeedResumes(),
    usage: {
      aiUsesThisMonth: 3,
      pdfExportsThisMonth: 0,
    },
  };
}

export type EntitlementBlockReason =
  | "resume_limit"
  | "pro_template"
  | "ai_quota"
  | "pdf_quota"
  | "read_only_resume";

export interface MockWorkspaceContextValue {
  hydrated: boolean;
  user: UserProfileMock;
  resumes: ResumeRecord[];
  usage: UsageCounters;
  editableResumeId: string | null;
  isResumeReadOnly: (id: string) => boolean;
  canCreateResume: boolean;
  canUseTemplate: (templateId: TemplateId) => boolean;
  remainingAiUses: number;
  remainingPdfExports: number;
  createResume: (options: {
    title: string;
    mode: "starter" | "blank";
    templateId?: TemplateId;
  }) => { ok: true; resume: ResumeRecord } | { ok: false; reason: EntitlementBlockReason };
  duplicateResume: (
    id: string,
    options?: { keepTargetJob?: boolean }
  ) => { ok: true; resume: ResumeRecord } | { ok: false; reason: EntitlementBlockReason };
  deleteResume: (id: string) => void;
  updateResume: (
    id: string,
    patch: Partial<{
      title: string;
      templateId: TemplateId;
      themeConfig: ThemeConfig;
      sectionConfig: SectionConfigItem[];
      content: ResumeContent;
      targetJob: TargetJob;
    }>
  ) => void;
  consumeAiQuota: () => { ok: true } | { ok: false; reason: "ai_quota" };
  consumePdfQuota: (
    templateId: TemplateId
  ) => { ok: true } | { ok: false; reason: "pro_template" | "pdf_quota" };
  setPlan: (plan: PlanTier) => void;
  updateUserProfile: (patch: Partial<Pick<UserProfileMock, "fullName" | "email">>) => void;
  resetDemoWorkspace: () => void;
}

const MockWorkspaceContext = createContext<MockWorkspaceContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function MockWorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedWorkspace>(() => getDefaultWorkspace());
  const [hydrated, setHydrated] = useState(false);

  // Hydrate cleanly from localStorage once on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedWorkspace;
        if (parsed && parsed.user && Array.isArray(parsed.resumes) && parsed.usage) {
          // Defer update to avoid synchronous setState-in-effect lint warnings
          queueMicrotask(() => {
            setState(parsed);
            setHydrated(true);
          });
          return;
        }
      }
    } catch {
      // Ignore malformed localStorage
    }
    queueMicrotask(() => setHydrated(true));
  }, []);

  // Persist changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Plan.md Section 5.4: On downgraded Free with >1 resumes, only the 1 most-recently-updated resume is editable
  const editableResumeId = useMemo(() => {
    if (state.user.plan === "pro" || state.resumes.length === 0) return null;
    const sorted = [...state.resumes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return sorted[0]?.id ?? null;
  }, [state.user.plan, state.resumes]);

  const isResumeReadOnly = useCallback(
    (id: string) => {
      if (state.user.plan === "pro") return false;
      if (state.resumes.length <= 1) return false;
      return editableResumeId !== null && id !== editableResumeId;
    },
    [state.user.plan, state.resumes.length, editableResumeId]
  );

  const canCreateResume =
    state.user.plan === "pro" || state.resumes.length < PRICING.free.limits.maxResumes;

  const canUseTemplate = useCallback(
    (templateId: TemplateId) => {
      if (state.user.plan === "pro") return true;
      return templateId === "standard";
    },
    [state.user.plan]
  );

  const remainingAiUses =
    state.user.plan === "pro"
      ? Infinity
      : Math.max(0, PRICING.free.limits.aiUsesPerMonth - state.usage.aiUsesThisMonth);

  const remainingPdfExports =
    state.user.plan === "pro"
      ? Infinity
      : Math.max(
          0,
          PRICING.free.limits.pdfDownloadsPerMonth - state.usage.pdfExportsThisMonth
        );

  const createResume = useCallback(
    (options: {
      title: string;
      mode: "starter" | "blank";
      templateId?: TemplateId;
    }): { ok: true; resume: ResumeRecord } | { ok: false; reason: EntitlementBlockReason } => {
      if (state.user.plan === "free" && state.resumes.length >= PRICING.free.limits.maxResumes) {
        return { ok: false, reason: "resume_limit" };
      }

      const desiredTemplate = options.templateId ?? "standard";
      if (state.user.plan === "free" && desiredTemplate !== "standard") {
        return { ok: false, reason: "pro_template" };
      }

      const now = new Date().toISOString();
      const newResume: ResumeRecord = {
        id: makeId("res"),
        title: options.title.trim() || "Untitled Resume",
        templateId: desiredTemplate,
        themeConfig: { ...DEFAULT_THEME_CONFIG },
        sectionConfig: DEFAULT_SECTION_CONFIG.map((s) => ({ ...s })),
        content:
          options.mode === "starter"
            ? createStarterResumeContent()
            : createBlankResumeContent(),
        targetJob: createEmptyTargetJob(),
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        resumes: [newResume, ...prev.resumes],
      }));

      return { ok: true, resume: newResume };
    },
    [state.user.plan, state.resumes.length]
  );

  const duplicateResume = useCallback(
    (
      id: string,
      options?: { keepTargetJob?: boolean }
    ): { ok: true; resume: ResumeRecord } | { ok: false; reason: EntitlementBlockReason } => {
      if (state.user.plan === "free" && state.resumes.length >= PRICING.free.limits.maxResumes) {
        return { ok: false, reason: "resume_limit" };
      }

      const source = state.resumes.find((r) => r.id === id);
      if (!source) {
        return { ok: false, reason: "resume_limit" };
      }

      const now = new Date().toISOString();
      const cloned: ResumeRecord = {
        ...JSON.parse(JSON.stringify(source)),
        id: makeId("res"),
        title: `${source.title} (Copy)`,
        targetJob: options?.keepTargetJob
          ? JSON.parse(JSON.stringify(source.targetJob))
          : createEmptyTargetJob(),
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        resumes: [cloned, ...prev.resumes],
      }));

      return { ok: true, resume: cloned };
    },
    [state.user.plan, state.resumes]
  );

  const deleteResume = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      resumes: prev.resumes.filter((r) => r.id !== id),
    }));
  }, []);

  const updateResume = useCallback(
    (
      id: string,
      patch: Partial<{
        title: string;
        templateId: TemplateId;
        themeConfig: ThemeConfig;
        sectionConfig: SectionConfigItem[];
        content: ResumeContent;
        targetJob: TargetJob;
      }>
    ) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        resumes: prev.resumes.map((r) =>
          r.id === id
            ? {
                ...r,
                ...patch,
                updatedAt: now,
              }
            : r
        ),
      }));
    },
    []
  );

  const consumeAiQuota = useCallback(():
    | { ok: true }
    | { ok: false; reason: "ai_quota" } => {
    if (
      state.user.plan === "free" &&
      state.usage.aiUsesThisMonth >= PRICING.free.limits.aiUsesPerMonth
    ) {
      return { ok: false, reason: "ai_quota" };
    }
    setState((prev) => ({
      ...prev,
      usage: {
        ...prev.usage,
        aiUsesThisMonth: prev.usage.aiUsesThisMonth + 1,
      },
    }));
    return { ok: true };
  }, [state.user.plan, state.usage.aiUsesThisMonth]);

  const consumePdfQuota = useCallback(
    (
      templateId: TemplateId
    ): { ok: true } | { ok: false; reason: "pro_template" | "pdf_quota" } => {
      if (state.user.plan === "free" && templateId !== "standard") {
        return { ok: false, reason: "pro_template" };
      }
      if (
        state.user.plan === "free" &&
        state.usage.pdfExportsThisMonth >= PRICING.free.limits.pdfDownloadsPerMonth
      ) {
        return { ok: false, reason: "pdf_quota" };
      }
      setState((prev) => ({
        ...prev,
        usage: {
          ...prev.usage,
          pdfExportsThisMonth: prev.usage.pdfExportsThisMonth + 1,
        },
      }));
      return { ok: true };
    },
    [state.user.plan, state.usage.pdfExportsThisMonth]
  );

  const setPlan = useCallback((plan: PlanTier) => {
    const nextRenewal = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        plan,
        subscriptionStatus: plan === "pro" ? "active" : "canceled",
        currentPeriodEnd: plan === "pro" ? nextRenewal : null,
      },
    }));
  }, []);

  const updateUserProfile = useCallback(
    (patch: Partial<Pick<UserProfileMock, "fullName" | "email">>) => {
      setState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          ...patch,
        },
      }));
    },
    []
  );

  const resetDemoWorkspace = useCallback(() => {
    const fresh = getDefaultWorkspace();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<MockWorkspaceContextValue>(
    () => ({
      hydrated,
      user: state.user,
      resumes: state.resumes,
      usage: state.usage,
      editableResumeId,
      isResumeReadOnly,
      canCreateResume,
      canUseTemplate,
      remainingAiUses,
      remainingPdfExports,
      createResume,
      duplicateResume,
      deleteResume,
      updateResume,
      consumeAiQuota,
      consumePdfQuota,
      setPlan,
      updateUserProfile,
      resetDemoWorkspace,
    }),
    [
      hydrated,
      state,
      editableResumeId,
      isResumeReadOnly,
      canCreateResume,
      canUseTemplate,
      remainingAiUses,
      remainingPdfExports,
      createResume,
      duplicateResume,
      deleteResume,
      updateResume,
      consumeAiQuota,
      consumePdfQuota,
      setPlan,
      updateUserProfile,
      resetDemoWorkspace,
    ]
  );

  return (
    <MockWorkspaceContext.Provider value={value}>
      {children}
    </MockWorkspaceContext.Provider>
  );
}

export function useMockWorkspace(): MockWorkspaceContextValue {
  const ctx = useContext(MockWorkspaceContext);
  if (!ctx) {
    throw new Error("useMockWorkspace must be used within MockWorkspaceProvider");
  }
  return ctx;
}
