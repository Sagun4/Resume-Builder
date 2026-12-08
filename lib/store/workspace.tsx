"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { SealedLiveQuery } from "@neon/realtime/client";
import { useLiveQuery } from "@neon/realtime-react";
import { authClient } from "@/lib/auth/client";
import { PRICING } from "@/lib/config/app";
import {
  computeUsageCounters,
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
  AtsResult,
  PlanTier,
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
    }>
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
    { ok: true } | { ok: false; reason: "pro_template" | "print_quota" | "error"; error?: string }
  >;
  setPlan: (plan: PlanTier) => Promise<PersistResult>;
  updateUserProfile: (patch: { fullName: string }) => Promise<PersistResult>;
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
  assistantFunctionUrl: string;
  bootstrap: WorkspaceBootstrapProps;
  children: ReactNode;
}

export function WorkspaceProvider({
  userId,
  sessionEmail,
  sessionName,
  assistantFunctionUrl,
  bootstrap,
  children,
}: WorkspaceProviderProps) {
  // Keep initial sealed queries stable across Next.js server re-renders; renewals go through refreshQuery
  const [sealedProfile] = useState(bootstrap.sealedProfile);
  const [sealedResumes] = useState(bootstrap.sealedResumes);
  const [sealedUsage] = useState(bootstrap.sealedUsageEvents);
  const signedOutRef = useRef(false);

  const renewQuery = useCallback(
    async <TRow,>(
      kind: "profile" | "resumes" | "usage"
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
          ...(kind === "usage" ? { monthUtc: bootstrap.monthUtc } : {}),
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

  const refreshProfile = useCallback(
    () => renewQuery<UserProfileRow>("profile"),
    [renewQuery]
  );
  const refreshResumes = useCallback(
    () => renewQuery<ResumeRow>("resumes"),
    [renewQuery]
  );
  const refreshUsage = useCallback(
    () => renewQuery<UsageEventRow>("usage"),
    [renewQuery]
  );

  const profileLive = useLiveQuery(sealedProfile, {
    initialData: bootstrap.initialProfiles,
    refreshQuery: refreshProfile,
  });

  const resumesLive = useLiveQuery(sealedResumes, {
    initialData: bootstrap.initialResumes,
    refreshQuery: refreshResumes,
  });

  const usageLive = useLiveQuery(sealedUsage, {
    initialData: bootstrap.initialUsageEvents,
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

  const user = useMemo(
    () =>
      mapUserProfileRow((profileLive.data ?? bootstrap.initialProfiles)[0], {
        fullName: sessionName || sessionEmail,
        email: sessionEmail,
      }),
    [profileLive.data, bootstrap.initialProfiles, sessionName, sessionEmail]
  );

  const resumes = useMemo(
    () => (resumesLive.data ?? bootstrap.initialResumes).map(mapResumeRowToRecord),
    [resumesLive.data, bootstrap.initialResumes]
  );

  const usage = useMemo(
    () =>
      computeUsageCounters(
        usageLive.data ?? bootstrap.initialUsageEvents,
        bootstrap.monthUtc
      ),
    [usageLive.data, bootstrap.initialUsageEvents, bootstrap.monthUtc]
  );

  const editableResumeId = useMemo(() => {
    if (user.plan === "pro" || resumes.length === 0) return null;
    const sorted = [...resumes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return sorted[0]?.id ?? null;
  }, [user.plan, resumes]);

  const isResumeReadOnly = useCallback(
    (id: string) => {
      if (user.plan === "pro") return false;
      if (resumes.length <= 1) return false;
      return editableResumeId !== null && id !== editableResumeId;
    },
    [user.plan, resumes.length, editableResumeId]
  );

  const canCreateResume =
    user.plan === "pro" || resumes.length < PRICING.free.limits.maxResumes;

  const canUseTemplate = useCallback(
    (templateId: TemplateId) => {
      if (user.plan === "pro") return true;
      return templateId === "standard";
    },
    [user.plan]
  );

  const remainingAiUses =
    user.plan === "pro"
      ? Infinity
      : Math.max(0, PRICING.free.limits.aiUsesPerMonth - usage.aiUsesThisMonth);

  const remainingPrintDialogOpens =
    user.plan === "pro"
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
            error: payload.error ?? "Unable to create resume in Neon Postgres.",
          };
        }

        if (payload.txid) {
          await resumesLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true, resume: payload.resume };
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

        if (payload.txid) {
          await resumesLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true, resume: payload.resume };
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

        if (payload.txid) {
          await resumesLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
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
      }>
    ): Promise<PersistResult> => {
      try {
        const res = await fetch(`/api/resumes/${encodeURIComponent(id)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
          keepalive: true,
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
            error: payload.error ?? "Unable to save changes to Neon Postgres.",
          };
        }

        if (payload.txid) {
          await resumesLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Network error while saving changes to Neon Postgres.",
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
          await usageLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true, suggestions: payload.suggestions };
      } catch {
        return {
          ok: false,
          reason: "error",
          error: "Unable to reach Neon Assistant Function.",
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
          await usageLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true, summary: payload.summary };
      } catch {
        return {
          ok: false,
          reason: "error",
          error: "Unable to reach Neon Assistant Function.",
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
          await usageLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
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
          error: "Unable to reach Neon Assistant Function.",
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
          await resumesLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true, ats: payload.ats };
      } catch {
        return { ok: false, error: "Unable to reach Neon Assistant Function." };
      }
    },
    [assistantFunctionUrl, getBearerToken, resumesLive.utils]
  );

  const checkPrintDialogQuota = useCallback(
    (
      templateId: TemplateId
    ): { ok: true } | { ok: false; reason: "pro_template" | "print_quota" } => {
      if (user.plan === "free" && templateId !== "standard") {
        return { ok: false, reason: "pro_template" };
      }
      if (
        user.plan === "free" &&
        usage.printDialogOpensThisMonth >=
          PRICING.free.limits.printDialogOpensPerMonth
      ) {
        return { ok: false, reason: "print_quota" };
      }
      return { ok: true };
    },
    [user.plan, usage.printDialogOpensThisMonth]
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
          await usageLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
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

  const setPlan = useCallback(
    async (plan: PlanTier): Promise<PersistResult> => {
      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });

        const payload = (await res.json().catch(() => ({}))) as {
          txid?: string | null;
          error?: string;
        };

        if (!res.ok) {
          return { ok: false, error: payload.error ?? "Unable to update plan." };
        }

        if (payload.txid) {
          await profileLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while updating plan." };
      }
    },
    [profileLive.utils]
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
          txid?: string | null;
          error?: string;
        };

        if (!res.ok) {
          return {
            ok: false,
            error: payload.error ?? "Unable to save profile changes.",
          };
        }

        if (payload.txid) {
          await profileLive.utils.awaitTxId(payload.txid, 8_000).catch(() => undefined);
        }

        return { ok: true };
      } catch {
        return { ok: false, error: "Network error while updating profile." };
      }
    },
    [profileLive.utils]
  );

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
      setPlan,
      updateUserProfile,
      signOut,
      deleteAccount,
    }),
    [
      userId,
      user,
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
      setPlan,
      updateUserProfile,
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
