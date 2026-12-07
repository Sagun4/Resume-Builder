"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import { useMockWorkspace } from "@/lib/store/mock-workspace";

export function AppNavbar() {
  const pathname = usePathname();
  const { user, setPlan, resumes } = useMockWorkspace();

  const firstResumeId = resumes[0]?.id;

  const isDashboard = pathname === ROUTES.dashboard;
  const isEditor = pathname.startsWith("/resumes/");
  const isSettings = pathname === ROUTES.settings;

  return (
    <header className="no-print sticky top-0 z-40 w-full">
      {/* Prototype mode status strip */}
      <div className="bg-[#0E0E0E] text-[#F5F5F2]">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase sm:px-6">
          <span className="truncate text-[#C8C8C0]">
            WORKSPACE PROTOTYPE &bull; LOCAL MOCK DATA &bull; SIMULATED AI &amp; BILLING
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-[#9A9A92] sm:inline">DEMO PLAN:</span>
            <div className="inline-flex border border-white/25 p-0.5">
              <button
                type="button"
                onClick={() => setPlan("free")}
                className={`px-2 py-0.5 text-[9.5px] transition-colors ${
                  user.plan === "free"
                    ? "bg-[#F5F5F2] font-bold text-[#0E0E0E]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                FREE
              </button>
              <button
                type="button"
                onClick={() => setPlan("pro")}
                className={`px-2 py-0.5 text-[9.5px] transition-colors ${
                  user.plan === "pro"
                    ? "bg-[#F5F5F2] font-bold text-[#0E0E0E]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                PRO $9
              </button>
            </div>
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

            <nav aria-label="Workspace navigation" className="flex items-center gap-1 sm:gap-2">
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
              {user.plan === "pro" ? "PRO PLAN" : "FREE PLAN"}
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
