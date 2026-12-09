import Link from "next/link";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import { AuthAwareLink } from "./AuthAwareLink";
import { ArrowRightIcon } from "./EditorialIcons";

export function MarketingFooter() {
  return (
    <footer className="bg-[#0E0E0E] text-[#F5F5F2]">
      {/* High-Contrast Closing Editorial CTA Band */}
      <div className="border-b border-white/12">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-7 px-4 py-12 sm:gap-8 sm:px-8 sm:py-16 lg:flex-row lg:items-end lg:py-20">
          <div>
            <p className="font-mono text-[10px] tracking-[0.24em] text-[#9E9E96] uppercase sm:text-[10.5px]">
              READY IN MINUTES
            </p>
            <h2 className="mt-3 max-w-2xl text-[28px] font-extrabold leading-[0.98] tracking-[-0.025em] text-[#F5F5F2] uppercase sm:text-[48px]">
              ONE CLEAN PAGE.
              <br />
              ZERO PARSER TRAPS.
            </h2>
          </div>

          <div className="flex w-full flex-col items-start gap-4 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
            <AuthAwareLink
              href={ROUTES.signUp}
              authedHref={ROUTES.dashboard}
              authedChildren={
                <>
                  <span>OPEN WORKSPACE</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </>
              }
              className="inline-flex w-full items-center justify-center gap-2.5 bg-[#F5F5F2] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#0E0E0E] uppercase transition-colors hover:bg-white sm:w-auto sm:px-8 sm:py-4"
            >
              <span>CREATE FREE RESUME</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </AuthAwareLink>
            <AuthAwareLink
              href={ROUTES.signIn}
              authedHref={ROUTES.dashboard}
              authedChildren="DASHBOARD"
              className="border-b border-white/60 pb-1 text-[11px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-colors hover:border-white"
            >
              SIGN IN
            </AuthAwareLink>
          </div>
        </div>
      </div>

      {/* Minimal Architectural Footer */}
      <div className="mx-auto max-w-[1440px] px-4 py-9 sm:px-8 sm:py-10">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-center md:gap-8">
          <div>
            <Link
              href={ROUTES.home}
              className="text-[19px] font-bold tracking-[0.22em] text-white uppercase sm:text-[20px]"
            >
              {APP_NAME}
            </Link>
            <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-[#9A9A92]">
              Fast, single-column ATS-friendly AI resume builder with deterministic scoring,
              JD keyword matching, and text-selectable PDF export.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-[11px] tracking-[0.16em] text-[#C8C8C0] uppercase sm:gap-x-8 sm:gap-y-3">
            <a href="#features" className="py-0.5 transition-colors hover:text-white">
              Features
            </a>
            <a href="#ats-studio" className="py-0.5 transition-colors hover:text-white">
              ATS Studio
            </a>
            <a href="#templates" className="py-0.5 transition-colors hover:text-white">
              Templates
            </a>
            <a href="#pricing" className="py-0.5 transition-colors hover:text-white">
              Pricing
            </a>
            <Link href={ROUTES.privacy} className="py-0.5 transition-colors hover:text-white">
              Privacy
            </Link>
            <Link href={ROUTES.terms} className="py-0.5 transition-colors hover:text-white">
              Terms
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[10px] tracking-[0.14em] text-[#7D7D76] uppercase sm:flex-row">
          <p>&copy; 2026 {APP_NAME}. ALL RIGHTS RESERVED.</p>
          <p>SINGLE-COLUMN ATS ARCHITECTURE &bull; US LETTER &amp; A4</p>
        </div>
      </div>
    </footer>
  );
}
