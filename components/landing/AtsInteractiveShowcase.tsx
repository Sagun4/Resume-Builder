"use client";

import { useState } from "react";
import { PRICING, ROUTES } from "@/lib/config/app";
import { AuthAwareLink } from "./AuthAwareLink";
import { ArrowRightIcon, CheckMarkIcon, SparkleIcon } from "./EditorialIcons";

interface BulletPreset {
  id: string;
  role: string;
  rough: string;
  rewritten: string;
  weakness: string;
  improvement: string;
  beforeScore: number;
  afterScore: number;
}

const BULLET_PRESETS: BulletPreset[] = [
  {
    id: "frontend",
    role: "Frontend Engineer",
    rough:
      "Worked on the checkout pages and helped make them faster for users on mobile.",
    rewritten:
      "Engineered a streamlined Next.js checkout flow, cutting mobile p95 load latency from 1.8s to 390ms and lifting conversion by [19%].",
    weakness: 'Weak opener ("Worked on") and zero measurable impact',
    improvement: "Strong action verb + concrete latency & [X%] metric placeholder",
    beforeScore: 68,
    afterScore: 95,
  },
  {
    id: "product",
    role: "Product Manager",
    rough:
      "Responsible for running user interviews and launching the new onboarding checklist.",
    rewritten:
      "Spearheaded 35+ customer discovery interviews to launch a guided onboarding flow, increasing day-7 activation from 41% to 63%.",
    weakness: 'Passive phrase ("Responsible for") lacks business outcome',
    improvement: "Action verb + sample size + quantifiable activation lift",
    beforeScore: 71,
    afterScore: 96,
  },
  {
    id: "operations",
    role: "Operations Analyst",
    rough:
      "Helped with vendor spreadsheets and made weekly reporting quicker for finance.",
    rewritten:
      "Automated weekly SQL & spreadsheet reconciliation across 18 regional vendors, saving 11 analyst hours/week and cutting billing errors by [28%].",
    weakness: 'Vague opener ("Helped with") with unquantified time savings',
    improvement: "Quantified scope, weekly hours reclaimed & error reduction",
    beforeScore: 65,
    afterScore: 94,
  },
];

const JD_KEYWORDS = [
  { term: "TypeScript", defaultMatched: true },
  { term: "Next.js", defaultMatched: true },
  { term: "React 19", defaultMatched: true },
  { term: "PostgreSQL", defaultMatched: true },
  { term: "Design Systems", defaultMatched: true },
  { term: "Stripe API", defaultMatched: true },
  { term: "OpenTelemetry", defaultMatched: false },
  { term: "Playwright", defaultMatched: false },
  { term: "Drizzle ORM", defaultMatched: false },
];

export function AtsInteractiveShowcase() {
  const [mode, setMode] = useState<"ai" | "jd">("ai");
  const [presetIdx, setPresetIdx] = useState(0);
  const [isRewritten, setIsRewritten] = useState(true);
  const [matchedMap, setMatchedMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(JD_KEYWORDS.map((k) => [k.term, k.defaultMatched]))
  );

  const preset = BULLET_PRESETS[presetIdx];

  const matchedCount = Object.values(matchedMap).filter(Boolean).length;
  const totalKeywords = JD_KEYWORDS.length;
  const jdPercent = Math.round((matchedCount / totalKeywords) * 100);

  // Deterministic live score matching plan.md Section 5.1 breakdown (20 + 30 + 30 + 20 = 100)
  const contactPts = 20;
  const bulletPts = mode === "ai" ? (isRewritten ? 29 : 13) : 28;
  const jdPts = Math.round((matchedCount / totalKeywords) * 30);
  const lengthPts = 19;
  const liveScore =
    mode === "ai"
      ? isRewritten
        ? preset.afterScore
        : preset.beforeScore
      : contactPts + bulletPts + jdPts + lengthPts;

  const ringCircumference = 2 * Math.PI * 30;
  const ringOffset = ringCircumference * (1 - liveScore / 100);

  const toggleKeyword = (term: string) => {
    setMatchedMap((prev) => ({ ...prev, [term]: !prev[term] }));
  };

  return (
    <section
      id="ats-studio"
      aria-label="Live ATS Score and AI Writing Studio"
      className="bg-[#CECEC9] text-[#0E0E0E]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-10">
          {/* LEFT EDITORIAL COPY — GAZU "NEW SEASON / NEW VIBES" Counterpart */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium tracking-[0.26em] text-[#0E0E0E]/75 uppercase">
              REAL-TIME DIAGNOSTICS
            </p>
            <h2 className="mt-3 text-[36px] font-extrabold leading-[0.94] tracking-[-0.025em] text-[#0E0E0E] uppercase sm:mt-4 sm:text-[54px] lg:text-[64px]">
              BEAT THE
              <br />
              FILTERS
            </h2>
            <p className="mt-4 max-w-[400px] text-[14px] leading-[1.68] text-[#333330] sm:mt-5 sm:text-[14.5px]">
              Every keystroke updates a deterministic 0–100 ATS score across contact
              completeness, strong action verbs, measurable metrics, cached job keywords,
              and 1-page fit.
            </p>

            <div className="mt-6 flex flex-col items-start gap-3.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
              <AuthAwareLink
                href={ROUTES.signUp}
                authedHref={ROUTES.dashboard}
                authedChildren={
                  <>
                    <span>OPEN WORKSPACE</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </>
                }
                className="inline-flex w-full items-center justify-center gap-2.5 bg-[#0E0E0E] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:w-auto sm:px-7"
              >
                <span>LAUNCH FREE EDITOR</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </AuthAwareLink>
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#3C3C38] uppercase sm:text-[10.5px]">
                {PRICING.free.limits.aiUsesPerMonth} FREE AI USES / MONTH
              </span>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#0E0E0E]/18 pt-5 sm:mt-10 sm:gap-4 sm:pt-6">
              <div>
                <p className="font-mono text-[17px] font-bold tracking-tight text-[#0E0E0E] sm:text-[20px]">
                  0–100
                </p>
                <p className="mt-1 text-[9px] tracking-[0.1em] text-[#454540] uppercase sm:text-[10px] sm:tracking-[0.14em]">
                  INSTANT SCORE
                </p>
              </div>
              <div>
                <p className="font-mono text-[17px] font-bold tracking-tight text-[#0E0E0E] sm:text-[20px]">
                  150+
                </p>
                <p className="mt-1 text-[9px] tracking-[0.1em] text-[#454540] uppercase sm:text-[10px] sm:tracking-[0.14em]">
                  ACTION VERBS
                </p>
              </div>
              <div>
                <p className="font-mono text-[17px] font-bold tracking-tight text-[#0E0E0E] sm:text-[20px]">
                  0ms
                </p>
                <p className="mt-1 text-[9px] tracking-[0.1em] text-[#454540] uppercase sm:text-[10px] sm:tracking-[0.14em]">
                  SCORING LAG
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT INTERACTIVE MONOCHROME STUDIO PANEL */}
          <div className="lg:col-span-7">
            <div className="border border-[#0E0E0E] bg-[#F7F7F5] shadow-[0_28px_60px_-28px_rgba(14,14,14,0.34)]">
              {/* Top Mode Switcher Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0E0E0E]/15 bg-[#EFEFEB] p-2.5 sm:px-6 sm:py-3">
                <div
                  className="grid w-full grid-cols-2 gap-1.5 sm:flex sm:w-auto sm:items-center"
                  role="tablist"
                  aria-label="Interactive demo mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "ai"}
                    onClick={() => setMode("ai")}
                    className={`px-2 py-2 text-center font-mono text-[9.5px] leading-tight tracking-[0.08em] uppercase transition-colors sm:px-3 sm:py-1.5 sm:text-[10.5px] sm:tracking-[0.14em] ${
                      mode === "ai"
                        ? "bg-[#0E0E0E] text-[#F5F5F2]"
                        : "text-[#0E0E0E]/70 hover:bg-[#0E0E0E]/8 hover:text-[#0E0E0E]"
                    }`}
                  >
                    01 AI BULLET REWRITER
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "jd"}
                    onClick={() => setMode("jd")}
                    className={`px-2 py-2 text-center font-mono text-[9.5px] leading-tight tracking-[0.08em] uppercase transition-colors sm:px-3 sm:py-1.5 sm:text-[10.5px] sm:tracking-[0.14em] ${
                      mode === "jd"
                        ? "bg-[#0E0E0E] text-[#F5F5F2]"
                        : "text-[#0E0E0E]/70 hover:bg-[#0E0E0E]/8 hover:text-[#0E0E0E]"
                    }`}
                  >
                    02 JD KEYWORD MATCHER
                  </button>
                </div>
                <span className="hidden font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase sm:inline">
                  INTERACTIVE PREVIEW
                </span>
              </div>

              {/* Persistent Live Deterministic ATS Score Header */}
              <div className="grid grid-cols-1 items-center gap-5 border-b border-[#0E0E0E]/12 px-4 py-4 sm:grid-cols-12 sm:px-6 sm:py-5">
                <div className="flex items-center gap-4 sm:col-span-5">
                  <div className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center">
                    <svg viewBox="0 0 74 74" className="h-full w-full -rotate-90" aria-hidden="true">
                      <circle
                        cx="37"
                        cy="37"
                        r="30"
                        fill="none"
                        stroke="#0E0E0E"
                        strokeOpacity="0.12"
                        strokeWidth="5"
                      />
                      <circle
                        cx="37"
                        cy="37"
                        r="30"
                        fill="none"
                        stroke="#0E0E0E"
                        strokeWidth="5"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        className="transition-all duration-500 ease-out"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="font-mono text-[20px] font-bold leading-none tabular-nums text-[#0E0E0E]">
                        {liveScore}
                      </span>
                      <span className="block font-mono text-[8px] text-[#767670]">
                        /100
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase">
                      LIVE ATS SCORE
                    </p>
                    <p className="mt-1 text-[13.5px] font-semibold text-[#0E0E0E]">
                      {liveScore >= 90
                        ? "Strong Interview Signal"
                        : "Needs Quantified Impact"}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#666660]">
                      Deterministic &bull; Instant
                    </p>
                  </div>
                </div>

                {/* 4-Pillar Deterministic Breakdown (plan.md Section 5.1) */}
                <div className="grid grid-cols-1 gap-x-5 gap-y-2.5 min-[380px]:grid-cols-2 sm:col-span-7">
                  {[
                    { label: "Contact", value: contactPts, max: 20 },
                    { label: "Verbs & Metrics", value: bulletPts, max: 30 },
                    { label: "JD Keywords", value: jdPts, max: 30 },
                    { label: "1-Page Fit", value: lengthPts, max: 20 },
                  ].map((bar) => (
                    <div key={bar.label}>
                      <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.08em] text-[#454540] uppercase">
                        <span>{bar.label}</span>
                        <span className="font-semibold text-[#0E0E0E] tabular-nums">
                          {bar.value}/{bar.max}
                        </span>
                      </div>
                      <div className="mt-1 h-[3px] w-full bg-[#0E0E0E]/12">
                        <div
                          className="h-full bg-[#0E0E0E] transition-all duration-500 ease-out"
                          style={{ width: `${(bar.value / bar.max) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* TAB BODY */}
              <div className="p-4 sm:p-6">
                {mode === "ai" ? (
                  <div>
                    {/* Preset Role Switcher */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {BULLET_PRESETS.map((item, idx) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setPresetIdx(idx);
                              setIsRewritten(false);
                            }}
                            className={`border px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors ${
                              presetIdx === idx
                                ? "border-[#0E0E0E] bg-[#0E0E0E] text-white"
                                : "border-[#0E0E0E]/20 bg-white text-[#52524E] hover:border-[#0E0E0E]"
                            }`}
                          >
                            {item.role}
                          </button>
                        ))}
                      </div>
                      <span className="font-mono text-[9.5px] tracking-[0.12em] text-[#666660] uppercase">
                        NEVER INVENTS FAKE METRICS
                      </span>
                    </div>

                    {/* Rough Draft vs AI Output Card */}
                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div
                        className={`border p-4 transition-all ${
                          !isRewritten
                            ? "border-[#0E0E0E] bg-white"
                            : "border-[#0E0E0E]/15 bg-[#EFEFEB]/70 opacity-75"
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.14em] text-[#52524E] uppercase">
                          <span>ROUGH NOTE</span>
                          <span className="border border-[#0E0E0E]/25 px-1.5 py-0.5 text-[8.5px]">
                            WARN
                          </span>
                        </div>
                        <p className="mt-2.5 text-[13px] leading-[1.6] text-[#262624]">
                          &ldquo;{preset.rough}&rdquo;
                        </p>
                        <p className="mt-3 border-t border-[#0E0E0E]/10 pt-2 font-mono text-[10px] text-[#666660]">
                          {preset.weakness}
                        </p>
                      </div>

                      <div
                        className={`border p-4 transition-all ${
                          isRewritten
                            ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                            : "border-dashed border-[#0E0E0E]/30 bg-white text-[#52524E]"
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.14em] uppercase">
                          <span className="inline-flex items-center gap-1.5">
                            <SparkleIcon className="h-3 w-3" />
                            <span>GEMINI REWRITE</span>
                          </span>
                          <span
                            className={`px-1.5 py-0.5 text-[8.5px] ${
                              isRewritten
                                ? "bg-white text-[#0E0E0E]"
                                : "border border-[#0E0E0E]/25 text-[#52524E]"
                            }`}
                          >
                            {isRewritten ? "PASS" : "READY"}
                          </span>
                        </div>
                        <p
                          className={`mt-2.5 text-[13px] leading-[1.6] ${
                            isRewritten ? "text-[#F5F5F2]" : "text-[#666660]"
                          }`}
                        >
                          &ldquo;{preset.rewritten}&rdquo;
                        </p>
                        <p
                          className={`mt-3 border-t pt-2 font-mono text-[10px] ${
                            isRewritten
                              ? "border-white/15 text-[#BDBDB5]"
                              : "border-[#0E0E0E]/10 text-[#767670]"
                          }`}
                        >
                          {preset.improvement}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Rewrite Toggle Bar */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#0E0E0E]/12 pt-4">
                      <p className="font-mono text-[10px] tracking-[0.1em] text-[#52524E] uppercase">
                        CHECKLIST:{" "}
                        <strong className="text-[#0E0E0E]">
                          {isRewritten
                            ? "ACTION VERB + METRIC PASS"
                            : "FIX WEAK OPENER (+27 PTS)"}
                        </strong>
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsRewritten((prev) => !prev)}
                        className="inline-flex w-full items-center justify-center gap-2 bg-[#0E0E0E] px-4 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] sm:w-auto sm:py-2"
                      >
                        <SparkleIcon className="h-3.5 w-3.5" />
                        <span>
                          {isRewritten ? "COMPARE ROUGH DRAFT" : "APPLY AI REWRITE"}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-[9.5px] tracking-[0.14em] text-[#52524E] uppercase">
                          TARGET JOB ATTACHED (1-TO-1 CACHED EXTRACTION)
                        </p>
                        <p className="mt-0.5 text-[14px] font-semibold text-[#0E0E0E]">
                          Senior Product Engineer &mdash; Northstar Cloud
                        </p>
                      </div>
                      <div className="border border-[#0E0E0E] bg-[#0E0E0E] px-3 py-1.5 text-right text-white">
                        <span className="block font-mono text-[14px] font-bold leading-none tabular-nums">
                          {jdPercent}%
                        </span>
                        <span className="font-mono text-[8px] tracking-[0.12em] text-[#C8C8C0] uppercase">
                          MATCH ({matchedCount}/{totalKeywords})
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-[12px] text-[#52524E]">
                      Click any missing keyword below to simulate weaving it into your
                      resume and watch your deterministic ATS score update live:
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {JD_KEYWORDS.map((item) => {
                        const matched = matchedMap[item.term];
                        return (
                          <button
                            key={item.term}
                            type="button"
                            onClick={() => toggleKeyword(item.term)}
                            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] tracking-[0.06em] transition-all ${
                              matched
                                ? "border-[#0E0E0E] bg-[#0E0E0E] text-[#F5F5F2]"
                                : "border-dashed border-[#0E0E0E]/45 bg-white text-[#0E0E0E] hover:border-[#0E0E0E] hover:bg-[#EAEAE6]"
                            }`}
                          >
                            {matched ? (
                              <CheckMarkIcon className="h-3 w-3" />
                            ) : (
                              <span className="font-bold">+</span>
                            )}
                            <span>{item.term}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#0E0E0E]/12 pt-3.5 font-mono text-[10px] tracking-[0.1em] text-[#52524E] uppercase">
                      <span>
                        {totalKeywords - matchedCount === 0
                          ? "ALL EXTRACTED JD KEYWORDS MATCHED"
                          : `${totalKeywords - matchedCount} MISSING KEYWORDS REMAINING`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMatchedMap(
                            Object.fromEntries(
                              JD_KEYWORDS.map((k) => [k.term, k.defaultMatched])
                            )
                          )
                        }
                        className="border-b border-[#0E0E0E] text-[#0E0E0E] hover:opacity-65"
                      >
                        RESET DEMO
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
