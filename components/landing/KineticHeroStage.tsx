"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "./EditorialIcons";

export type HeroActIndex = 0 | 1 | 2;

const ACT_DURATION_MS = 4600;

export const HERO_ACTS: ReadonlyArray<{
  index: HeroActIndex;
  code: string;
  label: string;
  caption: string;
}> = [
  {
    index: 0,
    code: "01",
    label: "CONSTRUCT",
    caption: "6 structured sections assembled cleanly",
  },
  {
    index: 1,
    code: "02",
    label: "ATS SCAN",
    caption: "Real-time 0–100 score & keyword parse",
  },
  {
    index: 2,
    code: "03",
    label: "EXPORT PDF",
    caption: "Exact Letter & A4 single-column parity",
  },
];

interface KineticHeroStageProps {
  activeAct: HeroActIndex;
  onSelectAct: (next: HeroActIndex) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  apertureTick: number;
}

export function KineticHeroStage({
  activeAct,
  onSelectAct,
  isPlaying,
  onTogglePlay,
  apertureTick,
}: KineticHeroStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [scanScore, setScanScore] = useState(96);

  // Subtle pointer parallax for sculptural depth across collage planes (desktop/mouse only)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * 16, y: ny * 12 });
  };

  const handlePointerLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  // Animate ATS score climb cleanly whenever Act 02 (ATS Scan) activates
  useEffect(() => {
    if (activeAct !== 1) return;
    let frame = 0;
    const start = 71;
    const target = 96;
    const steps = 25;
    const timer = window.setInterval(() => {
      frame += 1;
      const eased = 1 - Math.pow(1 - frame / steps, 3);
      setScanScore(Math.round(start + (target - start) * eased));
      if (frame >= steps) {
        window.clearInterval(timer);
      }
    }, 52);

    return () => window.clearInterval(timer);
  }, [activeAct]);

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex w-full max-w-[440px] flex-col items-center select-none"
      aria-label="Animated ICRAFTCV resume engineering showcase"
    >
      {/* Main Kinetic Stage Frame — positioned directly over the monumental ICRAFTCV letters */}
      <div className="relative flex h-[410px] w-full items-center justify-center min-[360px]:h-[445px] min-[400px]:h-[470px] sm:h-[535px] lg:h-[565px]">
      <div className="relative h-[470px] w-[320px] shrink-0 origin-center scale-[0.86] min-[360px]:scale-[0.94] min-[400px]:scale-100 sm:h-[535px] sm:w-[385px] lg:h-[565px] lg:w-[415px]">
        {/* Architectural floor shadow (grounding the monolith like the reference figure) */}
        <div
          className="pointer-events-none absolute -bottom-5 left-1/2 h-9 w-[74%] -translate-x-1/2 rounded-[100%] bg-[#0E0E0E]/18 blur-xl transition-transform duration-700"
          style={{
            transform: `translate3d(${parallax.x * -0.4}px, 0, 0)`,
          }}
        />

        {/* Persistent Drafting Plumb Lines, Crosshairs & Micro Editorial Indices (Video 00:00–00:15 motif) */}
        <svg
          viewBox="0 0 420 565"
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {/* Crisp vertical architectural axis line */}
          <line
            x1="210"
            y1="-14"
            x2="210"
            y2="582"
            stroke="#0E0E0E"
            strokeOpacity="0.14"
            strokeWidth="0.75"
          />
          {/* Fine L-frame registration lines */}
          <path
            d="M 26 42 L 26 22 L 46 22"
            fill="none"
            stroke="#0E0E0E"
            strokeOpacity="0.45"
            strokeWidth="0.85"
          />
          <path
            d="M 394 522 L 394 542 L 374 542"
            fill="none"
            stroke="#0E0E0E"
            strokeOpacity="0.45"
            strokeWidth="0.85"
          />
          {/* Crosshair + markers */}
          <g stroke="#0E0E0E" strokeOpacity="0.65" strokeWidth="0.9">
            <path d="M 32 332 h 8 M 36 328 v 8" />
            <path d="M 378 134 h 8 M 382 130 v 8" />
          </g>
          {/* Tiny Swiss numeric indices matching video frames 00:03–00:04 */}
          <text
            x="388"
            y="38"
            fontSize="8"
            fontFamily="var(--font-geist-mono), monospace"
            fill="#0E0E0E"
            fillOpacity="0.55"
          >
            0{activeAct + 1}
          </text>
          <text
            x="24"
            y="550"
            fontSize="8"
            fontFamily="var(--font-geist-mono), monospace"
            fill="#0E0E0E"
            fillOpacity="0.55"
          >
            612×792
          </text>
        </svg>

        {/* ================================================================ */}
        {/* CENTRAL SCULPTURAL SINGLE-COLUMN RESUME MONOLITH                 */}
        {/* ================================================================ */}
        <div
          className="absolute left-1/2 top-1/2 z-10 h-[430px] w-[262px] -translate-x-1/2 -translate-y-1/2 border border-[#0E0E0E]/85 bg-[#FDFDFB] shadow-[0_26px_65px_-22px_rgba(14,14,14,0.34)] transition-all duration-700 ease-out sm:h-[470px] sm:w-[294px]"
          style={{
            transform: `translate3d(${parallax.x * 0.28}px, ${parallax.y * 0.25}px, 0) scale(${
              activeAct === 2 ? 0.96 : 1
            })`,
          }}
        >
          {/* Subtle top monochrome studio vignette sheen */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-[#0E0E0E]/[0.04]" />

          {/* Crisp ATS-Safe Single-Column Resume Content inside the Monolith */}
          <div className="relative flex h-full flex-col justify-between p-5 text-[#0E0E0E] sm:p-6">
            <div>
              {/* Header */}
              <div className="border-b border-[#0E0E0E] pb-2.5 text-center">
                <p className="text-[13px] font-bold tracking-[0.22em] uppercase sm:text-[14px]">
                  ELENA VANCE
                </p>
                <p className="mt-0.5 text-[7.5px] font-medium tracking-[0.14em] text-[#52524E] uppercase">
                  SENIOR PRODUCT ENGINEER &bull; SAN FRANCISCO, CA
                </p>
                <p className="mt-1 font-mono text-[6.5px] tracking-[0.06em] text-[#767670]">
                  elena.vance@domain.com &middot; linkedin.com/in/elenavance
                </p>
              </div>

              {/* Summary */}
              <div className="mt-3">
                <div className="flex items-center justify-between border-b border-[#0E0E0E]/20 pb-0.5">
                  <span className="text-[7px] font-bold tracking-[0.18em] uppercase">
                    SUMMARY
                  </span>
                  <span className="font-mono text-[6px] text-[#767670]">01</span>
                </div>
                <p className="mt-1.5 text-[7.2px] leading-[1.52] text-[#262624]">
                  Product-minded full-stack engineer with 6+ years building TypeScript &amp;
                  React platforms. Focused on design systems, query performance, and
                  measurable checkout conversion.
                </p>
              </div>

              {/* Experience */}
              <div className="mt-3">
                <div className="flex items-center justify-between border-b border-[#0E0E0E]/20 pb-0.5">
                  <span className="text-[7px] font-bold tracking-[0.18em] uppercase">
                    WORK EXPERIENCE
                  </span>
                  <span className="font-mono text-[6px] text-[#767670]">02</span>
                </div>

                <div className="mt-2 space-y-2.5">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[7.8px] font-bold text-[#0E0E0E]">
                        Northstar Cloud — Senior Frontend Engineer
                      </span>
                      <span className="font-mono text-[6px] text-[#666660]">
                        2023–NOW
                      </span>
                    </div>
                    <ul className="mt-1 space-y-1 text-[6.9px] leading-[1.48] text-[#262624]">
                      <li className="flex gap-1.5">
                        <span className="font-bold">&bull;</span>
                        <span>
                          <strong className="font-semibold text-[#0E0E0E]">Architected</strong>{" "}
                          React 19 &amp; TypeScript design system across 14 squads, cutting UI
                          defects by{" "}
                          <span
                            className={`px-0.5 font-mono font-semibold transition-colors duration-300 ${
                              activeAct === 1
                                ? "bg-[#0E0E0E] text-white"
                                : "bg-[#0E0E0E]/10 text-[#0E0E0E]"
                            }`}
                          >
                            42%
                          </span>
                          .
                        </span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="font-bold">&bull;</span>
                        <span>
                          <strong className="font-semibold text-[#0E0E0E]">Reduced</strong>{" "}
                          dashboard p95 load latency from 1.8s to{" "}
                          <span
                            className={`px-0.5 font-mono font-semibold transition-colors duration-300 ${
                              activeAct === 1
                                ? "bg-[#0E0E0E] text-white"
                                : "bg-[#0E0E0E]/10 text-[#0E0E0E]"
                            }`}
                          >
                            390ms
                          </span>{" "}
                          via cached RSC queries.
                        </span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="font-bold">&bull;</span>
                        <span>
                          <strong className="font-semibold text-[#0E0E0E]">Lifted</strong>{" "}
                          self-serve Stripe conversion by{" "}
                          <span className="font-mono font-semibold text-[#0E0E0E]">
                            +19% ($1.4M ARR)
                          </span>
                          .
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-[7.8px] font-bold text-[#0E0E0E]">
                        Atelier Systems — Full-Stack Engineer
                      </span>
                      <span className="font-mono text-[6px] text-[#666660]">
                        2020–2023
                      </span>
                    </div>
                    <ul className="mt-1 space-y-1 text-[6.9px] leading-[1.48] text-[#262624]">
                      <li className="flex gap-1.5">
                        <span className="font-bold">&bull;</span>
                        <span>
                          <strong className="font-semibold text-[#0E0E0E]">Built</strong>{" "}
                          Next.js &amp; PostgreSQL editing pipelines serving 85,000+ monthly
                          users.
                        </span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="font-bold">&bull;</span>
                        <span>
                          <strong className="font-semibold text-[#0E0E0E]">Automated</strong>{" "}
                          Playwright CI checks across 60+ views, cutting release time 35%.
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Skills & Education */}
              <div className="mt-3">
                <div className="flex items-center justify-between border-b border-[#0E0E0E]/20 pb-0.5">
                  <span className="text-[7px] font-bold tracking-[0.18em] uppercase">
                    SKILLS &amp; EDUCATION
                  </span>
                  <span className="font-mono text-[6px] text-[#767670]">03</span>
                </div>
                <p className="mt-1.5 text-[6.8px] leading-[1.5] text-[#262624]">
                  <strong className="font-semibold text-[#0E0E0E]">Stack:</strong>{" "}
                  TypeScript, Next.js, React 19, PostgreSQL, Tailwind CSS, Drizzle ORM,
                  Stripe API, CI/CD
                </p>
                <div className="mt-1.5 flex items-baseline justify-between text-[6.8px] text-[#262624]">
                  <span>
                    <strong className="font-semibold text-[#0E0E0E]">
                      University of Michigan
                    </strong>{" "}
                    — B.S. Computer Science
                  </span>
                  <span className="font-mono text-[6px] text-[#666660]">3.85 GPA</span>
                </div>
              </div>
            </div>

            {/* Subtle Page-1 registration footer */}
            <div className="flex items-center justify-between border-t border-[#0E0E0E]/15 pt-2 font-mono text-[6px] tracking-[0.12em] text-[#767670] uppercase">
              <span>SINGLE-COLUMN ATS</span>
              <span>PAGE 1 OF 1 &bull; 96/100</span>
            </div>
          </div>

          {/* ACT 02 LIVE LASER SCAN BEAM OVER THE MONOLITH */}
          <div
            className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${
              activeAct === 1 ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="animate-scan-sweep absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-[#0E0E0E]/14 to-transparent">
              <div className="absolute inset-x-0 top-1/2 h-[1.5px] bg-[#0E0E0E]" />
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* ACT 01 LAYER — CONSTRUCTIVIST COLLAGE, WIREFRAME TRIANGLE & LOUPES */}
        {/* Mirrors Video Frames 00:00 – 00:05                               */}
        {/* ================================================================ */}
        <div
          aria-hidden={activeAct !== 0}
          className={`pointer-events-none absolute inset-0 z-20 transition-all duration-700 ease-out ${
            activeAct === 0
              ? "opacity-100 scale-100"
              : "opacity-0 scale-95"
          }`}
        >
          {/* Floating Top-Left Architectural Fragment Tile (Video 00:00–00:02) */}
          <div
            className="animate-float-slow absolute left-0 top-6 w-[124px] border border-[#0E0E0E]/80 bg-[#F7F7F5] p-2 shadow-[0_14px_30px_-14px_rgba(14,14,14,0.35)] sm:left-1 sm:w-[138px]"
            style={{
              translate: `${parallax.x * -0.9}px ${parallax.y * -0.7}px`,
            }}
          >
            <div className="relative h-14 overflow-hidden bg-[#141414]">
              {/* Crisp Swiss architectural grid / brutalist light-shadow graphic */}
              <svg viewBox="0 0 120 56" className="h-full w-full">
                <rect width="120" height="56" fill="#E6E6E1" />
                <polygon points="0,56 54,10 120,10 120,56" fill="#181818" />
                <rect x="18" y="16" width="24" height="40" fill="#0E0E0E" />
                <rect x="23" y="21" width="5" height="7" fill="#F5F5F2" />
                <rect x="31" y="21" width="5" height="7" fill="#F5F5F2" />
                <line x1="0" y1="36" x2="120" y2="36" stroke="#F5F5F2" strokeOpacity="0.3" strokeWidth="0.7" />
              </svg>
              <span className="absolute bottom-1 left-1.5 bg-[#0E0E0E] px-1 py-0.5 font-mono text-[6px] tracking-[0.14em] text-white uppercase">
                6 SECTIONS
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[7px] tracking-[0.1em] text-[#0E0E0E] uppercase">
              <span>STRUCTURED</span>
              <span className="text-[#767670]">01/06</span>
            </div>
          </div>

          {/* Wireframe Equilateral Triangle + Stacked Circular Loupe Cutouts (Video 00:03–00:05) */}
          <svg
            viewBox="0 0 140 210"
            className="animate-float-reverse absolute -left-3 top-[168px] h-[195px] w-[130px] overflow-visible sm:-left-4"
            style={{
              translate: `${parallax.x * -1.1}px ${parallax.y * 0.5}px`,
            }}
          >
            {/* Geometric wireframe triangle */}
            <polygon
              points="58,52 14,132 102,132"
              fill="none"
              stroke="#0E0E0E"
              strokeWidth="0.9"
              strokeOpacity="0.72"
            />
            <polygon
              points="74,98 44,152 104,152"
              fill="none"
              stroke="#0E0E0E"
              strokeWidth="0.65"
              strokeOpacity="0.35"
            />
            {/* Circular Dark Loupe Mask (Top) */}
            <circle cx="62" cy="48" r="31" fill="#0E0E0E" />
            <circle cx="62" cy="48" r="24" fill="none" stroke="#F5F5F2" strokeOpacity="0.25" strokeWidth="0.75" />
            <text
              x="62"
              y="45"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fontFamily="var(--font-geist-mono), monospace"
              fill="#F7F7F5"
            >
              +42%
            </text>
            <text
              x="62"
              y="57"
              textAnchor="middle"
              fontSize="6"
              letterSpacing="1.2"
              fontFamily="var(--font-geist-mono), monospace"
              fill="#B9B9B2"
            >
              QUANTIFIED
            </text>
            {/* Smaller Light Detail Circle */}
            <circle cx="34" cy="96" r="14" fill="#F7F7F5" stroke="#0E0E0E" strokeWidth="1" />
            <text
              x="34"
              y="98.5"
              textAnchor="middle"
              fontSize="7"
              fontWeight="700"
              fontFamily="var(--font-geist-mono), monospace"
              fill="#0E0E0E"
            >
              AI
            </text>
          </svg>

          {/* Sculptural Sweeping White Diagonal Paper Fold Plane (Video 00:02–00:05) */}
          <div
            className="animate-float-slow absolute right-1 top-[210px] h-[146px] w-[112px] border border-[#0E0E0E]/18 bg-gradient-to-br from-white via-[#F6F6F2] to-[#E5E5DF] shadow-[0_18px_36px_-18px_rgba(14,14,14,0.28)]"
            style={{
              clipPath: "polygon(22% 0%, 100% 10%, 82% 100%, 0% 82%)",
              translate: `${parallax.x * 1.15}px ${parallax.y * -0.5}px`,
            }}
          />

          {/* Right Floating Hairline Wireframe Box + Micro Tile (Video 00:00–00:01) */}
          <div
            className="animate-float-reverse absolute right-0 top-[76px] w-[116px] border border-[#0E0E0E]/75 bg-[#EAEAE6]/95 p-2.5 backdrop-blur-sm sm:right-1"
            style={{
              translate: `${parallax.x * 0.95}px ${parallax.y * -0.8}px`,
            }}
          >
            <div className="flex items-center justify-between font-mono text-[6.5px] tracking-[0.14em] text-[#52524E] uppercase">
              <span>VERB ENGINE</span>
              <span className="h-1.5 w-1.5 bg-[#0E0E0E]" />
            </div>
            <p className="mt-1.5 text-[9px] font-bold tracking-[0.06em] text-[#0E0E0E] uppercase">
              ARCHITECTED
            </p>
            <p className="mt-0.5 font-mono text-[6.5px] text-[#666660] line-through">
              &ldquo;worked on&rdquo;
            </p>
          </div>

          {/* Bottom-Left Stark Obsidian Monolith Tile (Video 00:00–00:02) */}
          <div
            className="animate-float-slow absolute bottom-5 left-2 w-[144px] bg-[#0E0E0E] p-3 text-[#F5F5F2] shadow-[0_18px_40px_-14px_rgba(14,14,14,0.55)] sm:left-3 sm:w-[158px]"
            style={{
              translate: `${parallax.x * -0.75}px ${parallax.y * 0.75}px`,
            }}
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-1.5 font-mono text-[6.5px] tracking-[0.14em] text-[#B8B8B0] uppercase">
              <span>GEMINI AI</span>
              <span>NO FAKE DATA</span>
            </div>
            <p className="mt-2 text-[8px] leading-[1.45] text-[#F5F5F2]">
              Transforms rough notes into crisp, metric-backed bullets using{" "}
              <span className="border border-white/35 px-1 font-mono text-[7px]">
                [X%]
              </span>{" "}
              prompts.
            </p>
          </div>

          {/* Bottom-Right Circular Print Loupe (Video 00:03–00:05) */}
          <div
            className="animate-float-reverse absolute bottom-8 right-2 flex h-[78px] w-[78px] flex-col items-center justify-center rounded-full border border-[#0E0E0E]/80 bg-[#F7F7F5] text-center shadow-lg sm:right-4"
            style={{
              translate: `${parallax.x * 0.85}px ${parallax.y * 0.85}px`,
            }}
          >
            <span className="font-mono text-[11px] font-bold tracking-tight text-[#0E0E0E]">
              1-PG
            </span>
            <span className="font-mono text-[6px] tracking-[0.14em] text-[#52524E] uppercase">
              LETTER / A4
            </span>
          </div>
        </div>

        {/* ================================================================ */}
        {/* ACT 02 LAYER — OPTICAL SCANLINE SLICING & GLITCH RETICLE MATRIX  */}
        {/* Mirrors Video Frames 00:06 – 00:09                               */}
        {/* ================================================================ */}
        <div
          aria-hidden={activeAct !== 1}
          className={`pointer-events-none absolute inset-0 z-20 transition-all duration-500 ease-out ${
            activeAct === 1
              ? "opacity-100 scale-100"
              : "opacity-0 scale-105"
          }`}
        >
          {/* High-Contrast Horizontal Scanline Ribbed Slice Block 1 (Video 00:07–00:08 center dark ribbed strip) */}
          <div className="animate-glitch-x bg-scanlines absolute left-[18%] top-[18%] h-[78px] w-[142px] border border-[#0E0E0E] shadow-md sm:w-[162px]">
            <div className="absolute bottom-1.5 right-1.5 bg-[#0E0E0E] px-1.5 py-0.5 font-mono text-[7px] tracking-[0.14em] text-white uppercase">
              PARSING STRUCTURE
            </div>
          </div>

          {/* Crisp White Corner-Bracket Reticle Frame (Video 00:06) */}
          <div
            className="absolute right-2 top-[28%] w-[148px] border border-[#0E0E0E] bg-[#0E0E0E] p-3 text-[#F5F5F2] shadow-2xl sm:right-3 sm:w-[166px]"
            style={{
              transform: `translate3d(${parallax.x * 0.8}px, ${parallax.y * -0.5}px, 0)`,
            }}
          >
            {/* White L-corner reticle ticks inside dark frame */}
            <span className="absolute left-1 top-1 h-2.5 w-2.5 border-l border-t border-white/80" />
            <span className="absolute right-1 top-1 h-2.5 w-2.5 border-r border-t border-white/80" />
            <span className="absolute bottom-1 left-1 h-2.5 w-2.5 border-b border-l border-white/80" />
            <span className="absolute bottom-1 right-1 h-2.5 w-2.5 border-b border-r border-white/80" />

            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[7px] tracking-[0.16em] text-[#B8B8B0] uppercase">
                ATS SCORE
              </span>
              <span className="font-mono text-[7px] text-white/70">LIVE</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="font-mono text-[26px] font-bold leading-none tabular-nums text-white">
                {scanScore}
              </span>
              <span className="font-mono text-[10px] text-[#A0A098]">/100</span>
            </div>
            <div className="mt-2 h-1 w-full bg-white/15">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${scanScore}%` }}
              />
            </div>
          </div>

          {/* Displaced Scanline Glitch Slice 2 (Left mid) */}
          <div className="animate-glitch-x-rev absolute left-1 top-[44%] w-[152px] border border-[#0E0E0E] bg-[#FDFDFB] p-2.5 shadow-xl sm:left-2 sm:w-[166px]">
            <div className="bg-scanlines-subtle absolute inset-0 opacity-60" />
            <div className="relative">
              <div className="flex items-center justify-between font-mono text-[6.5px] tracking-[0.14em] text-[#52524E] uppercase">
                <span>JD KEYWORDS</span>
                <span className="font-bold text-[#0E0E0E]">14/15</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {["TYPESCRIPT", "NEXT.JS", "POSTGRES", "CI/CD"].map((kw) => (
                  <span
                    key={kw}
                    className="bg-[#0E0E0E] px-1.5 py-0.5 font-mono text-[6.5px] tracking-[0.08em] text-white"
                  >
                    {kw} ✓
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Ribbed Scanline Strip (Video 00:08–00:09) */}
          <div className="animate-glitch-x bg-scanlines absolute right-5 top-[58%] h-[54px] w-[72px] border border-[#0E0E0E]" />

          {/* Center-Bottom Vertical Inset Strip Cutout (Video 00:07–00:09 bottom narrow vertical slice) */}
          <div
            className="animate-float-reverse absolute bottom-4 left-1/2 flex w-[180px] items-center justify-between border border-[#0E0E0E] bg-[#0E0E0E] px-3 py-2 text-[#F5F5F2] shadow-xl"
            style={{
              translate: `calc(-50% + ${parallax.x * -0.5}px) ${parallax.y * 0.5}px`,
            }}
          >
            <span className="font-mono text-[7px] tracking-[0.15em] uppercase">
              0 PARSER TRAPS
            </span>
            <span className="border-l border-white/25 pl-2.5 font-mono text-[7px] tracking-[0.12em] text-[#C8C8C0] uppercase">
              PASS
            </span>
          </div>
        </div>

        {/* ================================================================ */}
        {/* ACT 03 LAYER — EDITORIAL CONTACT SHEET & ORBITING ARC GEOMETRY   */}
        {/* Mirrors Video Frames 00:12 – 00:15                               */}
        {/* ================================================================ */}
        <div
          aria-hidden={activeAct !== 2}
          className={`pointer-events-none absolute inset-0 z-20 transition-all duration-700 ease-out ${
            activeAct === 2
              ? "opacity-100 scale-100"
              : "opacity-0 scale-95"
          }`}
        >
          {/* Orbiting Constructivist Semicircles & Broken Thin Rings (Video 00:12–00:15!) */}
          <svg
            viewBox="0 0 420 565"
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Top-Right Solid Black Rotating Semicircle Pie Wedge (Video 00:13) */}
            <g transform="translate(364 92)">
              <g className="animate-spin-slow" style={{ transformOrigin: "0px 0px" }}>
                <path d="M 0 -30 A 30 30 0 0 1 0 30 Z" fill="#0E0E0E" />
                <circle
                  cx="0"
                  cy="0"
                  r="36"
                  fill="none"
                  stroke="#0E0E0E"
                  strokeWidth="0.75"
                  strokeDasharray="34 18"
                  strokeOpacity="0.45"
                />
              </g>
            </g>

            {/* Left-Mid Interlocking Segmented Thin Rings (Video 00:12–00:14 signature!) */}
            <g transform="translate(46 268)">
              <g className="animate-spin-reverse" style={{ transformOrigin: "0px 0px" }}>
                <circle
                  cx="0"
                  cy="0"
                  r="26"
                  fill="none"
                  stroke="#0E0E0E"
                  strokeWidth="2.5"
                  strokeDasharray="62 24 22 24"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="18"
                  fill="none"
                  stroke="#0E0E0E"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                  strokeDasharray="36 18"
                />
              </g>
            </g>

            {/* Right-Mid Split Concentric Silver/Black Ring (Video 00:14) */}
            <g transform="translate(374 314)">
              <g className="animate-spin-slow" style={{ transformOrigin: "0px 0px" }}>
                <circle
                  cx="0"
                  cy="0"
                  r="24"
                  fill="none"
                  stroke="#0E0E0E"
                  strokeWidth="1.2"
                  strokeDasharray="48 16 14 16"
                />
                <path
                  d="M 0 -15 A 15 15 0 0 0 0 15 Z"
                  fill="#0E0E0E"
                  fillOpacity="0.85"
                />
              </g>
            </g>

            {/* Top-Center Mini Monochrome Pie Dial (Video 00:12–00:13) */}
            <g transform="translate(148, 22)">
              <circle cx="0" cy="0" r="14" fill="#F7F7F5" stroke="#0E0E0E" strokeWidth="0.9" />
              <path d="M 0 0 L 0 -14 A 14 14 0 1 1 -9.8 10 Z" fill="#0E0E0E" />
            </g>
          </svg>

          {/* Upper-Left Staggered Mini Contact Sheet Card: STANDARD */}
          <div
            className="animate-float-slow absolute left-0 top-10 w-[108px] border border-[#0E0E0E]/80 bg-[#F7F7F5] p-2.5 shadow-lg sm:left-1"
            style={{
              translate: `${parallax.x * -0.85}px ${parallax.y * -0.65}px`,
            }}
          >
            <div className="flex items-center justify-between border-b border-[#0E0E0E]/20 pb-1 font-mono text-[6px] tracking-[0.14em] uppercase">
              <span className="font-bold text-[#0E0E0E]">STANDARD</span>
              <span className="text-[#767670]">FREE</span>
            </div>
            <div className="mt-2 space-y-1">
              <div className="mx-auto h-1.5 w-10 bg-[#0E0E0E]" />
              <div className="h-[1px] w-full bg-[#0E0E0E]/25" />
              <div className="h-1 w-full bg-[#0E0E0E]/20" />
              <div className="h-1 w-4/5 bg-[#0E0E0E]/15" />
              <div className="mt-1.5 h-1 w-1/2 bg-[#0E0E0E]/60" />
              <div className="h-1 w-full bg-[#0E0E0E]/15" />
            </div>
          </div>

          {/* Lower-Left Matte Obsidian Monolith Panel: PDF EXPORT */}
          <div
            className="animate-float-reverse absolute bottom-7 left-1 w-[126px] bg-[#0E0E0E] p-3 text-[#F5F5F2] shadow-2xl sm:left-2"
            style={{
              translate: `${parallax.x * -0.75}px ${parallax.y * 0.75}px`,
            }}
          >
            <p className="font-mono text-[6.5px] tracking-[0.16em] text-[#B8B8B0] uppercase">
              PDF PARITY
            </p>
            <p className="mt-1 text-[10px] font-bold tracking-[0.08em] uppercase">
              TEXT-SELECTABLE
            </p>
            <div className="mt-2 flex items-center justify-between border-t border-white/20 pt-1.5 font-mono text-[6.5px] text-white/80">
              <span>LETTER</span>
              <span>&bull;</span>
              <span>A4</span>
            </div>
          </div>

          {/* Lower-Right Staggered Mini Contact Sheet Card: MODERN PRO */}
          <div
            className="animate-float-slow absolute bottom-10 right-0 w-[114px] border border-[#0E0E0E]/80 bg-[#FDFDFB] p-2.5 shadow-xl sm:right-1"
            style={{
              translate: `${parallax.x * 0.9}px ${parallax.y * 0.7}px`,
            }}
          >
            <div className="flex items-center justify-between border-b border-[#0E0E0E]/20 pb-1 font-mono text-[6px] tracking-[0.14em] uppercase">
              <span className="font-bold text-[#0E0E0E]">MODERN</span>
              <span className="text-[#767670]">FREE</span>
            </div>
            <div className="mt-2 flex gap-1.5">
              <div className="w-[3px] shrink-0 bg-[#1d4ed8]" />
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-12 bg-[#0E0E0E]" />
                <div className="h-1 w-full bg-[#0E0E0E]/20" />
                <div className="h-1 w-3/4 bg-[#0E0E0E]/15" />
              </div>
            </div>
          </div>

          {/* Crisp Verification Badge Stamped Upper-Right */}
          <div
            className="absolute right-3 top-[148px] border border-[#0E0E0E] bg-[#0E0E0E] px-2.5 py-1.5 font-mono text-[7px] tracking-[0.15em] text-white uppercase shadow-lg"
            style={{
              translate: `${parallax.x * 1.1}px ${parallax.y * -0.4}px`,
            }}
          >
            READY TO APPLY ✓
          </div>
        </div>

        {/* ================================================================ */}
        {/* SIGNATURE BOLD BLACK OCTAGONAL APERTURE SHUTTER WIPE             */}
        {/* Mirrors Video Frames 00:10 – 00:11                               */}
        {/* ================================================================ */}
        {apertureTick > 0 && (
          <div
            key={apertureTick}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center overflow-hidden"
          >
            <svg
              viewBox="0 0 260 260"
              className="animate-aperture-wipe h-[300px] w-[300px]"
            >
              {/* 8 thick faceted matte-black octagonal bars with sharp architectural miter gaps */}
              <g fill="#0E0E0E" stroke="#EAEAE6" strokeWidth="3.5">
                <polygon points="88,22 172,22 154,60 106,60" />
                <polygon points="178,26 234,82 198,104 158,64" />
                <polygon points="238,88 238,172 200,154 200,106" />
                <polygon points="234,178 178,234 158,198 198,158" />
                <polygon points="172,238 88,238 106,200 154,200" />
                <polygon points="82,234 26,178 62,158 102,198" />
                <polygon points="22,172 22,88 60,106 60,154" />
                <polygon points="26,82 82,26 102,64 62,104" />
              </g>
              {/* Inner crisp geometric play/aperture prism notch */}
              <polygon points="119,112 149,130 119,148" fill="#0E0E0E" />
            </svg>
          </div>
        )}
      </div>
      </div>

      {/* Minimal Swiss Editorial Kinetic Reel Controller (01 / 02 / 03 + Play/Pause) */}
      <div className="relative z-30 mt-4 flex max-w-full flex-wrap items-center justify-center gap-1.5 border border-[#0E0E0E]/16 bg-[#F5F5F2]/92 px-2 py-1.5 backdrop-blur-sm sm:mt-5 sm:flex-nowrap sm:gap-2 sm:px-2.5">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? "Pause hero animation" : "Play hero animation"}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-[#0E0E0E]/20 text-[#0E0E0E] transition-colors hover:bg-[#0E0E0E] hover:text-white sm:h-6 sm:w-6"
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>

        <div
          className="flex flex-wrap items-center justify-center gap-1 sm:flex-nowrap"
          role="tablist"
          aria-label="Animation acts"
        >
          {HERO_ACTS.map((act) => {
            const selected = act.index === activeAct;
            return (
              <button
                key={act.code}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectAct(act.index)}
                className={`relative overflow-hidden whitespace-nowrap px-2 py-1.5 font-mono text-[9px] tracking-[0.08em] uppercase transition-colors sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.14em] ${
                  selected
                    ? "bg-[#0E0E0E] text-[#F5F5F2]"
                    : "text-[#0E0E0E]/65 hover:bg-[#0E0E0E]/8 hover:text-[#0E0E0E]"
                }`}
              >
                <span className="relative z-10">
                  {act.code} {act.label}
                </span>
                {selected && isPlaying && (
                  <span
                    key={`progress-${activeAct}-${apertureTick}`}
                    aria-hidden="true"
                    className="animate-act-progress absolute inset-x-0 bottom-0 h-[2px] bg-white/75"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-2 px-2 text-center font-mono text-[9.5px] tracking-[0.12em] text-[#52524E] uppercase sm:text-[10px]">
        {HERO_ACTS[activeAct].caption}
      </p>
    </div>
  );
}

export { ACT_DURATION_MS };
