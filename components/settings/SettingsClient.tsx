"use client";

import { useState, type FormEvent } from "react";
import { APP_NAME, PRICING } from "@/lib/config/app";
import {
  useWorkspace,
  type EntitlementBlockReason,
} from "@/lib/store/workspace";
import { AlertTriangleIcon, TrashIcon } from "@/components/app/AppIcons";
import { UpgradeModal } from "@/components/app/UpgradeModal";
import { ArrowRightIcon, CloseIcon } from "@/components/landing/EditorialIcons";

export function SettingsClient() {
  const {
    user,
    resumes,
    usage,
    updateUserProfile,
    cancelProRequest,
    signOut,
    deleteAccount,
  } = useWorkspace();

  const [editedFullName, setEditedFullName] = useState<string | null>(null);
  const fullName = editedFullName ?? user.fullName;
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [upgradeReason, setUpgradeReason] = useState<EntitlementBlockReason | null>(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [withdrawingRequest, setWithdrawingRequest] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const isPro = user.plan === "pro";
  const isPending = !isPro && user.proRequestStatus === "pending";
  const isRejected = !isPro && user.proRequestStatus === "rejected";

  const handleWithdrawProRequest = async () => {
    setWithdrawingRequest(true);
    const res = await cancelProRequest();
    setWithdrawingRequest(false);
    if (!res.ok) {
      setStatusBanner(`Could not withdraw Pro request: ${res.error}`);
      return;
    }
    setStatusBanner("Your pending Pro access request was withdrawn.");
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    const trimmed = fullName.trim();
    if (!trimmed) {
      setProfileError("Full name cannot be empty.");
      return;
    }

    setSavingProfile(true);
    const result = await updateUserProfile({ fullName: trimmed });
    setSavingProfile(false);

    if (!result.ok) {
      setProfileError(result.error);
      return;
    }

    setEditedFullName(null);
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2400);
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== "DELETE") return;
    setDeleting(true);
    const result = await deleteAccount();
    if (!result.ok) {
      setDeleting(false);
      setDeleteOpen(false);
      setStatusBanner(`Could not delete account data: ${result.error}`);
    }
  };

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
      <div className="border-b border-[#0E0E0E]/12 pb-5 sm:pb-6">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#666660] uppercase">
          ACCOUNT &amp; PLAN
        </p>
        <h1 className="mt-1.5 text-[26px] font-extrabold leading-none tracking-[-0.02em] text-[#0E0E0E] uppercase sm:text-[36px]">
          WORKSPACE SETTINGS
        </h1>
      </div>

      {statusBanner && (
        <div className="mt-6 flex items-start justify-between gap-3 border border-[#0E0E0E] bg-[#0E0E0E] px-4 py-3.5 font-mono text-[10px] tracking-[0.12em] text-[#F5F5F2] uppercase sm:items-center sm:px-5 sm:text-[10.5px]">
          <span className="min-w-0 break-words">{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="shrink-0 text-white/70 hover:text-white"
            aria-label="Dismiss status message"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-6 space-y-6 sm:mt-8">
        {/* 1. Profile Info */}
        <section className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-4 sm:p-6">
          <div className="border-b border-[#0E0E0E]/10 pb-3">
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#666660] uppercase">
              01 ACCOUNT IDENTITY
            </p>
            <h2 className="mt-1 text-[16px] font-bold tracking-[0.1em] uppercase">
              ACCOUNT PROFILE
            </h2>
          </div>

          <form
            onSubmit={handleSaveProfile}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div>
              <label className="block font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setEditedFullName(e.target.value)}
                className="mt-1.5 w-full border border-[#0E0E0E]/20 bg-white px-3.5 py-2.5 text-[16px] outline-none focus:border-[#0E0E0E] sm:text-[13.5px]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase">
                Email Address
              </label>
              <input
                type="email"
                readOnly
                disabled
                value={user.email}
                className="mt-1.5 w-full border border-[#0E0E0E]/15 bg-[#EFEFEB] px-3.5 py-2.5 text-[16px] text-[#52524E] sm:text-[13.5px]"
              />
            </div>

            {profileError && (
              <p
                role="alert"
                className="font-mono text-[10.5px] text-[#991b1b] sm:col-span-2"
              >
                {profileError}
              </p>
            )}

            <div className="flex items-center gap-4 pt-1 sm:col-span-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="bg-[#0E0E0E] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27] disabled:opacity-55"
              >
                {savingProfile ? "SAVING..." : "SAVE CHANGES"}
              </button>
              {profileSaved && (
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#0f766e] uppercase">
                  CHANGES SAVED ✓
                </span>
              )}
            </div>
          </form>
        </section>

        {/* 2. Plan & Quotas */}
        <section className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#0E0E0E]/10 pb-4 sm:flex-row sm:flex-wrap sm:items-start">
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#666660] uppercase">
                02 PLAN ACCESS &amp; QUOTAS ({usage.monthUtc})
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-bold tracking-[0.1em] uppercase sm:text-[16px]">
                  CURRENT PLAN: {isPro ? "PRO" : "FREE"}
                </h2>
                <span
                  className={`px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.14em] uppercase ${
                    isPro
                      ? "bg-[#0E0E0E] text-[#F5F5F2]"
                      : isPending
                        ? "bg-[#0E0E0E] text-amber-300"
                        : "border border-[#0E0E0E]/25 bg-[#EFEFEB] text-[#0E0E0E]"
                  }`}
                >
                  {isPro
                    ? "FREE • ADMIN APPROVED"
                    : isPending
                      ? "PRO PENDING"
                      : "$0 / FREE"}
                </span>
              </div>
            </div>

            {isPro ? (
              <button
                type="button"
                onClick={() => setPortalOpen(true)}
                className="w-full border border-[#0E0E0E] bg-white px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-white sm:w-auto sm:py-2"
              >
                PLAN DETAILS
              </button>
            ) : isPending ? (
              <button
                type="button"
                disabled={withdrawingRequest}
                onClick={() => void handleWithdrawProRequest()}
                className="w-full border border-[#991b1b] bg-white px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#991b1b] uppercase hover:bg-[#991b1b] hover:text-white disabled:opacity-55 sm:w-auto sm:py-2"
              >
                {withdrawingRequest ? "WITHDRAWING..." : "WITHDRAW REQUEST"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setUpgradeReason("resume_limit")}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#0E0E0E] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27] sm:w-auto"
              >
                <span>
                  {isRejected ? "RE-REQUEST FREE PRO" : "REQUEST FREE PRO"}
                </span>
                <ArrowRightIcon className="h-3 w-3" />
              </button>
            )}
          </div>

          {isPending && (
            <div className="mt-4 border border-[#0E0E0E] bg-[#0E0E0E] px-4 py-3 text-[#F5F5F2]">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-amber-300 uppercase">
                PRO ACCESS REQUEST PENDING ADMIN APPROVAL
              </p>
              <p className="mt-1 font-mono text-[10px] text-[#C8C8C0]">
                REQUESTED:{" "}
                {user.proRequestedAt
                  ? new Date(user.proRequestedAt).toLocaleString("en-US")
                  : "Recently"}
              </p>
              {user.proRequestNote && (
                <p className="mt-1.5 border-l-2 border-white/40 pl-2.5 text-[12px] text-[#EFEFEB]">
                  {user.proRequestNote}
                </p>
              )}
            </div>
          )}

          {isRejected && (
            <div className="mt-4 border-l-2 border-[#991b1b] bg-[#991b1b]/10 px-4 py-3 text-[12.5px] text-[#991b1b]">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                PRO ACCESS REQUEST NOT APPROVED
              </p>
              {user.proReviewNote && (
                <p className="mt-1">Admin note: {user.proReviewNote}</p>
              )}
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border border-[#0E0E0E]/12 bg-[#F7F7F5] p-4">
              <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#666660] uppercase">
                SAVED RESUMES
              </p>
              <p className="mt-1.5 font-mono text-[22px] font-bold">
                {resumes.length}{" "}
                <span className="text-[12px] font-normal text-[#666660]">
                  / {isPro ? "∞" : PRICING.free.limits.maxResumes}
                </span>
              </p>
            </div>
            <div className="border border-[#0E0E0E]/12 bg-[#F7F7F5] p-4">
              <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#666660] uppercase">
                AI USES THIS MONTH
              </p>
              <p className="mt-1.5 font-mono text-[22px] font-bold">
                {usage.aiUsesThisMonth}{" "}
                <span className="text-[12px] font-normal text-[#666660]">
                  / {isPro ? "∞" : PRICING.free.limits.aiUsesPerMonth}
                </span>
              </p>
            </div>
            <div className="border border-[#0E0E0E]/12 bg-[#F7F7F5] p-4">
              <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#666660] uppercase">
                PDF PRINT OPENS THIS MONTH
              </p>
              <p className="mt-1.5 font-mono text-[22px] font-bold">
                {usage.printDialogOpensThisMonth}{" "}
                <span className="text-[12px] font-normal text-[#666660]">
                  /{" "}
                  {isPro ||
                  !Number.isFinite(PRICING.free.limits.printDialogOpensPerMonth)
                    ? "∞"
                    : PRICING.free.limits.printDialogOpensPerMonth}
                </span>
              </p>
            </div>
          </div>

          <p className="mt-4 text-[12.5px] leading-relaxed text-[#52524E]">
            <strong>Downgrade Guarantee:</strong> If your Pro access is ever downgraded to
            Free, none of your resumes are deleted — your {PRICING.free.limits.maxResumes}{" "}
            most recently updated resumes remain editable and additional resumes stay
            safely readable.
          </p>
        </section>

        {/* 3. Session & Data Controls */}
        <section className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-4 sm:p-6">
          <div className="border-b border-[#0E0E0E]/10 pb-3">
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#666660] uppercase">
              03 SESSION &amp; DATA CONTROLS
            </p>
            <h2 className="mt-1 text-[15px] font-bold tracking-[0.1em] uppercase sm:text-[16px]">
              SIGN OUT OR DELETE WORKSPACE DATA
            </h2>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 border-b border-[#0E0E0E]/10 pb-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[13.5px] font-semibold text-[#0E0E0E]">
                Sign Out of This Device
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#52524E]">
                Ends your active session on this device and disconnects live workspace sync.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 border border-[#0E0E0E] bg-white px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-white sm:w-auto sm:py-2"
            >
              <span>SIGN OUT</span>
            </button>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[13.5px] font-semibold text-[#991b1b]">
                Delete Workspace Data
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#52524E]">
                Permanently deletes your profile, all saved resumes, and usage history from
                your account, then signs you out.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 border border-[#991b1b] bg-white px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#991b1b] uppercase hover:bg-[#991b1b] hover:text-white sm:w-auto sm:py-2"
            >
              <TrashIcon />
              <span>DELETE WORKSPACE</span>
            </button>
          </div>
        </section>
      </div>

      {/* Manage Plan Modal */}
      {portalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[90dvh] w-full max-w-[460px] flex-col border border-[#0E0E0E] bg-[#FDFDFB] text-[#0E0E0E] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between bg-[#0E0E0E] px-4 py-3.5 text-[#F5F5F2] sm:px-5 sm:py-4">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#BDBDB5] uppercase">
                  PLAN ACCESS DETAILS
                </p>
                <h3 className="mt-0.5 text-[15px] font-bold tracking-[0.12em] uppercase sm:text-[16px]">
                  {APP_NAME} PRO ($0 / FREE)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPortalOpen(false)}
                aria-label="Close plan details"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-white/20 text-[#F5F5F2] hover:bg-white hover:text-[#0E0E0E] sm:h-7 sm:w-7"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              <div className="border border-[#0E0E0E]/15 bg-[#EFEFEB] p-4 font-mono text-[11px]">
                <p className="text-[#52524E]">
                  STATUS: {user.subscriptionStatus.toUpperCase()}
                </p>
                <p className="mt-1 text-[#0E0E0E]">
                  PLAN TIER: PRO UNLIMITED ($0 / FREE &bull; ADMIN APPROVED)
                </p>
                <p className="mt-1 text-[#52524E]">STORAGE: CLOUD SYNCED</p>
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#52524E]">
                Pro access is 100% free and managed by workspace administrators.
                If Pro access is ever revoked, all existing resumes are preserved, keeping
                your {PRICING.free.limits.maxResumes} most recently updated resumes editable
                while extra resumes remain readable.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPortalOpen(false)}
                  className="bg-[#0E0E0E] px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Workspace Confirmation Modal */}
      {deleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90dvh] w-full max-w-[440px] overflow-y-auto border border-[#0E0E0E] bg-[#FDFDFB] p-5 text-[#0E0E0E] shadow-2xl sm:p-6">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#991b1b] uppercase">
              <AlertTriangleIcon className="h-4 w-4" />
              <span>PERMANENT ACTION</span>
            </div>
            <h3 className="mt-2 text-[17px] font-bold tracking-[0.08em] uppercase sm:text-[18px]">
              DELETE YOUR WORKSPACE DATA?
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#52524E]">
              Type <strong className="font-mono text-[#0E0E0E]">DELETE</strong> below to
              permanently remove your profile, resumes, and usage history from your
              account and sign out.
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="mt-4 w-full border border-[#0E0E0E]/30 bg-white px-3.5 py-2 font-mono text-[16px] uppercase outline-none focus:border-[#991b1b] sm:text-[12.5px]"
            />
            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setDeleteOpen(false);
                  setDeleteConfirmText("");
                }}
                className="w-full border border-[#0E0E0E]/25 px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase sm:w-auto sm:py-2"
              >
                CANCEL
              </button>
              <button
                type="button"
                disabled={
                  deleting || deleteConfirmText.trim().toUpperCase() !== "DELETE"
                }
                onClick={handleDeleteAccount}
                className="w-full bg-[#991b1b] px-4 py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-white uppercase disabled:opacity-40 sm:w-auto sm:py-2"
              >
                {deleting ? "DELETING..." : "CONFIRM DELETE"}
              </button>
            </div>
          </div>
        </div>
      )}

      <UpgradeModal
        open={upgradeReason !== null}
        reason={upgradeReason}
        onClose={() => setUpgradeReason(null)}
      />
    </main>
  );
}
