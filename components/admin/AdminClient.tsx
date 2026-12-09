"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PRICING, ROUTES } from "@/lib/config/app";
import { useWorkspace } from "@/lib/store/workspace";
import type { AdminUserSummary } from "@/lib/types/resume";
import { RESUME_FIELD_LIMITS } from "@/lib/validation/resume";
import { AlertTriangleIcon } from "@/components/app/AppIcons";
import { CheckMarkIcon, CloseIcon } from "@/components/landing/EditorialIcons";

type FilterTab = "pending" | "pro" | "all" | "rejected";
type AdminAction = "approve" | "grant" | "reject" | "revoke";

interface CountsSummary {
  pending: number;
  pro: number;
  free: number;
  rejected: number;
  total: number;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function AdminClient() {
  const router = useRouter();
  const {
    isAdmin,
    adminUsers: users,
    adminUsersLoaded,
    setAdminUsers: setUsers,
    refreshAdminUsers,
  } = useWorkspace();

  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>("pending");
  const [query, setQuery] = useState("");
  const [reviewNotesByUser, setReviewNotesByUser] = useState<
    Record<string, string>
  >({});
  const [submittingUserIds, setSubmittingUserIds] = useState<Set<string>>(
    () => new Set()
  );
  const submittingRef = useRef<Set<string>>(new Set());

  const loading = !adminUsersLoaded;

  useEffect(() => {
    if (!isAdmin) {
      router.replace(ROUTES.dashboard);
    }
  }, [isAdmin, router]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setErrorMessage(null);
    const result = await refreshAdminUsers();
    setRefreshing(false);
    if (!result.ok) {
      if (result.status === 403) {
        router.replace(ROUTES.dashboard);
        return;
      }
      setErrorMessage(result.error);
    }
  }, [refreshAdminUsers, router]);

  // Silently sync latest Pro requests in the background when opening /admin
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    void refreshAdminUsers().then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        if (result.status === 403) {
          router.replace(ROUTES.dashboard);
          return;
        }
        setErrorMessage(result.error);
      } else {
        setErrorMessage(null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, refreshAdminUsers, router]);

  const counts = useMemo<CountsSummary>(() => {
    return {
      pending: users.filter(
        (u) => u.plan !== "pro" && u.proRequestStatus === "pending"
      ).length,
      pro: users.filter((u) => u.plan === "pro").length,
      free: users.filter((u) => u.plan === "free").length,
      rejected: users.filter(
        (u) => u.plan !== "pro" && u.proRequestStatus === "rejected"
      ).length,
      total: users.length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === "pending") {
        if (u.plan === "pro" || u.proRequestStatus !== "pending") return false;
      } else if (filter === "pro") {
        if (u.plan !== "pro") return false;
      } else if (filter === "rejected") {
        if (u.plan === "pro" || u.proRequestStatus !== "rejected") return false;
      }

      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.proRequestNote ?? "").toLowerCase().includes(q)
      );
    });
  }, [users, filter, query]);

  const handleDecision = async (
    targetUser: AdminUserSummary,
    action: AdminAction
  ) => {
    if (submittingRef.current.has(targetUser.userId)) return;

    submittingRef.current.add(targetUser.userId);
    setSubmittingUserIds((prev) => {
      const next = new Set(prev);
      next.add(targetUser.userId);
      return next;
    });

    setErrorMessage(null);
    const reviewNote = (reviewNotesByUser[targetUser.userId] ?? "").trim();

    try {
      const res = await fetch(
        `/api/admin/pro-requests/${encodeURIComponent(targetUser.userId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            ...(reviewNote ? { reviewNote } : {}),
            ...(action === "approve" || action === "reject"
              ? { expectedRequestedAt: targetUser.proRequestedAt }
              : {}),
          }),
        }
      );

      const payload = (await res.json().catch(() => ({}))) as {
        user?: AdminUserSummary;
        error?: string;
      };

      if (!res.ok || !payload.user) {
        if (res.status === 409 && payload.user) {
          const syncedUser = payload.user;
          setUsers((prev) =>
            prev.map((u) => (u.userId === syncedUser.userId ? syncedUser : u))
          );
        }
        setErrorMessage(
          payload.error ?? `Unable to update ${targetUser.email}.`
        );
        return;
      }

      const updatedUser = payload.user;
      setUsers((prev) =>
        prev.map((u) => (u.userId === updatedUser.userId ? updatedUser : u))
      );
      setReviewNotesByUser((prev) => {
        if (!(targetUser.userId in prev)) return prev;
        const next = { ...prev };
        delete next[targetUser.userId];
        return next;
      });

      const actionLabel =
        action === "approve"
          ? `Approved free Pro access for ${updatedUser.email}.`
          : action === "grant"
            ? `Granted free Pro access to ${updatedUser.email}.`
            : action === "reject"
              ? `Rejected Pro request for ${updatedUser.email}.`
              : `Revoked Pro access for ${updatedUser.email} (resumes preserved read-only).`;
      setStatusBanner(actionLabel);
    } catch {
      setErrorMessage("Network error while saving admin decision.");
    } finally {
      submittingRef.current.delete(targetUser.userId);
      setSubmittingUserIds((prev) => {
        if (!prev.has(targetUser.userId)) return prev;
        const next = new Set(prev);
        next.delete(targetUser.userId);
        return next;
      });
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#0E0E0E]/12 pb-5 sm:flex-row sm:items-end sm:pb-6">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#666660] uppercase">
            ADMINISTRATION &bull; FREE PRO APPROVALS
          </p>
          <h1 className="mt-1.5 text-[26px] font-extrabold leading-none tracking-[-0.02em] text-[#0E0E0E] uppercase sm:text-[36px]">
            PRO ACCESS CONSOLE
          </h1>
          <p className="mt-2 max-w-2xl text-[13.5px] text-[#52524E]">
            Pro is 100% free ($0) and upgrades Free accounts (up to{" "}
            {PRICING.free.limits.maxResumes} resumes, {PRICING.free.limits.aiUsesPerMonth}{" "}
            AI uses/mo, all templates &amp; unlimited PDF exports) to unlimited resumes
            and unlimited AI generations once approved by an administrator.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || refreshing || submittingUserIds.size > 0}
          onClick={() => void handleRefresh()}
          className="inline-flex w-full items-center justify-center gap-2 border border-[#0E0E0E] bg-[#FDFDFB] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase transition-colors hover:bg-[#0E0E0E] hover:text-[#F5F5F2] disabled:opacity-55 sm:w-fit"
        >
          <span>{refreshing ? "REFRESHING..." : "REFRESH"}</span>
        </button>
      </div>

      {/* Status & error banners */}
      {statusBanner && (
        <div className="mt-6 flex items-start justify-between gap-3 border border-[#0E0E0E] bg-[#0E0E0E] px-4 py-3.5 font-mono text-[10px] tracking-[0.12em] text-[#F5F5F2] uppercase sm:items-center sm:px-5 sm:text-[10.5px]">
          <span className="inline-flex min-w-0 items-start gap-2 sm:items-center">
            <CheckMarkIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400 sm:mt-0" />
            <span className="min-w-0 break-words">{statusBanner}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="shrink-0 text-white/75 hover:text-white"
            aria-label="Dismiss status message"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-[#991b1b] bg-[#991b1b] px-4 py-3.5 font-mono text-[10px] tracking-[0.1em] text-white uppercase sm:px-5 sm:text-[10.5px]"
        >
          <span className="inline-flex min-w-0 items-start gap-2 sm:items-center">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <span className="min-w-0 break-words">{errorMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="shrink-0 bg-white px-2.5 py-1 text-[9.5px] font-bold text-[#991b1b]"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* 4 Metric Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-3.5 sm:p-5">
          <p className="font-mono text-[9px] tracking-[0.14em] text-[#666660] uppercase sm:text-[9.5px] sm:tracking-[0.16em]">
            PENDING REQUESTS
          </p>
          <p className="mt-2 font-mono text-[24px] font-bold leading-none text-[#0E0E0E] tabular-nums sm:text-[28px]">
            {counts.pending}
          </p>
        </div>
        <div className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-3.5 sm:p-5">
          <p className="font-mono text-[9px] tracking-[0.14em] text-[#666660] uppercase sm:text-[9.5px] sm:tracking-[0.16em]">
            APPROVED PRO
          </p>
          <p className="mt-2 font-mono text-[24px] font-bold leading-none text-[#0E0E0E] tabular-nums sm:text-[28px]">
            {counts.pro}
          </p>
        </div>
        <div className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-3.5 sm:p-5">
          <p className="font-mono text-[9px] tracking-[0.14em] text-[#666660] uppercase sm:text-[9.5px] sm:tracking-[0.16em]">
            FREE ACCOUNTS
          </p>
          <p className="mt-2 font-mono text-[24px] font-bold leading-none text-[#0E0E0E] tabular-nums sm:text-[28px]">
            {counts.free}
          </p>
        </div>
        <div className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-3.5 sm:p-5">
          <p className="font-mono text-[9px] tracking-[0.14em] text-[#666660] uppercase sm:text-[9.5px] sm:tracking-[0.16em]">
            REJECTED
          </p>
          <p className="mt-2 font-mono text-[24px] font-bold leading-none text-[#0E0E0E] tabular-nums sm:text-[28px]">
            {counts.rejected}
          </p>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-[#0E0E0E]/16 bg-[#FDFDFB] p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "pending", label: `PENDING (${counts.pending})` },
              { id: "pro", label: `PRO (${counts.pro})` },
              { id: "all", label: `ALL (${counts.total})` },
              { id: "rejected", label: `REJECTED (${counts.rejected})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors ${
                filter === tab.id
                  ? "bg-[#0E0E0E] text-[#F5F5F2]"
                  : "border border-[#0E0E0E]/15 bg-white text-[#52524E] hover:border-[#0E0E0E] hover:text-[#0E0E0E]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, or note..."
          aria-label="Search users"
          className="w-full border border-[#0E0E0E]/20 bg-white px-3.5 py-2 text-[16px] text-[#0E0E0E] outline-none placeholder:text-[#767670] focus:border-[#0E0E0E] sm:w-[280px] sm:text-[12.5px]"
        />
      </div>

      {/* Users List */}
      {loading ? (
        <div className="mt-6 border border-[#0E0E0E]/16 bg-[#FDFDFB] p-10 text-center font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
          LOADING WORKSPACE ACCOUNTS...
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="mt-6 border border-dashed border-[#0E0E0E]/25 bg-[#FDFDFB] p-12 text-center">
          <p className="font-mono text-[10.5px] tracking-[0.18em] text-[#666660] uppercase">
            NO MATCHING ACCOUNTS
          </p>
          <p className="mt-2 text-[13.5px] text-[#52524E]">
            {filter === "pending"
              ? "There are no pending Pro access requests right now."
              : "Adjust your filter tab or search query to inspect other accounts."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredUsers.map((account) => {
            const isSubmitting = submittingUserIds.has(account.userId);
            const isPro = account.plan === "pro";
            const isPending = !isPro && account.proRequestStatus === "pending";
            const noteValue = reviewNotesByUser[account.userId] ?? "";

            return (
              <article
                key={account.userId}
                className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-4 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  {/* Left: Identity & Badges */}
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <h2 className="text-[16px] font-bold text-[#0E0E0E]">
                        {account.fullName}
                      </h2>
                      <span className="break-all font-mono text-[11px] text-[#52524E]">
                        {account.email}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] tracking-[0.14em] uppercase">
                      {account.role === "admin" && (
                        <span className="border border-[#0E0E0E] bg-[#EFEFEB] px-2 py-0.5 font-bold text-[#0E0E0E]">
                          ADMIN
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 font-bold ${
                          isPro
                            ? "bg-[#0E0E0E] text-[#F5F5F2]"
                            : "border border-[#0E0E0E]/20 bg-white text-[#0E0E0E]"
                        }`}
                      >
                        PLAN: {account.plan.toUpperCase()}
                      </span>
                      <span
                        className={`px-2 py-0.5 font-semibold ${
                          isPending
                            ? "bg-[#0E0E0E] text-amber-300"
                            : account.proRequestStatus === "approved"
                              ? "border border-[#0f766e]/30 bg-[#0f766e]/10 text-[#0f766e]"
                              : account.proRequestStatus === "rejected"
                                ? "border border-[#991b1b]/30 bg-[#991b1b]/10 text-[#991b1b]"
                                : "border border-[#0E0E0E]/15 bg-[#F7F7F5] text-[#666660]"
                        }`}
                      >
                        REQUEST: {account.proRequestStatus.toUpperCase()}
                      </span>
                      <span className="border border-[#0E0E0E]/15 bg-[#F7F7F5] px-2 py-0.5 text-[#52524E]">
                        RESUMES: {account.resumeCount}
                      </span>
                      {account.proRequestedAt && (
                        <span className="text-[#666660]">
                          REQUESTED: {formatDateTime(account.proRequestedAt)}
                        </span>
                      )}
                    </div>

                    {account.proRequestNote && (
                      <div className="border-l-2 border-[#0E0E0E] bg-[#EFEFEB]/70 px-3 py-2 text-[12.5px] text-[#262624]">
                        <span className="font-mono text-[9.5px] font-bold tracking-[0.12em] text-[#52524E] uppercase">
                          USER NOTE:{" "}
                        </span>
                        {account.proRequestNote}
                      </div>
                    )}

                    {(account.proReviewedAt ||
                      account.proReviewedBy ||
                      account.proReviewNote) && (
                      <p className="font-mono text-[10px] text-[#666660]">
                        LAST REVIEW:{" "}
                        {account.proReviewedBy ?? "Admin"} &bull;{" "}
                        {formatDateTime(account.proReviewedAt)}
                        {account.proReviewNote
                          ? ` • "${account.proReviewNote}"`
                          : ""}
                      </p>
                    )}
                  </div>

                  {/* Right: Review Note + Action Controls */}
                  <div className="flex w-full flex-col gap-2.5 lg:w-[340px] lg:shrink-0">
                    <input
                      type="text"
                      maxLength={RESUME_FIELD_LIMITS.proRequestNote}
                      disabled={isSubmitting}
                      value={noteValue}
                      onChange={(e) =>
                        setReviewNotesByUser((prev) => ({
                          ...prev,
                          [account.userId]: e.target.value,
                        }))
                      }
                      placeholder="Optional admin review note..."
                      aria-label={`Review note for ${account.email}`}
                      className="w-full border border-[#0E0E0E]/20 bg-white px-3 py-2 text-[16px] text-[#0E0E0E] outline-none placeholder:text-[#767670] focus:border-[#0E0E0E] disabled:opacity-55 sm:text-[12px]"
                    />

                    <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
                      {isPending && (
                        <>
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() =>
                              void handleDecision(account, "approve")
                            }
                            className="flex-1 bg-[#0E0E0E] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-55 sm:flex-none sm:py-2"
                          >
                            {isSubmitting ? "SAVING..." : "APPROVE PRO"}
                          </button>
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() =>
                              void handleDecision(account, "reject")
                            }
                            className="flex-1 border border-[#991b1b] bg-white px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#991b1b] uppercase transition-colors hover:bg-[#991b1b] hover:text-white disabled:opacity-55 sm:flex-none sm:py-2"
                          >
                            REJECT
                          </button>
                        </>
                      )}

                      {!isPending && !isPro && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() =>
                            void handleDecision(account, "grant")
                          }
                          className="w-full bg-[#0E0E0E] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-55 sm:w-auto sm:py-2"
                        >
                          {isSubmitting ? "SAVING..." : "GRANT PRO"}
                        </button>
                      )}

                      {isPro && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() =>
                            void handleDecision(account, "revoke")
                          }
                          title="Downgrades to Free while preserving all existing resumes read-only"
                          className="w-full border border-[#991b1b] bg-white px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#991b1b] uppercase transition-colors hover:bg-[#991b1b] hover:text-white disabled:opacity-55 sm:w-auto sm:py-2"
                        >
                          {isSubmitting ? "SAVING..." : "REVOKE PRO"}
                        </button>
                      )}
                    </div>
                    {isPro && (
                      <p className="text-left font-mono text-[9.5px] text-[#666660] lg:text-right">
                        Revoking preserves user resumes read-only.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
