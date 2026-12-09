import { ArrowRightIcon } from "./EditorialIcons";

interface PillarItem {
  id: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  visual: "ai" | "ats" | "pdf";
}

const PILLARS: PillarItem[] = [
  {
    id: "ai-writer",
    title: "AI WRITER",
    description:
      "Turn rough notes into quantified, strong action-verb bullets and crisp 2–3 sentence summaries.",
    cta: "TRY AI WRITER",
    href: "#ats-studio",
    visual: "ai",
  },
  {
    id: "ats-engine",
    title: "ATS ENGINE",
    description:
      "Deterministic 0–100 score and cached JD keyword matcher reacting instantly to every keystroke.",
    cta: "TEST ATS SCORE",
    href: "#ats-studio",
    visual: "ats",
  },
  {
    id: "pdf-parity",
    title: "PDF PARITY",
    description:
      "Server-rendered, text-selectable US Letter & A4 PDFs sharing exact font metrics with live preview.",
    cta: "VIEW TEMPLATES",
    href: "#templates",
    visual: "pdf",
  },
];

function PillarMiniature({ kind }: { kind: PillarItem["visual"] }) {
  if (kind === "ai") {
    return (
      <div className="relative flex h-[108px] w-[94px] shrink-0 flex-col justify-between overflow-hidden bg-[#E7E7E2] p-2.5 text-[#0E0E0E]">
        <div className="flex items-center justify-between border-b border-[#0E0E0E]/20 pb-1 font-mono text-[6px] tracking-[0.14em] uppercase">
          <span>GEMINI</span>
          <span>01</span>
        </div>
        <div className="space-y-1.5">
          <div className="h-[3px] w-11 bg-[#0E0E0E]/25 line-through" />
          <div className="bg-[#0E0E0E] px-1.5 py-1 font-mono text-[7px] font-bold tracking-[0.06em] text-[#F5F5F2]">
            +42% LIFT
          </div>
          <div className="space-y-1">
            <div className="h-[2.5px] w-full bg-[#0E0E0E]/75" />
            <div className="h-[2.5px] w-4/5 bg-[#0E0E0E]/45" />
          </div>
        </div>
        <div className="font-mono text-[6px] tracking-[0.12em] text-[#52524E] uppercase">
          [X%] SAFE
        </div>
      </div>
    );
  }

  if (kind === "ats") {
    return (
      <div className="relative flex h-[108px] w-[94px] shrink-0 flex-col items-center justify-between overflow-hidden bg-[#E7E7E2] p-2.5 text-[#0E0E0E]">
        <div className="flex w-full items-center justify-between font-mono text-[6px] tracking-[0.14em] uppercase">
          <span>SCORE</span>
          <span>02</span>
        </div>
        <div className="relative flex h-[54px] w-[54px] items-center justify-center">
          <svg viewBox="0 0 54 54" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle
              cx="27"
              cy="27"
              r="22"
              fill="none"
              stroke="#0E0E0E"
              strokeOpacity="0.14"
              strokeWidth="3.5"
            />
            <circle
              cx="27"
              cy="27"
              r="22"
              fill="none"
              stroke="#0E0E0E"
              strokeWidth="3.5"
              strokeDasharray="138.2"
              strokeDashoffset="6"
            />
          </svg>
          <span className="absolute font-mono text-[15px] font-bold tracking-tight text-[#0E0E0E]">
            96
          </span>
        </div>
        <div className="grid w-full grid-cols-3 gap-1">
          <span className="h-1 bg-[#0E0E0E]" />
          <span className="h-1 bg-[#0E0E0E]" />
          <span className="h-1 bg-[#0E0E0E]/40" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[108px] w-[94px] shrink-0 flex-col justify-between overflow-hidden bg-[#E7E7E2] p-2.5 text-[#0E0E0E]">
      <div className="flex items-center justify-between font-mono text-[6px] tracking-[0.14em] uppercase">
        <span>1-PAGE</span>
        <span>03</span>
      </div>
      <div className="mx-auto w-[54px] border border-[#0E0E0E] bg-[#FDFDFB] p-1.5 shadow-sm">
        <div className="mx-auto h-1.5 w-7 bg-[#0E0E0E]" />
        <div className="mt-1 h-[1px] w-full bg-[#0E0E0E]/30" />
        <div className="mt-1.5 space-y-1">
          <div className="h-[2px] w-full bg-[#0E0E0E]/65" />
          <div className="h-[2px] w-5/6 bg-[#0E0E0E]/40" />
          <div className="h-[2px] w-full bg-[#0E0E0E]/65" />
          <div className="h-[2px] w-2/3 bg-[#0E0E0E]/40" />
        </div>
      </div>
      <div className="flex justify-between font-mono text-[6px] tracking-[0.1em] text-[#52524E] uppercase">
        <span>LETTER</span>
        <span>A4</span>
      </div>
    </div>
  );
}

export function FeaturePillarStrip() {
  return (
    <section
      id="features"
      aria-label="Core capabilities"
      className="bg-[#0E0E0E] text-[#F5F5F2]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8 lg:gap-12">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.id}
              className="group flex items-start gap-4 sm:items-center sm:gap-6"
            >
              <PillarMiniature kind={pillar.visual} />
              <div className="flex min-w-0 flex-1 flex-col">
                <h2 className="text-[14px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase sm:text-[15px]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-[12.5px] leading-[1.6] text-[#AEAEA6] sm:max-w-[260px]">
                  {pillar.description}
                </p>
                <a
                  href={pillar.href}
                  className="mt-3.5 inline-flex w-fit items-center gap-2 border-b border-white/60 pb-1 text-[10.5px] font-semibold tracking-[0.16em] text-[#F5F5F2] uppercase transition-all group-hover:border-white group-hover:gap-3 sm:mt-4"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRightIcon className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
