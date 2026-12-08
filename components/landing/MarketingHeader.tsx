"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import {
  CloseIcon,
  MenuIcon,
  ScanTargetIcon,
  SparkleIcon,
  UserMinimalIcon,
} from "./EditorialIcons";

const PRIMARY_NAV = [
  { label: "FEATURES", href: "#features" },
  { label: "ATS STUDIO", href: "#ats-studio" },
  { label: "TEMPLATES", href: "#templates" },
  { label: "PRICING", href: "#pricing" },
];

export function MarketingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const isSignedIn = Boolean(session?.user);

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top matte obsidian utility announcement strip matching reference */}
      <div className="bg-[#0E0E0E] text-[#F5F5F2] border-b border-white/10">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2 text-[10px] tracking-[0.16em] uppercase sm:px-8">
          <p className="truncate font-mono text-[#E8E8E2]">
            ATS-SAFE SINGLE-COLUMN RESUMES &bull; FREE TO START &bull; TEXT-SELECTABLE PDF
          </p>
          <div className="hidden items-center gap-4 text-[#C9C9C2] md:flex">
            <a href="#templates" className="transition-colors hover:text-white">
              3 TEMPLATES
            </a>
            <span className="text-white/25">|</span>
            <a href="#pricing" className="transition-colors hover:text-white">
              PRO FREE (APPROVAL)
            </a>
            <span className="text-white/25">|</span>
            <Link
              href={isSignedIn ? ROUTES.dashboard : ROUTES.signIn}
              className="transition-colors hover:text-white"
            >
              {isSignedIn ? "WORKSPACE" : "SIGN IN"}
            </Link>
          </div>
        </div>
      </div>

      {/* Main editorial navigation bar over alabaster studio surface */}
      <div className="bg-[#EAEAE6]/92 backdrop-blur-md border-b border-[#0E0E0E]/10">
        <div className="mx-auto grid max-w-[1440px] grid-cols-3 items-center px-4 py-4 sm:px-8">
          {/* Left: Primary section navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {PRIMARY_NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[11px] font-medium tracking-[0.15em] text-[#0E0E0E]/80 uppercase transition-colors hover:text-[#0E0E0E]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center border border-[#0E0E0E]/20 text-[#0E0E0E] transition-colors hover:bg-[#0E0E0E] hover:text-white"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>

          {/* Center: Bold architectural wordmark */}
          <div className="flex justify-center">
            <Link
              href={ROUTES.home}
              className="text-[22px] font-bold tracking-[0.22em] text-[#0E0E0E] uppercase sm:text-[26px]"
            >
              {APP_NAME}
            </Link>
          </div>

          {/* Right: Editorial utility actions with thin-stroke icons */}
          <div className="flex items-center justify-end gap-5 sm:gap-6">
            {isSignedIn ? (
              <>
                <Link
                  href={ROUTES.settings}
                  className="hidden items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-[#0E0E0E]/80 uppercase transition-colors hover:text-[#0E0E0E] xl:inline-flex"
                >
                  <UserMinimalIcon className="h-3.5 w-3.5" />
                  <span className="max-w-[140px] truncate">
                    {session?.user?.name || "ACCOUNT"}
                  </span>
                </Link>
                <Link
                  href={ROUTES.dashboard}
                  className="inline-flex items-center gap-1.5 bg-[#0E0E0E] px-3.5 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:px-4"
                >
                  <SparkleIcon className="h-3.5 w-3.5" />
                  <span>OPEN WORKSPACE</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={ROUTES.dashboard}
                  prefetch={false}
                  className="hidden items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-[#0E0E0E]/80 uppercase transition-colors hover:text-[#0E0E0E] xl:inline-flex"
                >
                  <ScanTargetIcon className="h-3.5 w-3.5" />
                  <span>DASHBOARD</span>
                </Link>
                <Link
                  href={ROUTES.signIn}
                  className="hidden items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] text-[#0E0E0E]/80 uppercase transition-colors hover:text-[#0E0E0E] sm:inline-flex"
                >
                  <UserMinimalIcon className="h-3.5 w-3.5" />
                  <span>LOGIN</span>
                </Link>
                <Link
                  href={ROUTES.dashboard}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 bg-[#0E0E0E] px-3.5 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:px-4"
                >
                  <SparkleIcon className="h-3.5 w-3.5" />
                  <span>OPEN APP</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#0E0E0E]/12 bg-[#EAEAE6] px-4 py-5 lg:hidden">
            <nav className="flex flex-col gap-3.5">
              {PRIMARY_NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-[#0E0E0E]/8 pb-2.5 text-[11px] font-medium tracking-[0.18em] text-[#0E0E0E] uppercase"
                >
                  {item.label}
                </a>
              ))}
              <div className="flex items-center gap-3 pt-2">
                {isSignedIn ? (
                  <Link
                    href={ROUTES.dashboard}
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 bg-[#0E0E0E] py-2.5 text-center text-[11px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase"
                  >
                    OPEN WORKSPACE
                  </Link>
                ) : (
                  <>
                    <Link
                      href={ROUTES.signIn}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 border border-[#0E0E0E] py-2.5 text-center text-[11px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase"
                    >
                      LOGIN
                    </Link>
                    <Link
                      href={ROUTES.signUp}
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 bg-[#0E0E0E] py-2.5 text-center text-[11px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase"
                    >
                      BUILD FREE
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
