"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PRICING, ROUTES } from "@/lib/config/app";
import {
  useMockWorkspace,
  type EntitlementBlockReason,
} from "@/lib/store/mock-workspace";
import {
  AlertTriangleIcon,
  RefreshIcon,
  TrashIcon,
} from "@/components/app/AppIcons";
import { UpgradeModal } from "@/components/app/UpgradeModal";
import { ArrowRightIcon, CloseIcon } from "@/components/landing/EditorialIcons";

export function SettingsClient() {
  const router = useRouter();
  const {
    user,
    resumes,
    usage,
    setPlan,
    updateUserProfile,
    resetDemoWorkspace,
  } = useMockWorkspace();

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [profileSaved, setProfileSaved] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<EntitlementBlockReason | null>(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const isPro = user.plan === "pro";

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      fullName: fullName.trim() || "Elena Vance",
      email: email.trim() || "elena.vance@domain.com",
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2400);
  };

  const handleSimulateCancelPro = () => {
    setPlan("free");
    setPortalOpen(false);
    setStatusBanner(
      "Simulated subscription canceled — downgraded to Free. All existing resumes remain preserved."
    );
  };

  const handleResetDemo = () => {
    resetDemoWorkspace();
    setFullName("Elena Vance");
    setEmail("elena.vance@domain.com");
    setStatusBanner("Demo workspace reset to initial starter resume and quotas.");
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText.trim().toUpperCase() !== "DELETE") return;
    resetDemoWorkspace();
    setDeleteOpen(false);
    router.push(ROUTES.home);
  };

  return (
    <main className="mx-auto max-w-[1040px] px-4 py-8 sm:px-6 lg:py-10">
      <div className="border-b border-[#0E0E0E]/12 pb-6">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#666660] uppercase">
          ACCOUNT &amp; BILLING
        </p>
        <h1 className="mt-1.5 text-[30px] font-extrabold leading-none tracking-[-0.02em] text-[#0E0E0E] uppercase sm:text-[36px]">
          WORKSPACE SETTINGS
        </h1>
      </div>

      {statusBanner && (
        <div className="mt-6 flex items-center justify-between gap-4 border border-[#0E0E0E] bg-[#0E0E0E] px-5 py-3.5 font-mono text-[10.5px] tracking-[0.12em] text-[#F5F5F2] uppercase">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-white/70 hover:text-white"
            aria-label="Dismiss status message"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {/* 1. Profile Info */}
        <section className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-6">
          <div className="border-b border-[#0E0E0E]/10 pb-3">
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#666660] uppercase">
              01 IDENTITY (SIMULATED)
            </p>
            <h2 className="mt-1 text-[16px] font-bold tracking-[0.1em] uppercase">
              ACCOUNT PROFILE
            </h2>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full border border-[#0E0E0E]/20 bg-white px-3.5 py-2.5 text-[13.5px] outline-none focus:border-[#0E0E0E]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full border border-[#0E0E0E]/20 bg-white px-3.5 py-2.5 text-[13.5px] outline-none focus:border-[#0E0E0E]"
              />
            </div>

            <div className="flex items-center gap-4 pt-1 sm:col-span-2">
              <button
                type="submit"
                className="bg-[#0E0E0E] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27]"
              >
                SAVE CHANGES
              </button>
              {profileSaved && (
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#0f766e] uppercase">
                  SAVED LOCALLY ✓
                </span>
              )}
            </div>
          </form>
        </section>

        {/* 2. Plan & Billing */}
        <section className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0E0E0E]/10 pb-4">
            <div>
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#666660] uppercase">
                02 SUBSCRIPTION &amp; QUOTAS
              </p>
              <div className="mt-1 flex items-center gap-2.5">
                <h2 className="text-[16px] font-bold tracking-[0.1em] uppercase">
                  CURRENT PLAN: {isPro ? "PRO" : "FREE"}
                </h2>
                <span
                  className={`px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.14em] uppercase ${
                    isPro
                      ? "bg-[#0E0E0E] text-[#F5F5F2]"
                      : "border border-[#0E0E0E]/25 bg-[#EFEFEB] text-[#0E0E0E]"
                  }`}
                >
                  {isPro ? "$9 / MONTH" : "$0 / FOREVER"}
                </span>
              </div>
            </div>

            {isPro ? (
              <button
                type="button"
                onClick={() => setPortalOpen(true)}
                className="border border-[#0E0E0E] bg-white px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-white"
              >
                MANAGE BILLING (PORTAL)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setUpgradeReason("resume_limit")}
                className="inline-flex items-center gap-2 bg-[#0E0E0E] px-5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27]"
              >
                <span>UPGRADE TO PRO ($9/MO)</span>
                <ArrowRightIcon className="h-3 w-3" />
              </button>
            )}
          </div>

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
                  / {isPro ? "∞" : PRICING.free.limits.printDialogOpensPerMonth}
                </span>
              </p>
            </div>
          </div>

          <p className="mt-4 text-[12.5px] leading-relaxed text-[#52524E]">
            <strong>Downgrade Guarantee:</strong> If you ever downgrade from Pro to Free,
            none of your resumes are deleted — your most recently updated resume remains
            editable and additional resumes stay safely readable.
          </p>
        </section>

        {/* 3. Prototype Reset & Delete Account */}
        <section className="border border-[#0E0E0E]/16 bg-[#FDFDFB] p-6">
          <div className="border-b border-[#0E0E0E]/10 pb-3">
            <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#666660] uppercase">
              03 DATA CONTROLS
            </p>
            <h2 className="mt-1 text-[16px] font-bold tracking-[0.1em] uppercase">
              RESET OR DELETE ACCOUNT
            </h2>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 border-b border-[#0E0E0E]/10 pb-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[13.5px] font-semibold text-[#0E0E0E]">
                Reset Prototype Demo Data
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#52524E]">
                Restores the original sample resume, Free plan state, and monthly usage
                meters in local storage.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex shrink-0 items-center gap-2 border border-[#0E0E0E] bg-white px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#0E0E0E] hover:text-white"
            >
              <RefreshIcon />
              <span>RESET DEMO DATA</span>
            </button>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[13.5px] font-semibold text-[#991b1b]">
                Delete Account
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#52524E]">
                Permanently removes your simulated profile, all saved resumes, and usage
                history.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex shrink-0 items-center gap-2 border border-[#991b1b] bg-white px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#991b1b] uppercase hover:bg-[#991b1b] hover:text-white"
            >
              <TrashIcon />
              <span>DELETE ACCOUNT</span>
            </button>
          </div>
        </section>
      </div>

      {/* Simulated Stripe Billing Portal Modal */}
      {portalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[460px] border border-[#0E0E0E] bg-[#FDFDFB] text-[#0E0E0E] shadow-2xl">
            <div className="flex items-center justify-between bg-[#0E0E0E] px-5 py-4 text-[#F5F5F2]">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#BDBDB5] uppercase">
                  SIMULATED STRIPE CUSTOMER PORTAL
                </p>
                <h3 className="mt-0.5 text-[16px] font-bold tracking-[0.12em] uppercase">
                  CRAFTCV PRO ($9/MO)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPortalOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center border border-white/20 text-[#F5F5F2] hover:bg-white hover:text-[#0E0E0E]"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="border border-[#0E0E0E]/15 bg-[#EFEFEB] p-4 font-mono text-[11px]">
                <p className="text-[#52524E]">STATUS: ACTIVE (DEMO)</p>
                <p className="mt-1 text-[#0E0E0E]">PAYMENT METHOD: VISA •••• 4242</p>
                <p className="mt-1 text-[#52524E]">BILLING CYCLE: MONTHLY ($9.00 USD)</p>
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#52524E]">
                Test downgrading to Free below. If you created multiple resumes on Pro,
                you&apos;ll see CraftCV&apos;s read-only data preservation behavior in
                action.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPortalOpen(false)}
                  className="border border-[#0E0E0E]/25 px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase"
                >
                  KEEP PRO
                </button>
                <button
                  type="button"
                  onClick={handleSimulateCancelPro}
                  className="bg-[#991b1b] px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#7f1d1d]"
                >
                  CANCEL &amp; DOWNGRADE TO FREE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {deleteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[440px] border border-[#0E0E0E] bg-[#FDFDFB] p-6 text-[#0E0E0E] shadow-2xl">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[#991b1b] uppercase">
              <AlertTriangleIcon className="h-4 w-4" />
              <span>PERMANENT ACTION</span>
            </div>
            <h3 className="mt-2 text-[18px] font-bold tracking-[0.08em] uppercase">
              DELETE YOUR ACCOUNT?
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#52524E]">
              Type <strong className="font-mono text-[#0E0E0E]">DELETE</strong> below to
              confirm clearing all local workspace data and returning to the landing page.
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="mt-4 w-full border border-[#0E0E0E]/30 bg-white px-3.5 py-2 font-mono text-[12.5px] uppercase outline-none focus:border-[#991b1b]"
            />
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  setDeleteConfirmText("");
                }}
                className="border border-[#0E0E0E]/25 px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase"
              >
                CANCEL
              </button>
              <button
                type="button"
                disabled={deleteConfirmText.trim().toUpperCase() !== "DELETE"}
                onClick={handleDeleteAccount}
                className="bg-[#991b1b] px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] text-white uppercase disabled:opacity-40"
              >
                CONFIRM DELETE
              </button>
            </div>
          </div>
        </div>
      )}

      <UpgradeModal
        open={upgradeReason !== null}
        reason={upgradeReason}
        onClose={() => setUpgradeReason(null)}
        onUpgraded={() =>
          setStatusBanner("Pro plan activated in prototype mode — all features unlocked.")
        }
      />
    </main>
  );
}
