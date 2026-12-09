"use client";

import { useState } from "react";
import { ROUTES } from "@/lib/config/app";
import { AuthAwareLink } from "./AuthAwareLink";
import {
  ACCENT_COLORS,
  PAGE_DIMENSIONS,
  SAMPLE_RESUME,
  TEMPLATE_DEFINITIONS,
  type PageSizeKey,
  type TemplateId,
} from "@/lib/templates/tokens";
import { ArrowRightIcon } from "./EditorialIcons";

interface MiniResumeProps {
  templateId: TemplateId;
  accentColor: string;
  pageSize: PageSizeKey;
}

function MiniResumeSheet({ templateId, accentColor, pageSize }: MiniResumeProps) {
  const aspectStyle =
    pageSize === "LETTER" ? { aspectRatio: "612 / 792" } : { aspectRatio: "595 / 842" };

  if (templateId === "standard") {
    return (
      <div
        style={aspectStyle}
        className="mx-auto flex w-full max-w-[270px] flex-col justify-between border border-[#0E0E0E]/15 bg-white p-4 text-[#111827] shadow-[0_18px_38px_-18px_rgba(14,14,14,0.28)] transition-all duration-300 group-hover:-translate-y-1.5"
      >
        <div>
          {/* Classic Centered Header */}
          <div className="border-b pb-2 text-center" style={{ borderColor: accentColor }}>
            <p
              className="text-[11px] font-bold tracking-[0.16em] uppercase"
              style={{ color: accentColor }}
            >
              {SAMPLE_RESUME.contact.fullName}
            </p>
            <p className="mt-0.5 text-[6.5px] font-medium text-[#4B5563]">
              {SAMPLE_RESUME.contact.jobTitle} &bull; {SAMPLE_RESUME.contact.location}
            </p>
            <p className="mt-0.5 text-[5.8px] text-[#6B7280]">
              {SAMPLE_RESUME.contact.email} &middot; {SAMPLE_RESUME.contact.phone} &middot;{" "}
              {SAMPLE_RESUME.contact.website}
            </p>
          </div>

          {/* Summary */}
          <div className="mt-2.5">
            <p
              className="border-b border-[#E5E7EB] pb-0.5 text-[6.5px] font-bold tracking-[0.12em] uppercase"
              style={{ color: accentColor }}
            >
              Professional Summary
            </p>
            <p className="mt-1 text-[6px] leading-[1.45] text-[#374151]">
              {SAMPLE_RESUME.summary}
            </p>
          </div>

          {/* Experience */}
          <div className="mt-2.5">
            <p
              className="border-b border-[#E5E7EB] pb-0.5 text-[6.5px] font-bold tracking-[0.12em] uppercase"
              style={{ color: accentColor }}
            >
              Work Experience
            </p>
            <div className="mt-1.5 space-y-2">
              {SAMPLE_RESUME.experience.map((exp) => (
                <div key={exp.company}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[6.5px] font-bold text-[#111827]">{exp.role}</span>
                    <span className="text-[5.5px] text-[#6B7280]">{exp.dates}</span>
                  </div>
                  <p className="text-[5.8px] font-medium text-[#4B5563]">
                    {exp.company} &mdash; {exp.location}
                  </p>
                  <ul className="mt-0.5 space-y-0.5 pl-2 text-[5.7px] leading-[1.42] text-[#374151]">
                    {exp.bullets.slice(0, 2).map((b) => (
                      <li key={b} className="list-disc">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="mt-2.5">
            <p
              className="border-b border-[#E5E7EB] pb-0.5 text-[6.5px] font-bold tracking-[0.12em] uppercase"
              style={{ color: accentColor }}
            >
              Skills &amp; Education
            </p>
            <p className="mt-1 text-[5.7px] leading-[1.45] text-[#374151]">
              <strong className="text-[#111827]">Core Stack:</strong> TypeScript, Next.js,
              React 19, PostgreSQL, Tailwind CSS, Drizzle ORM
            </p>
            <div className="mt-1 flex items-baseline justify-between text-[5.7px] text-[#374151]">
              <span>
                <strong className="text-[#111827]">{SAMPLE_RESUME.education.institution}</strong>{" "}
                &mdash; {SAMPLE_RESUME.education.degree}
              </span>
              <span className="text-[#6B7280]">{SAMPLE_RESUME.education.dates}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-between border-t border-[#F3F4F6] pt-1 font-mono text-[5.5px] text-[#9CA3AF]">
          <span>STANDARD</span>
          <span>{PAGE_DIMENSIONS[pageSize].label.toUpperCase()}</span>
        </div>
      </div>
    );
  }

  if (templateId === "modern") {
    return (
      <div
        style={aspectStyle}
        className="mx-auto flex w-full max-w-[270px] flex-col justify-between border border-[#0E0E0E]/15 bg-white p-4 text-[#111827] shadow-[0_18px_38px_-18px_rgba(14,14,14,0.28)] transition-all duration-300 group-hover:-translate-y-1.5"
      >
        <div>
          {/* Modern Crisp Left Accent Bar Header */}
          <div className="border-l-[3px] pl-2.5" style={{ borderColor: accentColor }}>
            <p
              className="text-[11.5px] font-extrabold tracking-[0.06em] uppercase"
              style={{ color: accentColor }}
            >
              {SAMPLE_RESUME.contact.fullName}
            </p>
            <p className="text-[6.8px] font-semibold text-[#111827]">
              {SAMPLE_RESUME.contact.jobTitle}
            </p>
            <p className="mt-0.5 text-[5.6px] text-[#6B7280]">
              {SAMPLE_RESUME.contact.location} &bull; {SAMPLE_RESUME.contact.email} &bull;{" "}
              {SAMPLE_RESUME.contact.linkedin}
            </p>
          </div>

          {/* Summary */}
          <div className="mt-3">
            <p
              className="text-[6.6px] font-extrabold tracking-[0.14em] uppercase"
              style={{ color: accentColor }}
            >
              Summary
            </p>
            <p className="mt-1 text-[5.9px] leading-[1.46] text-[#374151]">
              {SAMPLE_RESUME.summary}
            </p>
          </div>

          {/* Experience */}
          <div className="mt-2.5">
            <p
              className="text-[6.6px] font-extrabold tracking-[0.14em] uppercase"
              style={{ color: accentColor }}
            >
              Experience
            </p>
            <div className="mt-1.5 space-y-2">
              {SAMPLE_RESUME.experience.map((exp) => (
                <div key={exp.company} className="border-l border-[#E5E7EB] pl-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[6.5px] font-bold text-[#111827]">
                      {exp.role}{" "}
                      <span className="font-normal text-[#6B7280]">/ {exp.company}</span>
                    </span>
                    <span className="font-mono text-[5.3px] text-[#6B7280]">{exp.dates}</span>
                  </div>
                  <ul className="mt-0.5 space-y-0.5 text-[5.7px] leading-[1.42] text-[#374151]">
                    {exp.bullets.slice(0, 2).map((b) => (
                      <li key={b}>&mdash; {b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Clean Inline Skills (Pill-free for ATS) */}
          <div className="mt-2.5">
            <p
              className="text-[6.6px] font-extrabold tracking-[0.14em] uppercase"
              style={{ color: accentColor }}
            >
              Technical Skills
            </p>
            <div className="mt-1 space-y-0.5 text-[5.7px] text-[#374151]">
              {SAMPLE_RESUME.skills.map((group) => (
                <p key={group.category}>
                  <strong className="text-[#111827]">{group.category}:</strong>{" "}
                  {group.items.join(" · ")}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-between border-t border-[#F3F4F6] pt-1 font-mono text-[5.5px] text-[#9CA3AF]">
          <span>MODERN</span>
          <span>{PAGE_DIMENSIONS[pageSize].label.toUpperCase()}</span>
        </div>
      </div>
    );
  }

  // Compact Template: Tighter vertical rhythm, inline company/role/date headers
  return (
    <div
      style={aspectStyle}
      className="mx-auto flex w-full max-w-[270px] flex-col justify-between border border-[#0E0E0E]/15 bg-white p-3.5 text-[#111827] shadow-[0_18px_38px_-18px_rgba(14,14,14,0.28)] transition-all duration-300 group-hover:-translate-y-1.5"
    >
      <div>
        {/* Tight Compact Inline Header */}
        <div
          className="flex items-baseline justify-between border-b-[1.5px] pb-1.5"
          style={{ borderColor: accentColor }}
        >
          <div>
            <p
              className="text-[10.5px] font-bold tracking-[0.08em] uppercase"
              style={{ color: accentColor }}
            >
              {SAMPLE_RESUME.contact.fullName}
            </p>
            <p className="text-[6px] font-semibold text-[#4B5563]">
              {SAMPLE_RESUME.contact.jobTitle}
            </p>
          </div>
          <div className="text-right text-[5.4px] leading-[1.35] text-[#6B7280]">
            <p>{SAMPLE_RESUME.contact.email}</p>
            <p>
              {SAMPLE_RESUME.contact.location} &middot; {SAMPLE_RESUME.contact.website}
            </p>
          </div>
        </div>

        {/* Experience (Dense inline headers) */}
        <div className="mt-2">
          <p
            className="text-[6px] font-bold tracking-[0.14em] uppercase"
            style={{ color: accentColor }}
          >
            Experience
          </p>
          <div className="mt-1 space-y-1.5">
            {SAMPLE_RESUME.experience.map((exp) => (
              <div key={exp.company}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[6px] font-bold text-[#111827]">
                    {exp.company} &middot;{" "}
                    <span className="font-semibold text-[#374151]">{exp.role}</span>
                  </span>
                  <span className="font-mono text-[5.2px] text-[#6B7280]">{exp.dates}</span>
                </div>
                <ul className="mt-0.5 space-y-0.5 pl-2 text-[5.4px] leading-[1.36] text-[#374151]">
                  {exp.bullets.map((b) => (
                    <li key={b} className="list-disc">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Projects */}
        <div className="mt-2">
          <p
            className="text-[6px] font-bold tracking-[0.14em] uppercase"
            style={{ color: accentColor }}
          >
            Projects
          </p>
          {SAMPLE_RESUME.projects.map((proj) => (
            <div key={proj.name} className="mt-0.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[5.9px] font-bold text-[#111827]">
                  {proj.name} &mdash;{" "}
                  <span className="font-normal text-[#6B7280]">{proj.tech.join(", ")}</span>
                </span>
                <span className="font-mono text-[5.1px] text-[#6B7280]">{proj.role}</span>
              </div>
              <p className="text-[5.4px] leading-[1.35] text-[#374151]">{proj.bullet}</p>
            </div>
          ))}
        </div>

        {/* Education & Skills Compact Block */}
        <div className="mt-2 border-t border-[#E5E7EB] pt-1.5">
          <div className="flex items-baseline justify-between text-[5.6px]">
            <span>
              <strong className="text-[#111827]">{SAMPLE_RESUME.education.institution}</strong>{" "}
              &middot; {SAMPLE_RESUME.education.degree} (GPA {SAMPLE_RESUME.education.gpa})
            </span>
            <span className="font-mono text-[5.2px] text-[#6B7280]">
              {SAMPLE_RESUME.education.dates}
            </span>
          </div>
          <p className="mt-1 text-[5.4px] leading-[1.35] text-[#374151]">
            <strong className="text-[#111827]">Skills:</strong> TypeScript, Next.js, React,
            Node.js, PostgreSQL, Drizzle ORM, Stripe API, Playwright, CI/CD
          </p>
        </div>
      </div>

      <div className="flex justify-between border-t border-[#F3F4F6] pt-1 font-mono text-[5.5px] text-[#9CA3AF]">
        <span>COMPACT</span>
        <span>{PAGE_DIMENSIONS[pageSize].label.toUpperCase()}</span>
      </div>
    </div>
  );
}

export function TemplateGallerySection() {
  const [accentColor, setAccentColor] = useState<string>(ACCENT_COLORS[0].hex);
  const [pageSize, setPageSize] = useState<PageSizeKey>("LETTER");

  return (
    <section
      id="templates"
      aria-label="ATS-safe resume templates"
      className="bg-[#F7F7F5] text-[#0E0E0E]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:py-24">
        {/* Section Header Bar — GAZU "BEST OF GAZU / VIEW ALL" Counterpart + Live Theme Controls */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#0E0E0E]/12 pb-6 sm:gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.22em] text-[#666660] uppercase">
              SINGLE-COLUMN COLLECTION
            </p>
            <h2 className="mt-2 text-[24px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase sm:text-[32px]">
              ATS-SAFE TEMPLATES
            </h2>
          </div>

          {/* Live Accent Swatch + US Letter/A4 Switcher */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#52524E] uppercase">
                ACCENT
              </span>
              <div className="flex items-center gap-2 sm:gap-1.5" role="radiogroup" aria-label="Template accent color">
                {ACCENT_COLORS.map((color) => {
                  const active = accentColor === color.hex;
                  return (
                    <button
                      key={color.hex}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={`Accent color ${color.name}`}
                      title={color.name}
                      onClick={() => setAccentColor(color.hex)}
                      className={`h-6 w-6 rounded-full transition-transform sm:h-5 sm:w-5 ${
                        active
                          ? "scale-110 ring-2 ring-[#0E0E0E] ring-offset-2 ring-offset-[#F7F7F5]"
                          : "opacity-80 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center border border-[#0E0E0E]/20 bg-white p-0.5">
              {(["LETTER", "A4"] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setPageSize(size)}
                  className={`px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                    pageSize === size
                      ? "bg-[#0E0E0E] text-[#F5F5F2]"
                      : "text-[#52524E] hover:text-[#0E0E0E]"
                  }`}
                >
                  {size === "LETTER" ? "US LETTER" : "A4"}
                </button>
              ))}
            </div>

            <a
              href="#pricing"
              className="border-b border-[#0E0E0E] pb-0.5 text-[11px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase transition-opacity hover:opacity-65"
            >
              COMPARE PLANS
            </a>
          </div>
        </div>

        {/* 3 Architectural Editorial Template Cards */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {TEMPLATE_DEFINITIONS.map((template) => (
            <article key={template.id} className="group flex flex-col">
              {/* Studio Backdrop Card Container matching GAZU Gallery Grid */}
              <div className="relative flex min-h-[350px] items-center justify-center overflow-hidden bg-[#EAEAE6] px-4 py-7 transition-colors group-hover:bg-[#E4E4DF] sm:min-h-[420px] sm:px-6 sm:py-9">
                {/* Top-right circular tier badge (GAZU top-right circular corner badge motif) */}
                <span
                  className={`absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full font-mono text-[9px] font-bold tracking-[0.1em] uppercase shadow-sm ${
                    template.tier === "free"
                      ? "border border-[#0E0E0E]/15 bg-white text-[#0E0E0E]"
                      : "bg-[#0E0E0E] text-[#F5F5F2]"
                  }`}
                >
                  {template.tier}
                </span>

                <MiniResumeSheet
                  templateId={template.id}
                  accentColor={accentColor}
                  pageSize={pageSize}
                />
              </div>

              {/* Card Metadata & Action */}
              <div className="mt-5 flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-[16px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase">
                      {template.name}
                    </h3>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-[#767670] uppercase">
                      {template.edition}
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] leading-[1.6] text-[#52524E]">
                    {template.tagline}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {template.specs.map((spec) => (
                      <span
                        key={spec}
                        className="border border-[#0E0E0E]/15 bg-white px-2 py-0.5 font-mono text-[9.5px] tracking-[0.06em] text-[#454540] uppercase"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#0E0E0E]/10 pt-4">
                  <span className="text-[11px] text-[#666660]">{template.bestFor}</span>
                  <AuthAwareLink
                    href={`${ROUTES.signUp}?template=${template.id}`}
                    authedHref={ROUTES.dashboard}
                    className="inline-flex shrink-0 items-center gap-1.5 border-b border-[#0E0E0E] pb-0.5 text-[10.5px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase transition-all group-hover:gap-2.5"
                  >
                    <span>USE</span>
                    <ArrowRightIcon className="h-3 w-3" />
                  </AuthAwareLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
