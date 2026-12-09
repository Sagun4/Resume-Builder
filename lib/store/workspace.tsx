"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { SealedLiveQuery } from "@neon/realtime/client";
import { useLiveQuery } from "@neon/realtime-react";
import { authClient } from "@/lib/auth/client";
import { PRICING } from "@/lib/config/app";
import {
  computeUsageCounters,
  getCurrentUtcMonth,
  mapResumeRowToRecord,
  mapUserProfileRow,
} from "@/lib/db/mappers";
import type {
  ResumeRow,
  UsageEventRow,
  UserProfileRow,
} from "@/lib/db/schema";
import type { TemplateId, ThemeConfig } from "@/lib/templates/tokens";
import type {
  AdminUserSummary,
  AtsResult,
  ResumeContent,
  ResumeRecord,
  SectionConfigItem,
  TargetJob,
  UsageCounters,
  UserProfileMock,
} from "@/lib/types/resume";

export type EntitlementBlockReason =
  | "resume_limit"
  | "pro_template"
  | "ai_quota"
  | "print_quota"
  | "read_only_resume";

export type PersistResult = { ok: true } | { ok: false; error: string };

export type RealtimeSyncStatus = "live" | "connecting" | "stale" | "error";

const KEEPALIVE_MAX_BYTES = 56 * 1024;

export interface WorkspaceBootstrapProps {
  monthUtc: string;
  initialProfiles: UserProfileRow[];
  sealedProfile: SealedLiveQuery<UserProfileRow>;
  initialResumes: ResumeRow[];
  sealedResumes: SealedLiveQuery<ResumeRow>;
  initialUsageEvents: UsageEventRow[];
  sealedUsageEvents: SealedLiveQuery<UsageEventRow>;
}

export interface WorkspaceContextValue {
  hydrated: boolean;
  userId: string;
  user: UserProfileMock;
  isAdmin: boolean;
  adminUsers: AdminUserSummary[];
  adminUsersLoaded: boolean;
  setAdminUsers: Dispatch<SetStateAction<AdminUserSummary[]>>;
  refreshAdminUsers: () => Promise<
    { ok: true } | { ok: false; status: number; error: string }
  >;
  resumes: ResumeRecord[];
  usage: UsageCounters;
  realtimeStatus: RealtimeSyncStatus;
  realtimeError: string | null;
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
  }) => Promise<
    | { ok: true; resume: ResumeRecord }
    | { ok: false; reason: EntitlementBlockReason }
    | { ok: false; reason: "storage_error"; error: string }
  >;
  duplicateResume: (
    id: string,
    options?: { keepTargetJob?: boolean }
  ) => Promise<
    | { ok: true; resume: ResumeRecord }
    | { ok: false; reason: EntitlementBlockReason }
    | { ok: false; reason: "storage_error"; error: string }
  >;
  deleteResume: (id: string) => Promise<PersistResult>;
  updateResume: (
    id: string,
    patch: Partial<{
      title: string;
      templateId: TemplateId;
      themeConfig: ThemeConfig;
      sectionConfig: SectionConfigItem[];
      content: ResumeContent;
      targetJob: TargetJob;
    }>,
    options?: { keepalive?: boolean }
  ) => Promise<PersistResult>;
  generateAiBullets: (input: {
    role: string;
    company: string;
    rawNotes: string;
    targetJobTitle?: string;
    mode: "generate" | "rewrite";
  }) => Promise<
    | { ok: true; suggestions: string[] }
    | { ok: false; reason: "ai_quota" | "error"; error?: string }
  >;
  generateAiSummary: (input: {
    content: ResumeContent;
    targetRole?: string;
  }) => Promise<
    | { ok: true; summary: string }
    | { ok: false; reason: "ai_quota" | "error"; error?: string }
  >;
  extractAiKeywords: (input: {
    jobTitle: string;
    description: string;
    resumeId?: string;
  }) => Promise<
    | { ok: true; keywords: string[]; extractedAt: string }
    | { ok: false; reason: "ai_quota" | "error"; error?: string }
  >;
  runAtsAudit: (
    resumeId: string
  ) => Promise<{ ok: true; ats: AtsResult } | { ok: false; error: string }>;
  checkPrintDialogQuota: (
    templateId: TemplateId
  ) => { ok: true } | { ok: false; reason: "pro_template" | "print_quota" };
  consumePrintDialogQuota: (
    templateId: TemplateId,
    resumeId?: string
  ) => Promise<
    | { ok: true }
    | { ok: false; reason: "pro_template" | "print_quota" | "error"; error?: string }
  >;
  updateUserProfile: (patch: { fullName: string }) => Promise<PersistResult>;
  requestProAccess: (note?: string) => Promise<PersistResult>;
  cancelProRequest: () => Promise<PersistResult>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<PersistResult>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function fullPageNavigate(path: string) {
  window.location.assign(new URL(path, window.location.origin).toString());
}

interface WorkspaceProviderProps {
  userId: string;
  sessionEmail: string;
  sessionName: string;
  isEnvOrAuthAdmin: boolean;
  initialAdminUsers: AdminUserSummary[] | null;
  assistantFunctionUrl: string;
  bootstrap: WorkspaceBootstrapProps;
  children: ReactNode;
}

export function WorkspaceProvider({
  userId,
  sessionEmail,
  sessionName,
  isEnvOrAuthAdmin,
  initialAdminUsers,
  assistantFunctionUrl,
  bootstrap,
  children,
}: WorkspaceProviderProps) {
  // Keep initial sealed queries stable across Next.js server re-renders; renewals go through refreshQuery
  const [sealedProfile] = useState(bootstrap.sealedProfile);
  const [sealedResumes] = useState(bootstrap.sealedResumes);

  // Track current UTC month so long-lived tabs roll over counters and Realtime usage queries cleanly
  const [activeMonthUtc, setActiveMonthUtc] = useState(bootstrap.monthUtc);
  const [usageSubState, setUsageSubState] = useState<{
    monthUtc: string;
    sealedQuery: SealedLiveQuery<UsageEventRow>;
  }>(() => ({
    monthUtc: bootstrap.monthUtc,
    sealedQuery: bootstrap.sealedUsageEvents,
  }));

  // Server-confirmed fallback cache so mutations remain visible immediately if Realtime is unavailable
  const [fallbackResumesById, setFallbackResumesById] = useState<
    Record<string, ResumeRecord>
  >({});
  const [deletedResumeIds, setDeletedResumeIds] = useState<string[]>([]);
  const [fallbackProfile, setFallbackProfile] = useState<{
    profile: UserProfileMock;
    updatedAtMs: number;
  } | null>(null);
  const [adminUsersState, setAdminUsersState] = useState<AdminUserSummary[]>(
    () => initialAdminUsers ?? []
  );
  const [adminUsersLoaded, setAdminUsersLoaded] = useState<boolean>(
    () => initialAdminUsers !== null
  );

  const signedOutRef = useRef(false);

  const renewQuery = useCallback(
    async <TRow,>(
      kind: "profile" | "resumes" | "usage",
      monthUtcOverride?: string
    ): Promise<SealedLiveQuery<TRow>> => {
      if (signedOutRef.current) {
        throw new Error("Signed out");
      }

      const res = await fetch("/api/realtime/seal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          userId,
          ...(kind === "usage"
            ? { monthUtc: monthUtcOverride ?? bootstrap.monthUtc }
            : {}),
        }),
      });

      if (res.status === 401) {
        signedOutRef.current = true;
        window.location.reload();
        throw new Error("Signed out");
      }

      if (!res.ok) {
        throw new Error(`Could not renew live ${kind} query (${res.status})`);
      }

      return (await res.json()) as SealedLiveQuery<TRow>;
    },
    [userId, bootstrap.monthUtc]
  );

  // Detect UTC month boundary while workspace remains open
  useEffect(() => {
    const checkRollover = () => {
      const current = getCurrentUtcMonth();
      setActiveMonthUtc((prev) => (prev === current ? prev : current));
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        checkRollover();
      }
    };

    const intervalId = window.setInterval(checkRollover, 60_000);
    window.addEventListener("focus", checkRollover);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", checkRollover);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Re-seal the live usage query when activeMonthUtc advances past the subscribed month
  useEffect(() => {
    if (activeMonthUtc === usageSubState.monthUtc) return;
    let cancelled = false;

    void renewQuery<UsageEventRow>("usage", activeMonthUtc)
      .then((sealedQuery) => {
        if (!cancelled) {
          setUsageSubState({ monthUtc: activeMonthUtc, sealedQuery });
        }
      })
      .catch(() => {
        // Retry naturally on next visibility/focus or mount
      });

    return () => {
      cancelled = true;
    };
  }, [activeMonthUtc, usageSubState.monthUtc, renewQuery]);

  const refreshProfile = useCallback(
    () => renewQuery<UserProfileRow>("profile"),
    [renewQuery]
  );
  const refreshResumes = useCallback(
    () => renewQuery<ResumeRow>("resumes"),
    [renewQuery]
  );
  // Always renew with the exact monthUtc sealed into usageSubState to keep fingerprints matching
  const refreshUsage = useCallback(
    () => renewQuery<UsageEventRow>("usage", usageSubState.monthUtc),
    [renewQuery, usageSubState.monthUtc]
  );

  const profileLive = useLiveQuery(sealedProfile, {
    initialData: bootstrap.initialProfiles,
    refreshQuery: refreshProfile,
  });

  const resumesLive = useLiveQuery(sealedResumes, {
    initialData: bootstrap.initialResumes,
    refreshQuery: refreshResumes,
  });

  const usageLive = useLiveQuery(usageSubState.sealedQuery, {
    initialData:
      usageSubState.monthUtc === bootstrap.monthUtc
        ? bootstrap.initialUsageEvents
        : undefined,
    refreshQuery: refreshUsage,
  });

  const realtimeStatus: RealtimeSyncStatus = useMemo(() => {
    const statuses = [profileLive.status, resumesLive.status, usageLive.status];
    if (statuses.some((s) => s === "error")) return "error";
    if (statuses.every((s) => s === "live")) return "live";
    if (statuses.some((s) => s === "stale")) return "stale";
    return "connecting";
  }, [profileLive.status, resumesLive.status, usageLive.status]);

  const realtimeError =
    profileLive.error?.message ??
    resumesLive.error?.message ??
    usageLive.error?.message ??
    null;

  const user = useMemo(() => {
    const liveRow = (profileLive.data ?? bootstrap.initialProfiles)[0];
    const mapped = mapUserProfileRow(liveRow, {
      fullName: sessionName || sessionEmail,
      email: sessionEmail,
    });
    if (!fallbackProfile) return mapped;
    const liveUpdatedMs = liveRow?.updated_at
      ? new Date(liveRow.updated_at).getTime()
      : 0;
    if (liveUpdatedMs >= fallbackProfile.updatedAtMs) {
      return mapped;
    }
    return fallbackProfile.profile;
  }, [
    profileLive.data,
    bootstrap.initialProfiles,
    sessionName,
    sessionEmail,
    fallbackProfile,
  ]);

  const isAdmin = isEnvOrAuthAdmin || user.role === "admin";
  const adminUsers = useMemo(
    () => (isAdmin ? adminUsersState : []),
    [isAdmin, adminUsersState]
  );

  const refreshAdminUsers = useCallback(async (): Promise<
    { ok: true } | { ok: false; status: number; error: string }
  > => {
    try {
      const res = await fetch("/api/admin/pro-requests", {
        cache: "no-store",
      });
      const payload = (await res.json().catch(() => ({}))) as {
        users?: AdminUserSummary[];
        error?: string;
      };

      if (res.status === 401) {
        fullPageNavigate("/sign-in");
        return { ok: false, status: 401, error: "Session expired." };
      }

      if (!res.ok || !Array.isArray(payload.users)) {
        return {
          ok: false,
          status: res.status,
          error:
            payload.error ?? `Failed to load Pro requests (${res.status}).`,
        };
      }

      setAdminUsersState(payload.users);
      setAdminUsersLoaded(true);
      return { ok: true };
    } catch {
      return {
        ok: false,
        status: 0,
        error: "Network error while loading admin Pro requests.",
      };
    }
  }, []);

  const resumes = useMemo(() => {
    const deletedSet = new Set(deletedResumeIds);
    const liveMapped = (resumesLive.data ?? bootstrap.initialResumes)
      .filter((row) => !deletedSet.has(row.id))
      .map(mapResumeRowToRecord);

    const byId = new Map<string, ResumeRecord>();
    for (const rec of liveMapped) {
      byId.set(rec.id, rec);
    }

    for (const [id, fallback] of Object.entries(fallbackResumesById)) {
      if (deletedSet.has(id)) continue;
      const existing = byId.get(id);
      if (
        !existing ||
        new Date(fallback.updatedAt).getTime() >
          new Date(existing.updatedAt).getTime()
      ) {
        byId.set(id, fallback);
      }
    }

    return [...byId.values()].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [
    resumesLive.data,
    bootstrap.initialResumes,
    fallbackResumesById,
    deletedResumeIds,
  ]);

  const usage = useMemo(() => {
    const rows =
      usageLive.data ??
      (usageSubState.monthUtc === bootstrap.monthUtc
        ? bootstrap.initialUsageEvents
        : []);
    return computeUsageCounters(rows, activeMonthUtc);
  }, [
    usageLive.data,
    usageSubState.monthUtc,
    bootstrap.monthUtc,
    bootstrap.initialUsageEvents,
    activeMonthUtc,
  ]);

  const editableResumeIds = useMemo(() => {
    if (
      user.plan === "pro" ||
      resumes.length <= PRICING.free.limits.maxResumes
    ) {
      return null;
    }
    const sorted = [...resumes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return new Set(
      sorted.slice(0, PRICING.free.limits.maxResumes).map((r) => r.id)
    );
  }, [user.plan, resumes]);

  const editableResumeId = useMemo(() => {
    if (!editableResumeIds) return null;
    return editableResumeIds.values().next().value ?? null;
  }, [editableResumeIds]);

  const isResumeReadOnly = useCallback(
    (id: string) => {
      if (user.plan === "pro") return false;
      if (resumes.length <= PRICING.free.limits.maxResumes) return false;
      return editableResumeIds !== null && !editableResumeIds.has(id);
    },
    [user.plan, resumes.length, editableResumeIds]
  );

  const canCreateResume =
    user.plan === "pro" || resumes.length < PRICING.free.limits.maxResumes;

  const canUseTemplate = useCallback(
    (templateId: TemplateId) => {
      if (user.plan === "pro") return true;
      return (PRICING.free.limits.templates as readonly TemplateId[]).includes(
        templateId
      );
    },
    [user.plan]
  );

  const remainingAiUses =
    user.plan === "pro"
      ? Infinity
      : Math.max(0, PRICING.free.limits.aiUsesPerMonth - usage.aiUsesThisMonth);

  const remainingPrintDialogOpens =
    user.plan === "pro" ||
    !Number.isFinite(PRICING.free.limits.printDialogOpensPerMonth)
      ? Infinity
      : Math.max(
          0,
          PRICING.free.limits.printDialogOpensPerMonth -
            usage.printDialogOpensThisMonth
        );

  const getBearerToken = useCallback(async (): Promise<string | null> => {
    const res = await authClient.token();
    if (res.error || !res.data?.token) {
      return null;
    }
    return res.data.token;
  }, []);

  const createResume = useCallback(
    async (options: {
      title: string;
      mode: "starter" | "blank";
      templateId?: TemplateId;
    }): Promise<
      | { ok: true; resume: ResumeRecord }
      | { ok: false; reason: EntitlementBlockReason }
      | { ok: false; reason: "storage_error"; error: string }
    > => {
      try {
        const res = await fetch("/api/resumes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: options.title.trim() || "Untitled Resume",
            mode: options.mode,
            templateId: options.templateId ?? "standard",
          }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          resume?: ResumeRecord;
          txid?: string;
          reason?: EntitlementBlockReason;
          error?: string;
        };

        if (res.status === 401) {
          fullPageNavigate("/sign-in");
          return { ok: false, reason: "storage_error", error: "Session expired." };
        }

        if (res.status === 403 && payload.reason) {
          return { ok: false, reason: payload.reason };
        }

        if (!res.ok || !payload.resume) {
          return {
            ok: false,
            reason: "storage_error",
            error: payload.error ?? "Unable to create resume. Please try again.",
          };
        }

        const savedResume = payload.resume;
        // Immediately merge server-confirmed row so navigation works even if Realtime is offline
        setDeletedResumeIds((prev) => prev.filter((id) => id !== savedResume.id));
        setFallbackResumesById((prev) => ({
          ...prev,
          [savedResume.id]: savedResume,
        }));

        if (payload.txid) {
          await resumesLive.utils
            .awaitTxId(payload.txid, 3_000)
            .catch(() => undefined);
        }

        return { ok: true, resume: savedResume };
      } catch {
        return {
          ok: false,
          reason: "storage_error",
          error: "Network error while creating resume.",
        };
      }
    },
    [resumesLive.utils]
  );

  const duplicateResume = useCallback(
    async (
      id: string,
      options?: { keepTargetJob?: boolean }
    ): Promise<
      | { ok: true; resume: ResumeRecord }
      | { ok: false; reason: EntitlementBlockReason }
      | { ok: false; reason: "storage_error"; error: string }
    > => {
      try {
        const res = await fetch(`/api/resumes/${encodeURIComponent(id)}/duplicate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keepTargetJob: Boolean(options?.keepTargetJob) }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          resume?: ResumeRecord;
          txid?: string;
          reason?: EntitlementBlockReason;
          error?: string;
        };

        if (res.status === 401) {
          fullPageNavigate("/sign-in");
          return { ok: false, reason: "storage_error", error: "Session expired." };
        }

        if (res.status === 403 && payload.reason) {
          return { ok: false, reason: payload.reason };
        }

        if (!res.ok || !payload.resume) {
          return {
            ok: false,
            reason: "storage_error",
            error: payload.error ?? "Unable to duplicate resume.",
          };
        }

        const clonedResume = payload.resume;
        // Immediately merge server-confirmed duplicate so editor loads cleanly even without Realtime
        setDeletedResumeIds((prev) => prev.filter((d) => d !== clonedResume.id));
        setFallbackResumesById((prev) => ({
          ...prev,
          [clonedResume.id]: clonedResume,
        }));

        if (payload.txid) {
          await resumesLive.utils
            .awaitTxId(payload.txid, 3_000)
            .catch(() => undefined);
        }

        return { ok: true, resume: clonedResume };
      } catch {
        return {
          ok: false,
          reason: "storage_error",
          error: "Network error while duplicating resume.",
        };
      }
    },
    [resumesLive.utils]
  );

  const deleteResume = useCallback(
    async (id: string): Promise<PersistResult> => {
      try {
        const res = await fetch(`/api/resumes/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });

        const payload = (await res.json().catch(() => ({}))) as {
          txid?: string;
          error?: string;
        };

        if (res.status === 401) {
          fullPageNavigate("/sign-in");
          return { ok: false, error: "Session expired." };
        }

        if (!res.ok) {
          return {
            ok: false,
            error: payload.error ?? "Unable to delete resume.",
          };
        }

        setDeletedResumeIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        setFallbackResumesById((prev) => {
          if (!(id in prev)) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });

        if (payload.txid) {
          await resumesLive.utils
            .awaitTxId(payload.txid, 3_000)
            .catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while deleting resume." };
      }
    },
    [resumesLive.utils]
  );

  const updateResume = useCallback(
    async (
      id: string,
      patch: Partial<{
        title: string;
        templateId: TemplateId;
        themeConfig: ThemeConfig;
        sectionConfig: SectionConfigItem[];
        content: ResumeContent;
        targetJob: TargetJob;
      }>,
      options?: { keepalive?: boolean }
    ): Promise<PersistResult> => {
      try {
        const body = JSON.stringify(patch);
        const bodyBytes = new TextEncoder().encode(body).byteLength;
        const useKeepalive =
          options?.keepalive === true && bodyBytes <= KEEPALIVE_MAX_BYTES;

        const res = await fetch(`/api/resumes/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
          ...(useKeepalive ? { keepalive: true } : {}),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          resume?: ResumeRecord;
          txid?: string;
          error?: string;
        };

        if (res.status === 401) {
          fullPageNavigate("/sign-in");
          return { ok: false, error: "Session expired." };
        }

        if (!res.ok) {
          return {
            ok: false,
            error: payload.error ?? "Unable to save changes. Please try again.",
          };
        }

        if (payload.resume) {
          const updatedResume = payload.resume;
          setFallbackResumesById((prev) => ({
            ...prev,
            [updatedResume.id]: updatedResume,
          }));
        }

        if (payload.txid && !useKeepalive) {
          await resumesLive.utils
            .awaitTxId(payload.txid, 3_000)
            .catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Network error while saving changes.",
        };
      }
    },
    [resumesLive.utils]
  );

  const generateAiBullets = useCallback(
    async (input: {
      role: string;
      company: string;
      rawNotes: string;
      targetJobTitle?: string;
      mode: "generate" | "rewrite";
    }): Promise<
      | { ok: true; suggestions: string[] }
      | { ok: false; reason: "ai_quota" | "error"; error?: string }
    > => {
      const token = await getBearerToken();
      if (!token) {
        return { ok: false, reason: "error", error: "Sign in again to use AI." };
      }

      try {
        const res = await fetch(`${assistantFunctionUrl}/ai/bullets`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(input),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          suggestions?: string[];
          txid?: string | null;
          code?: string;
          error?: string;
        };

        if (res.status === 403 && payload.code === "ai_quota") {
          return { ok: false, reason: "ai_quota" };
        }

        if (!res.ok || !Array.isArray(payload.suggestions)) {
          return {
            ok: false,
            reason: "error",
            error: payload.error ?? `Assistant request failed (${res.status})`,
          };
        }

        if (payload.txid) {
          await usageLive.utils.awaitTxId(payload.txid, 3_000).catch(() => undefined);
        }

        return { ok: true, suggestions: payload.suggestions };
      } catch {
        return {
          ok: false,
          reason: "error",
          error: "Unable to reach the AI assistant. Please try again.",
        };
      }
    },
    [assistantFunctionUrl, getBearerToken, usageLive.utils]
  );

  const generateAiSummary = useCallback(
    async (input: {
      content: ResumeContent;
      targetRole?: string;
    }): Promise<
      | { ok: true; summary: string }
      | { ok: false; reason: "ai_quota" | "error"; error?: string }
    > => {
      const token = await getBearerToken();
      if (!token) {
        return { ok: false, reason: "error", error: "Sign in again to use AI." };
      }

      try {
        const res = await fetch(`${assistantFunctionUrl}/ai/summary`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(input),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          summary?: string;
          txid?: string | null;
          code?: string;
          error?: string;
        };

        if (res.status === 403 && payload.code === "ai_quota") {
          return { ok: false, reason: "ai_quota" };
        }

        if (!res.ok || typeof payload.summary !== "string") {
          return {
            ok: false,
            reason: "error",
            error: payload.error ?? `Assistant request failed (${res.status})`,
          };
        }

        if (payload.txid) {
          await usageLive.utils.awaitTxId(payload.txid, 3_000).catch(() => undefined);
        }

        return { ok: true, summary: payload.summary };
      } catch {
        return {
          ok: false,
          reason: "error",
          error: "Unable to reach the AI assistant. Please try again.",
        };
      }
    },
    [assistantFunctionUrl, getBearerToken, usageLive.utils]
  );

  const extractAiKeywords = useCallback(
    async (input: {
      jobTitle: string;
      description: string;
      resumeId?: string;
    }): Promise<
      | { ok: true; keywords: string[]; extractedAt: string }
      | { ok: false; reason: "ai_quota" | "error"; error?: string }
    > => {
      const token = await getBearerToken();
      if (!token) {
        return { ok: false, reason: "error", error: "Sign in again to use AI." };
      }

      try {
        const res = await fetch(`${assistantFunctionUrl}/ai/extract-keywords`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(input),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          keywords?: string[];
          extractedAt?: string;
          txid?: string | null;
          code?: string;
          error?: string;
        };

        if (res.status === 403 && payload.code === "ai_quota") {
          return { ok: false, reason: "ai_quota" };
        }

        if (!res.ok || !Array.isArray(payload.keywords)) {
          return {
            ok: false,
            reason: "error",
            error: payload.error ?? `Assistant request failed (${res.status})`,
          };
        }

        if (payload.txid) {
          await usageLive.utils.awaitTxId(payload.txid, 3_000).catch(() => undefined);
        }

        return {
          ok: true,
          keywords: payload.keywords,
          extractedAt: payload.extractedAt ?? new Date().toISOString(),
        };
      } catch {
        return {
          ok: false,
          reason: "error",
          error: "Unable to reach the AI assistant. Please try again.",
        };
      }
    },
    [assistantFunctionUrl, getBearerToken, usageLive.utils]
  );

  const runAtsAudit = useCallback(
    async (
      resumeId: string
    ): Promise<{ ok: true; ats: AtsResult } | { ok: false; error: string }> => {
      const token = await getBearerToken();
      if (!token) {
        return { ok: false, error: "Sign in again to audit your resume." };
      }

      try {
        const res = await fetch(`${assistantFunctionUrl}/ats/audit`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ resumeId }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          ats?: AtsResult;
          txid?: string | null;
          error?: string;
        };

        if (!res.ok || !payload.ats) {
          return {
            ok: false,
            error: payload.error ?? `ATS audit failed (${res.status})`,
          };
        }

        if (payload.txid) {
          await resumesLive.utils
            .awaitTxId(payload.txid, 3_000)
            .catch(() => undefined);
        }

        return { ok: true, ats: payload.ats };
      } catch {
        return { ok: false, error: "Unable to reach the AI assistant. Please try again." };
      }
    },
    [assistantFunctionUrl, getBearerToken, resumesLive.utils]
  );

  const checkPrintDialogQuota = useCallback(
    (
      templateId: TemplateId
    ): { ok: true } | { ok: false; reason: "pro_template" | "print_quota" } => {
      if (!canUseTemplate(templateId)) {
        return { ok: false, reason: "pro_template" };
      }
      // Recheck live UTC month so crossing midnight UTC never falsely blocks before the server checks
      const liveMonth = getCurrentUtcMonth();
      if (liveMonth !== activeMonthUtc) {
        setActiveMonthUtc(liveMonth);
        return { ok: true };
      }
      if (
        user.plan === "free" &&
        Number.isFinite(PRICING.free.limits.printDialogOpensPerMonth) &&
        usage.printDialogOpensThisMonth >=
          PRICING.free.limits.printDialogOpensPerMonth
      ) {
        return { ok: false, reason: "print_quota" };
      }
      return { ok: true };
    },
    [canUseTemplate, user.plan, activeMonthUtc, usage.printDialogOpensThisMonth]
  );

  const consumePrintDialogQuota = useCallback(
    async (
      templateId: TemplateId,
      resumeId?: string
    ): Promise<
      | { ok: true }
      | { ok: false; reason: "pro_template" | "print_quota" | "error"; error?: string }
    > => {
      try {
        const res = await fetch("/api/usage/print", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ templateId, resumeId }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          txid?: string | null;
          reason?: "pro_template" | "print_quota";
          error?: string;
        };

        if (res.status === 403 && payload.reason) {
          return { ok: false, reason: payload.reason };
        }

        if (!res.ok) {
          return {
            ok: false,
            reason: "error",
            error: payload.error ?? "Unable to record print export usage.",
          };
        }

        if (payload.txid) {
          await usageLive.utils.awaitTxId(payload.txid, 3_000).catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return {
          ok: false,
          reason: "error",
          error: "Network error while checking print quota.",
        };
      }
    },
    [usageLive.utils]
  );

  const updateUserProfile = useCallback(
    async (patch: { fullName: string }): Promise<PersistResult> => {
      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName: patch.fullName }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          profile?: UserProfileMock;
          txid?: string | null;
          error?: string;
        };

        if (!res.ok) {
          return {
            ok: false,
            error: payload.error ?? "Unable to save profile changes.",
          };
        }

        if (payload.profile) {
          setFallbackProfile({
            profile: payload.profile,
            updatedAtMs: Date.now(),
          });
        }

        if (payload.txid) {
          await profileLive.utils
            .awaitTxId(payload.txid, 3_000)
            .catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while updating profile." };
      }
    },
    [profileLive.utils]
  );

  const requestProAccess = useCallback(
    async (note?: string): Promise<PersistResult> => {
      try {
        const trimmed = note?.trim() ?? "";
        const res = await fetch("/api/pro-request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(trimmed ? { note: trimmed } : {}),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          profile?: UserProfileMock;
          txid?: string | null;
          error?: string;
        };

        if (res.status === 401) {
          fullPageNavigate("/sign-in");
          return { ok: false, error: "Session expired." };
        }

        if (!res.ok) {
          return {
            ok: false,
            error: payload.error ?? "Unable to submit Pro access request.",
          };
        }

        if (payload.profile) {
          setFallbackProfile({
            profile: payload.profile,
            updatedAtMs: Date.now(),
          });
        }

        if (payload.txid) {
          await profileLive.utils
            .awaitTxId(payload.txid, 3_000)
            .catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Network error while requesting Pro access.",
        };
      }
    },
    [profileLive.utils]
  );

  const cancelProRequest = useCallback(async (): Promise<PersistResult> => {
    try {
      const res = await fetch("/api/pro-request", { method: "DELETE" });

      const payload = (await res.json().catch(() => ({}))) as {
        profile?: UserProfileMock;
        txid?: string | null;
        error?: string;
      };

      if (res.status === 401) {
        fullPageNavigate("/sign-in");
        return { ok: false, error: "Session expired." };
      }

      if (!res.ok) {
        return {
          ok: false,
          error: payload.error ?? "Unable to withdraw Pro access request.",
        };
      }

      if (payload.profile) {
        setFallbackProfile({
          profile: payload.profile,
          updatedAtMs: Date.now(),
        });
      }

      if (payload.txid) {
        await profileLive.utils
          .awaitTxId(payload.txid, 3_000)
          .catch(() => undefined);
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Network error while withdrawing Pro access request.",
      };
    }
  }, [profileLive.utils]);

  const signOut = useCallback(async () => {
    signedOutRef.current = true;
    await authClient.signOut();
    // Full page load drops Realtime client & previous user's rows cleanly
    fullPageNavigate("/");
  }, []);

  const deleteAccount = useCallback(async (): Promise<PersistResult> => {
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) {
        const payload = (await res.json().catch(() => ({}))) as { error?: string };
        return { ok: false, error: payload.error ?? "Unable to delete account data." };
      }
      signedOutRef.current = true;
      await authClient.signOut();
      fullPageNavigate("/");
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error while deleting account." };
    }
  }, []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      hydrated: true,
      userId,
      user,
      isAdmin,
      adminUsers,
      adminUsersLoaded,
      setAdminUsers: setAdminUsersState,
      refreshAdminUsers,
      resumes,
      usage,
      realtimeStatus,
      realtimeError,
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
      generateAiBullets,
      generateAiSummary,
      extractAiKeywords,
      runAtsAudit,
      checkPrintDialogQuota,
      consumePrintDialogQuota,
      updateUserProfile,
      requestProAccess,
      cancelProRequest,
      signOut,
      deleteAccount,
    }),
    [
      userId,
      user,
      isAdmin,
      adminUsers,
      adminUsersLoaded,
      refreshAdminUsers,
      resumes,
      usage,
      realtimeStatus,
      realtimeError,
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
      generateAiBullets,
      generateAiSummary,
      extractAiKeywords,
      runAtsAudit,
      checkPrintDialogQuota,
      consumePrintDialogQuota,
      updateUserProfile,
      requestProAccess,
      cancelProRequest,
      signOut,
      deleteAccount,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
