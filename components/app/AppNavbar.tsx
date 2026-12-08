"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import { useWorkspace } from "@/lib/store/workspace";

export function AppNavbar() {
  const pathname = usePathname();
  const { user, isAdmin, resumes, realtimeStatus, signOut } = useWorkspace();
  const [signingOut, setSigningOut] = useState(false);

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

  const syncLabel =
    realtimeStatus === "live"
      ? "NEON REALTIME: LIVE"
      : realtimeStatus === "stale"
        ? "NEON REALTIME: RECONNECTING"
        : realtimeStatus === "error"
          ? "NEON REALTIME: OFFLINE"
          : "NEON REALTIME: SYNCING";

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  return (
    <header className="no-print sticky top-0 z-40 w-full">
      {/* Live Neon backend status strip */}
      <div className="bg-[#0E0E0E] text-[#F5F5F2]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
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
              {syncLabel} &bull; {user.email}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-[#9A9A92] sm:inline">
              {planBadgeLabel}
            </span>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="border border-white/25 px-2.5 py-0.5 text-[9.5px] text-white/85 transition-colors hover:bg-[#F5F5F2] hover:text-[#0E0E0E] disabled:opacity-50"
            >
              {signingOut ? "SIGNING OUT..." : "SIGN OUT"}
            </button>
          </div>
        </div>
      </div>

      {/* Main app bar */}
      <div className="border-b border-[#0E0E0E]/12 bg-[#EAEAE6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6 sm:gap-8">
            <Link
              href={ROUTES.dashboard}
              className="text-[18px] font-bold tracking-[0.22em] text-[#0E0E0E] uppercase sm:text-[20px]"
            >
              {APP_NAME}
            </Link>

            <nav
              aria-label="Workspace navigation"
              className="flex items-center gap-1 sm:gap-2"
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
                  className={`hidden px-3 py-1.5 font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors sm:inline-flex ${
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

          <div className="flex items-center gap-3 sm:gap-4">
            <span
              className={`hidden border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase md:inline-flex ${
                user.plan === "pro"
                  ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                  : "border-[#0E0E0E]/25 bg-[#FDFDFB] text-[#0E0E0E]"
              }`}
            >
              {planBadgeLabel}
            </span>

            <Link
              href={ROUTES.home}
              className="border-b border-[#0E0E0E]/50 pb-0.5 font-mono text-[10px] tracking-[0.14em] text-[#0E0E0E]/80 uppercase transition-colors hover:border-[#0E0E0E] hover:text-[#0E0E0E]"
            >
              LANDING PAGE
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
