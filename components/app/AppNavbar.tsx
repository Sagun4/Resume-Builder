"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import { useWorkspace } from "@/lib/store/workspace";
import { CloseIcon, MenuIcon } from "@/components/landing/EditorialIcons";

export function AppNavbar() {
  const pathname = usePathname();
  const { user, isAdmin, resumes, realtimeStatus, signOut } = useWorkspace();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const firstResumeId = resumes[0]?.id;

  const isDashboard = pathname === ROUTES.dashboard;
  const isEditor = pathname.startsWith("/resumes/");
  const isSettings = pathname === ROUTES.settings;
  const isAdminRoute = pathname === ROUTES.admin;
  const planBadgeLabel =
    user.plan === "pro"
      ? "PRO PLAN"
      : user.proRequestStatus === "pending"
        ? "PRO PENDING"
        : "FREE PLAN";

  const syncShortLabel =
    realtimeStatus === "live"
      ? "LIVE"
      : realtimeStatus === "stale"
        ? "RECONNECTING"
        : realtimeStatus === "error"
          ? "OFFLINE"
          : "SYNCING";

  const syncLabel = `CLOUD SYNC: ${syncShortLabel}`;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  return (
    <header className="no-print sticky top-0 z-40 w-full">
      {/* Live workspace sync status strip */}
      <div className="bg-[#0E0E0E] text-[#F5F5F2]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2.5 px-3.5 py-1.5 font-mono text-[9.5px] tracking-[0.12em] uppercase sm:gap-4 sm:px-6 sm:text-[10px] sm:tracking-[0.14em]">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                realtimeStatus === "live"
                  ? "bg-emerald-400"
                  : realtimeStatus === "error"
                    ? "bg-red-400"
                    : "bg-amber-300"
              }`}
              aria-hidden="true"
            />
            <span className="truncate text-[#C8C8C0]">
              <span className="sm:hidden">{syncShortLabel}</span>
              <span className="hidden sm:inline">{syncLabel}</span> &bull;{" "}
              {user.email}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <span className="hidden text-[#9A9A92] sm:inline">
              {planBadgeLabel}
            </span>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="whitespace-nowrap border border-white/25 px-2 py-0.5 text-[9px] text-white/85 transition-colors hover:bg-[#F5F5F2] hover:text-[#0E0E0E] disabled:opacity-50 sm:px-2.5 sm:text-[9.5px]"
            >
              {signingOut ? "SIGNING OUT..." : "SIGN OUT"}
            </button>
          </div>
        </div>
      </div>

      {/* Main app bar */}
      <div className="border-b border-[#0E0E0E]/12 bg-[#EAEAE6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-3 sm:gap-6 md:gap-8">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close workspace menu" : "Open workspace menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#0E0E0E]/20 text-[#0E0E0E] transition-colors hover:bg-[#0E0E0E] hover:text-white md:hidden"
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>

            <Link
              href={ROUTES.home}
              className="whitespace-nowrap text-[17px] font-bold tracking-[0.18em] text-[#0E0E0E] uppercase sm:text-[20px] sm:tracking-[0.22em]"
            >
              {APP_NAME}
            </Link>

            <nav
              aria-label="Workspace navigation"
              className="hidden items-center gap-1 md:flex lg:gap-2"
            >
              <Link
                href={ROUTES.dashboard}
                className={`px-3 py-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors ${
                  isDashboard
                    ? "bg-[#0E0E0E] text-[#F5F5F2]"
                    : "text-[#0E0E0E]/70 hover:bg-[#0E0E0E]/8 hover:text-[#0E0E0E]"
                }`}
              >
                DASHBOARD
              </Link>
              {firstResumeId && (
                <Link
                  href={`/resumes/${firstResumeId}`}
                  className={`px-3 py-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors ${
                    isEditor
                      ? "bg-[#0E0E0E] text-[#F5F5F2]"
                      : "text-[#0E0E0E]/70 hover:bg-[#0E0E0E]/8 hover:text-[#0E0E0E]"
                  }`}
                >
                  EDITOR
                </Link>
              )}
              <Link
                href={ROUTES.settings}
                className={`px-3 py-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors ${
                  isSettings
                    ? "bg-[#0E0E0E] text-[#F5F5F2]"
                    : "text-[#0E0E0E]/70 hover:bg-[#0E0E0E]/8 hover:text-[#0E0E0E]"
                }`}
              >
                SETTINGS
              </Link>
              {isAdmin && (
                <Link
                  href={ROUTES.admin}
                  className={`px-3 py-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors ${
                    isAdminRoute
                      ? "bg-[#0E0E0E] text-[#F5F5F2]"
                      : "text-[#0E0E0E]/70 hover:bg-[#0E0E0E]/8 hover:text-[#0E0E0E]"
                  }`}
                >
                  ADMIN
                </Link>
              )}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
            <span
              className={`inline-flex whitespace-nowrap border px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase sm:px-2.5 sm:text-[10px] sm:tracking-[0.14em] ${
                user.plan === "pro"
                  ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                  : "border-[#0E0E0E]/25 bg-[#FDFDFB] text-[#0E0E0E]"
              }`}
            >
              {planBadgeLabel}
            </span>

            <Link
              href={ROUTES.home}
              className="hidden whitespace-nowrap border-b border-[#0E0E0E]/50 pb-0.5 font-mono text-[10px] tracking-[0.14em] text-[#0E0E0E]/80 uppercase transition-colors hover:border-[#0E0E0E] hover:text-[#0E0E0E] md:inline-block"
            >
              LANDING PAGE
            </Link>
          </div>
        </div>

        {/* Mobile Workspace Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="max-h-[calc(100dvh-96px)] overflow-y-auto border-t border-[#0E0E0E]/12 bg-[#EAEAE6] px-4 py-4 shadow-xl md:hidden">
            <nav aria-label="Mobile workspace navigation" className="flex flex-col gap-1.5">
              <Link
                href={ROUTES.dashboard}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                  isDashboard
                    ? "bg-[#0E0E0E] text-[#F5F5F2]"
                    : "border border-transparent text-[#0E0E0E] hover:bg-[#0E0E0E]/8"
                }`}
              >
                DASHBOARD
              </Link>
              {firstResumeId && (
                <Link
                  href={`/resumes/${firstResumeId}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    isEditor
                      ? "bg-[#0E0E0E] text-[#F5F5F2]"
                      : "border border-transparent text-[#0E0E0E] hover:bg-[#0E0E0E]/8"
                  }`}
                >
                  RESUME EDITOR
                </Link>
              )}
              <Link
                href={ROUTES.settings}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                  isSettings
                    ? "bg-[#0E0E0E] text-[#F5F5F2]"
                    : "border border-transparent text-[#0E0E0E] hover:bg-[#0E0E0E]/8"
                }`}
              >
                SETTINGS
              </Link>
              {isAdmin && (
                <Link
                  href={ROUTES.admin}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    isAdminRoute
                      ? "bg-[#0E0E0E] text-[#F5F5F2]"
                      : "border border-transparent text-[#0E0E0E] hover:bg-[#0E0E0E]/8"
                  }`}
                >
                  ADMIN CONSOLE
                </Link>
              )}

              <div className="mt-2 border-t border-[#0E0E0E]/12 pt-3">
                <Link
                  href={ROUTES.home}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 font-mono text-[10.5px] tracking-[0.16em] text-[#52524E] uppercase hover:text-[#0E0E0E]"
                >
                  &larr; BACK TO LANDING PAGE
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
