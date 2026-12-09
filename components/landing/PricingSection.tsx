import { PRICING, ROUTES } from "@/lib/config/app";
import { AuthAwareLink } from "./AuthAwareLink";
import { ArrowRightIcon, CheckMarkIcon } from "./EditorialIcons";

export function PricingSection() {
  return (
    <section
      id="pricing"
      aria-label="Free and Pro pricing plans"
      className="border-t border-[#0E0E0E]/10 bg-[#EAEAE6] text-[#0E0E0E]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:py-24">
        {/* Editorial Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#52524E] uppercase sm:text-[10.5px] sm:tracking-[0.24em]">
            SIMPLE TIERS &bull; NO HIDDEN FEES
          </p>
          <h2 className="mt-3 text-[28px] font-extrabold leading-[1.04] tracking-[-0.02em] text-[#0E0E0E] uppercase sm:text-[44px]">
            START FREE. TAILOR WITHOUT LIMITS.
          </h2>
          <p className="mt-4 text-[14px] leading-[1.65] text-[#52524E] sm:text-[14.5px]">
            Get every Pro feature — all 3 templates, unlimited PDF exports, up to{" "}
            {PRICING.free.limits.maxResumes} resumes, and{" "}
            {PRICING.free.limits.aiUsesPerMonth} AI uses/month — included on Free. Request
            free Pro access anytime for unlimited resumes and unlimited AI generations.
          </p>
        </div>

        {/* Two Stark High-Contrast Architectural Pricing Cards */}
        <div className="mx-auto mt-10 grid max-w-[980px] grid-cols-1 gap-6 sm:mt-12 sm:gap-7 md:grid-cols-2">
          {/* FREE PLAN */}
          <div className="flex flex-col justify-between border border-[#0E0E0E] bg-[#FDFDFB] p-5 sm:p-9">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] tracking-[0.2em] text-[#52524E] uppercase">
                  {PRICING.free.badge}
                </span>
                <span className="border border-[#0E0E0E]/20 px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-[#0E0E0E] uppercase">
                  NO CARD NEEDED
                </span>
              </div>

              <h3 className="mt-4 text-[22px] font-bold tracking-[0.12em] text-[#0E0E0E] uppercase">
                {PRICING.free.name}
              </h3>

              <div className="mt-4 flex items-baseline gap-1.5 border-b border-[#0E0E0E]/12 pb-6">
                <span className="font-mono text-[46px] font-bold leading-none tracking-tight text-[#0E0E0E]">
                  $0
                </span>
                <span className="font-mono text-[11px] tracking-[0.14em] text-[#666660] uppercase">
                  / FOREVER
                </span>
              </div>

              <p className="mt-5 text-[13.5px] leading-[1.6] text-[#52524E]">
                {PRICING.free.subtitle}
              </p>

              <ul className="mt-6 space-y-3">
                {PRICING.free.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-3 text-[13px] leading-[1.5] text-[#262624]"
                  >
                    <CheckMarkIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E0E0E]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9 pt-2">
              <AuthAwareLink
                href={ROUTES.signUp}
                authedHref={ROUTES.dashboard}
                authedChildren={
                  <>
                    <span>OPEN WORKSPACE</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </>
                }
                className="flex w-full items-center justify-center gap-2 border border-[#0E0E0E] bg-transparent px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#0E0E0E] uppercase transition-colors hover:bg-[#0E0E0E] hover:text-[#F5F5F2]"
              >
                <span>START FREE</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </AuthAwareLink>
            </div>
          </div>

          {/* PRO PLAN ($0 / Free with Admin Approval) */}
          <div className="flex flex-col justify-between border border-[#0E0E0E] bg-[#0E0E0E] p-5 text-[#F5F5F2] shadow-[0_28px_60px_-24px_rgba(14,14,14,0.45)] sm:p-9">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] tracking-[0.2em] text-[#BDBDB5] uppercase">
                  {PRICING.pro.badge}
                </span>
                <span className="bg-[#F5F5F2] px-2.5 py-0.5 font-mono text-[9.5px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase">
                  ADMIN APPROVAL
                </span>
              </div>

              <h3 className="mt-4 text-[22px] font-bold tracking-[0.12em] text-[#F5F5F2] uppercase">
                {PRICING.pro.name}
              </h3>

              <div className="mt-4 flex items-baseline gap-1.5 border-b border-white/15 pb-6">
                <span className="font-mono text-[46px] font-bold leading-none tracking-tight text-white">
                  ${PRICING.pro.priceMonthly}
                </span>
                <span className="font-mono text-[11px] tracking-[0.14em] text-[#AEAEA6] uppercase">
                  / FREE &middot; APPROVAL
                </span>
              </div>

              <p className="mt-5 text-[13.5px] leading-[1.6] text-[#C8C8C0]">
                {PRICING.pro.subtitle}
              </p>

              <ul className="mt-6 space-y-3">
                {PRICING.pro.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-3 text-[13px] leading-[1.5] text-[#EFEFEB]"
                  >
                    <CheckMarkIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9 pt-2">
              <AuthAwareLink
                href={`${ROUTES.signUp}?plan=pro`}
                authedHref={`${ROUTES.dashboard}?requestPro=1`}
                className="flex w-full items-center justify-center gap-2 bg-[#F5F5F2] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#0E0E0E] uppercase transition-colors hover:bg-white"
              >
                <span>REQUEST FREE PRO</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </AuthAwareLink>
            </div>
          </div>
        </div>

        {/* Zero-Lock-In Downgrade Promise */}
        <div className="mx-auto mt-10 max-w-[980px] border-t border-[#0E0E0E]/15 pt-6 text-center">
          <p className="font-mono text-[10.5px] leading-[1.7] tracking-[0.12em] text-[#52524E] uppercase">
            100% FREE TO USE &bull; PRO UNLOCKED UPON ADMIN APPROVAL &bull; DOWNGRADING
            NEVER DELETES YOUR EXISTING RESUMES
          </p>
        </div>
      </div>
    </section>
  );
}
