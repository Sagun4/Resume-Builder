"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import { AuthAwareLink } from "./AuthAwareLink";
import {
  ACT_DURATION_MS,
  HERO_ACTS,
  KineticHeroStage,
  type HeroActIndex,
} from "./KineticHeroStage";

export function HeroSection() {
  const [activeAct, setActiveAct] = useState<HeroActIndex>(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [apertureTick, setApertureTick] = useState(0);
  const swapTimerRef = useRef<number | null>(null);

  const scheduleSwap = useCallback(
    (getNext: (prev: HeroActIndex) => HeroActIndex) => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
      setApertureTick((t) => t + 1);
      swapTimerRef.current = window.setTimeout(() => {
        setActiveAct(getNext);
        swapTimerRef.current = null;
      }, 340);
    },
    []
  );

  // Automatic 3-act choreography timer (respecting prefers-reduced-motion)
  useEffect(() => {
    if (!isPlaying) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    const id = window.setInterval(() => {
      scheduleSwap((prev) => ((prev + 1) % HERO_ACTS.length) as HeroActIndex);
    }, ACT_DURATION_MS);

    return () => {
      window.clearInterval(id);
    };
  }, [isPlaying, scheduleSwap]);

  // Clean up any pending swap timer on unmount
  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
    };
  }, []);

  return (
    <section
      aria-label="Hero"
      className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_72%_64%_at_50%_46%,#F4F4F0_0%,#EAEAE6_58%,#E1E1DC_100%)]"
    >
      {/* Subtle architectural drafting grid backdrop */}
      <div className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-65" />

      {/* Monumental Edge-to-Edge Background Wordmark (GAZU signature behind central subject!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[210px] z-0 flex -translate-y-1/2 items-center justify-center overflow-hidden px-2 select-none sm:top-[270px] lg:top-1/2 lg:-translate-y-[54%]"
      >
        <span className="whitespace-nowrap text-center text-[18vw] font-extrabold leading-[0.84] tracking-[-0.035em] text-[#0E0E0E] uppercase sm:text-[16.8vw] xl:text-[15.6vw]">
          {APP_NAME}
        </span>
      </div>

      {/* Main Architectural Editorial Grid */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-12 pt-6 sm:px-8 sm:pb-16 sm:pt-10 lg:min-h-[700px] lg:pb-16 lg:pt-12">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-4">
          {/* LEFT EDITORIAL RAIL (Top statement + Bottom CTA pair — matching GAZU reference!) */}
          <div className="order-2 flex flex-col justify-between lg:order-1 lg:col-span-3 lg:h-[580px]">
            {/* Top-left stacked editorial micro-statement */}
            <div className="animate-reveal-up hidden lg:block">
              <h1 className="text-[12px] font-medium leading-[1.95] tracking-[0.26em] text-[#0E0E0E] uppercase">
                RESUMES
                <br />
                THAT MOVE
                <br />
                CAREERS.
              </h1>
              <div className="mt-4 h-[1px] w-10 bg-[#0E0E0E]" />
              <p className="mt-4 max-w-[230px] text-[12.5px] leading-[1.65] text-[#52524E]">
                Single-column ATS architecture, Gemini AI bullet rewriting, live 0–100
                scoring, and pixel-true Letter &amp; A4 PDFs.
              </p>
            </div>

            {/* Mobile/tablet concise headline above CTAs */}
            <div className="text-center lg:hidden">
              <h1 className="text-[12px] font-semibold tracking-[0.26em] text-[#0E0E0E] uppercase">
                RESUMES THAT MOVE CAREERS
              </h1>
              <p className="mx-auto mt-2.5 max-w-md text-[14px] leading-relaxed text-[#52524E]">
                Clean single-column ATS resumes with Gemini AI rewriting, real-time 0–100
                scoring, JD keyword matching, and text-selectable PDF export.
              </p>
            </div>

            {/* Bottom-left sharp architectural CTA pair */}
            <div className="mt-6 flex flex-col items-center justify-center gap-4 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:gap-6 lg:mt-0 lg:justify-start">
              <AuthAwareLink
                href={ROUTES.signUp}
                authedHref={ROUTES.dashboard}
                authedChildren="OPEN WORKSPACE"
                className="inline-flex w-full items-center justify-center bg-[#0E0E0E] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase transition-all duration-200 hover:bg-[#2A2A27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E0E0E] min-[420px]:w-auto sm:px-7"
              >
                BUILD FREE RESUME
              </AuthAwareLink>
              <a
                href="#templates"
                className="border-b border-[#0E0E0E] pb-1 text-[11px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase transition-opacity hover:opacity-65"
              >
                EXPLORE TEMPLATES
              </a>
            </div>

            {/* Compact mobile editorial spec strip */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-[#0E0E0E]/12 pt-4 font-mono text-[9.5px] tracking-[0.14em] text-[#52524E] uppercase lg:hidden">
              <span>ZERO PARSER TRAPS</span>
              <span aria-hidden="true">&bull;</span>
              <span>3 TEMPLATES</span>
              <span aria-hidden="true">&bull;</span>
              <span>US LETTER &amp; A4</span>
            </div>
          </div>

          {/* CENTER KINETIC STAGE (Overlapping the giant ICRAFTCV typography!) */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <KineticHeroStage
              activeAct={activeAct}
              onSelectAct={(next) => {
                setIsPlaying(false);
                scheduleSwap(() => next);
              }}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              apertureTick={apertureTick}
            />
          </div>

          {/* RIGHT EDITORIAL RAIL (Bottom-right stacked edition stamp matching GAZU reference!) */}
          <div className="order-3 hidden lg:col-span-3 lg:flex lg:h-[580px] lg:flex-col lg:items-end lg:justify-between">
            {/* Top-right quiet live metric spec */}
            <div className="text-right font-mono text-[10px] leading-[1.9] tracking-[0.18em] text-[#52524E] uppercase">
              <p>ZERO PARSER TRAPS</p>
              <p>100% DETERMINISTIC ATS</p>
              <p>FREE TO START</p>
            </div>

            {/* Bottom-right stacked stamp ("NEW COLLECTION 2024" editorial counterpart) */}
            <div className="text-right">
              <p className="text-[11px] font-medium leading-[1.95] tracking-[0.26em] text-[#0E0E0E] uppercase">
                ATS ENGINE
                <br />
                3 TEMPLATES
                <br />
                EDITION 01
              </p>
              <div className="ml-auto mt-4 h-[1px] w-10 bg-[#0E0E0E]" />
              <p className="mt-3 font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase">
                US LETTER &bull; A4 &bull; PDF
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
