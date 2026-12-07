"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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

function getCurrentUtcMonth(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function normalizeUsageForMonth(
  usage: Partial<UsageCounters> & { pdfExportsThisMonth?: number },
  currentMonth: string
): UsageCounters {
  if (usage.monthUtc !== currentMonth) {
    return {
      monthUtc: currentMonth,
      aiUsesThisMonth: 0,
      printDialogOpensThisMonth: 0,
    };
  }
  return {
    monthUtc: currentMonth,
    aiUsesThisMonth: usage.aiUsesThisMonth ?? 0,
    printDialogOpensThisMonth:
      usage.printDialogOpensThisMonth ?? usage.pdfExportsThisMonth ?? 0,
  };
}

function parseStoredWorkspace(
  raw: string | null,
  currentMonth: string
): PersistedWorkspace | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PersistedWorkspace & {
      usage?: Partial<UsageCounters> & { pdfExportsThisMonth?: number };
    };
    if (parsed && parsed.user && Array.isArray(parsed.resumes) && parsed.usage) {
      return {
        ...parsed,
        usage: normalizeUsageForMonth(parsed.usage, currentMonth),
      };
    }
  } catch {
    // Ignore malformed localStorage
  }
  return null;
}

function getDefaultWorkspace(monthUtc = ""): PersistedWorkspace {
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
      monthUtc,
      aiUsesThisMonth: 3,
      printDialogOpensThisMonth: 0,
    },
  };
}

export type EntitlementBlockReason =
  | "resume_limit"
  | "pro_template"
  | "ai_quota"
  | "print_quota"
  | "read_only_resume";

export type PersistResult = { ok: true } | { ok: false; error: string };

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
  remainingPrintDialogOpens: number;
  createResume: (options: {
    title: string;
    mode: "starter" | "blank";
    templateId?: TemplateId;
  }) =>
    | { ok: true; resume: ResumeRecord }
    | { ok: false; reason: EntitlementBlockReason }
    | { ok: false; reason: "storage_error"; error: string };
  duplicateResume: (
    id: string,
    options?: { keepTargetJob?: boolean }
  ) =>
    | { ok: true; resume: ResumeRecord }
    | { ok: false; reason: EntitlementBlockReason }
    | { ok: false; reason: "storage_error"; error: string };
  deleteResume: (id: string) => PersistResult;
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
  ) => PersistResult;
  consumeAiQuota: () => { ok: true } | { ok: false; reason: "ai_quota" };
  checkPrintDialogQuota: (
    templateId: TemplateId
  ) => { ok: true } | { ok: false; reason: "pro_template" | "print_quota" };
  consumePrintDialogQuota: (
    templateId: TemplateId
  ) => { ok: true } | { ok: false; reason: "pro_template" | "print_quota" };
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
  const stateRef = useRef<PersistedWorkspace>(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const readLatestWorkspace = useCallback((currentMonth: string): PersistedWorkspace => {
    try {
      const fromStorage = parseStoredWorkspace(
        window.localStorage.getItem(STORAGE_KEY),
        currentMonth
      );
      if (fromStorage) return fromStorage;
    } catch {
      // Ignore storage read errors
    }
    const fallback = stateRef.current;
    return {
      ...fallback,
      usage: normalizeUsageForMonth(fallback.usage, currentMonth),
    };
  }, []);

  const writeWorkspace = useCallback((next: PersistedWorkspace): PersistResult => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      const error =
        err instanceof DOMException && err.name === "QuotaExceededError"
          ? "Browser storage is full. Free up space and retry saving."
          : "Unable to save changes to browser storage. Check storage access and retry.";
      return { ok: false, error };
    }
    stateRef.current = next;
    setState(next);
    return { ok: true };
  }, []);

  const commitWorkspaceUpdate = useCallback(
    (updater: (latest: PersistedWorkspace) => PersistedWorkspace): PersistResult => {
      const currentMonth = getCurrentUtcMonth();
      const latest = readLatestWorkspace(currentMonth);
      const next = updater(latest);
      return writeWorkspace(next);
    },
    [readLatestWorkspace, writeWorkspace]
  );

  // Hydrate cleanly from localStorage once on mount and reset expired UTC month counters
  useEffect(() => {
    const currentMonth = getCurrentUtcMonth();
    let stored: PersistedWorkspace | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      stored = parseStoredWorkspace(raw, currentMonth);
      if (stored) {
        const serialized = JSON.stringify(stored);
        if (raw !== serialized) {
          window.localStorage.setItem(STORAGE_KEY, serialized);
        }
      }
    } catch {
      // Ignore malformed localStorage
    }

    if (stored) {
      const hydratedState = stored;
      queueMicrotask(() => {
        stateRef.current = hydratedState;
        setState(hydratedState);
        setHydrated(true);
      });
      return;
    }

    const seeded = getDefaultWorkspace(currentMonth);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    } catch {
      // Ignore storage quota errors
    }
    queueMicrotask(() => {
      stateRef.current = seeded;
      setState(seeded);
      setHydrated(true);
    });
  }, []);

  // Reload workspace immediately when another tab saves changes
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      const currentMonth = getCurrentUtcMonth();
      const synced =
        parseStoredWorkspace(event.newValue, currentMonth) ??
        getDefaultWorkspace(currentMonth);
      stateRef.current = synced;
      setState(synced);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Detect UTC month rollover while workspace stays open without touching other tabs' saves
  useEffect(() => {
    if (!hydrated) return;

    const syncUtcMonth = () => {
      const currentMonth = getCurrentUtcMonth();
      let raw: string | null = null;
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        // Ignore storage read errors
      }
      const latest = readLatestWorkspace(currentMonth);
      if (stateRef.current.usage.monthUtc !== currentMonth) {
        writeWorkspace(latest);
        return;
      }
      if (raw && raw !== JSON.stringify(latest)) {
        writeWorkspace(latest);
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncUtcMonth();
      }
    };

    const intervalId = window.setInterval(syncUtcMonth, 60_000);
    window.addEventListener("focus", syncUtcMonth);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", syncUtcMonth);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [hydrated, readLatestWorkspace, writeWorkspace]);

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

  const remainingPrintDialogOpens =
    state.user.plan === "pro"
      ? Infinity
      : Math.max(
          0,
          PRICING.free.limits.printDialogOpensPerMonth -
            state.usage.printDialogOpensThisMonth
        );

  const createResume = useCallback(
    (options: {
      title: string;
      mode: "starter" | "blank";
      templateId?: TemplateId;
    }):
      | { ok: true; resume: ResumeRecord }
      | { ok: false; reason: EntitlementBlockReason }
      | { ok: false; reason: "storage_error"; error: string } => {
      const latest = readLatestWorkspace(getCurrentUtcMonth());
      if (
        latest.user.plan === "free" &&
        latest.resumes.length >= PRICING.free.limits.maxResumes
      ) {
        stateRef.current = latest;
        setState(latest);
        return { ok: false, reason: "resume_limit" };
      }

      const desiredTemplate = options.templateId ?? "standard";
      if (latest.user.plan === "free" && desiredTemplate !== "standard") {
        stateRef.current = latest;
        setState(latest);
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

      const persisted = writeWorkspace({
        ...latest,
        resumes: [newResume, ...latest.resumes],
      });
      if (!persisted.ok) {
        return { ok: false, reason: "storage_error", error: persisted.error };
      }

      return { ok: true, resume: newResume };
    },
    [readLatestWorkspace, writeWorkspace]
  );

  const duplicateResume = useCallback(
    (
      id: string,
      options?: { keepTargetJob?: boolean }
    ):
      | { ok: true; resume: ResumeRecord }
      | { ok: false; reason: EntitlementBlockReason }
      | { ok: false; reason: "storage_error"; error: string } => {
      const latest = readLatestWorkspace(getCurrentUtcMonth());
      if (
        latest.user.plan === "free" &&
        latest.resumes.length >= PRICING.free.limits.maxResumes
      ) {
        stateRef.current = latest;
        setState(latest);
        return { ok: false, reason: "resume_limit" };
      }

      const source = latest.resumes.find((r) => r.id === id);
      if (!source) {
        stateRef.current = latest;
        setState(latest);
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

      const persisted = writeWorkspace({
        ...latest,
        resumes: [cloned, ...latest.resumes],
      });
      if (!persisted.ok) {
        return { ok: false, reason: "storage_error", error: persisted.error };
      }

      return { ok: true, resume: cloned };
    },
    [readLatestWorkspace, writeWorkspace]
  );

  const deleteResume = useCallback(
    (id: string): PersistResult => {
      return commitWorkspaceUpdate((latest) => ({
        ...latest,
        resumes: latest.resumes.filter((r) => r.id !== id),
      }));
    },
    [commitWorkspaceUpdate]
  );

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
    ): PersistResult => {
      const now = new Date().toISOString();
      return commitWorkspaceUpdate((latest) => ({
        ...latest,
        resumes: latest.resumes.map((r) =>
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
    [commitWorkspaceUpdate]
  );

  const consumeAiQuota = useCallback(():
    | { ok: true }
    | { ok: false; reason: "ai_quota" } => {
    const latest = readLatestWorkspace(getCurrentUtcMonth());
    if (
      latest.user.plan === "free" &&
      latest.usage.aiUsesThisMonth >= PRICING.free.limits.aiUsesPerMonth
    ) {
      stateRef.current = latest;
      setState(latest);
      return { ok: false, reason: "ai_quota" };
    }
    writeWorkspace({
      ...latest,
      usage: {
        ...latest.usage,
        aiUsesThisMonth: latest.usage.aiUsesThisMonth + 1,
      },
    });
    return { ok: true };
  }, [readLatestWorkspace, writeWorkspace]);

  const checkPrintDialogQuota = useCallback(
    (
      templateId: TemplateId
    ): { ok: true } | { ok: false; reason: "pro_template" | "print_quota" } => {
      const currentMonth = getCurrentUtcMonth();
      const latest = readLatestWorkspace(currentMonth);
      if (stateRef.current.usage.monthUtc !== currentMonth) {
        writeWorkspace(latest);
      } else {
        stateRef.current = latest;
        setState(latest);
      }
      if (latest.user.plan === "free" && templateId !== "standard") {
        return { ok: false, reason: "pro_template" };
      }
      if (
        latest.user.plan === "free" &&
        latest.usage.printDialogOpensThisMonth >=
          PRICING.free.limits.printDialogOpensPerMonth
      ) {
        return { ok: false, reason: "print_quota" };
      }
      return { ok: true };
    },
    [readLatestWorkspace, writeWorkspace]
  );

  const consumePrintDialogQuota = useCallback(
    (
      templateId: TemplateId
    ): { ok: true } | { ok: false; reason: "pro_template" | "print_quota" } => {
      const currentMonth = getCurrentUtcMonth();
      const latest = readLatestWorkspace(currentMonth);
      if (latest.user.plan === "free" && templateId !== "standard") {
        if (stateRef.current.usage.monthUtc !== currentMonth) {
          writeWorkspace(latest);
        } else {
          stateRef.current = latest;
          setState(latest);
        }
        return { ok: false, reason: "pro_template" };
      }
      if (
        latest.user.plan === "free" &&
        latest.usage.printDialogOpensThisMonth >=
          PRICING.free.limits.printDialogOpensPerMonth
      ) {
        stateRef.current = latest;
        setState(latest);
        return { ok: false, reason: "print_quota" };
      }
      writeWorkspace({
        ...latest,
        usage: {
          ...latest.usage,
          printDialogOpensThisMonth: latest.usage.printDialogOpensThisMonth + 1,
        },
      });
      return { ok: true };
    },
    [readLatestWorkspace, writeWorkspace]
  );

  const setPlan = useCallback(
    (plan: PlanTier) => {
      const nextRenewal = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      commitWorkspaceUpdate((latest) => ({
        ...latest,
        user: {
          ...latest.user,
          plan,
          subscriptionStatus: plan === "pro" ? "active" : "canceled",
          currentPeriodEnd: plan === "pro" ? nextRenewal : null,
        },
      }));
    },
    [commitWorkspaceUpdate]
  );

  const updateUserProfile = useCallback(
    (patch: Partial<Pick<UserProfileMock, "fullName" | "email">>) => {
      commitWorkspaceUpdate((latest) => ({
        ...latest,
        user: {
          ...latest.user,
          ...patch,
        },
      }));
    },
    [commitWorkspaceUpdate]
  );

  const resetDemoWorkspace = useCallback(() => {
    writeWorkspace(getDefaultWorkspace(getCurrentUtcMonth()));
  }, [writeWorkspace]);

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
      remainingPrintDialogOpens,
      createResume,
      duplicateResume,
      deleteResume,
      updateResume,
      consumeAiQuota,
      checkPrintDialogQuota,
      consumePrintDialogQuota,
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
      remainingPrintDialogOpens,
      createResume,
      duplicateResume,
      deleteResume,
      updateResume,
      consumeAiQuota,
      checkPrintDialogQuota,
      consumePrintDialogQuota,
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
