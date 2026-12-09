"use client";

import { useState, type KeyboardEvent } from "react";
import { useWorkspace } from "@/lib/store/workspace";
import { RESUME_FIELD_LIMITS } from "@/lib/validation/resume";
import type {
  ContactInfo,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeContent,
  SkillGroup,
} from "@/lib/types/resume";
import { CloseIcon, SparkleIcon } from "@/components/landing/EditorialIcons";
import { PlusIcon, TrashIcon } from "@/components/app/AppIcons";

const INPUT_CLASS =
  "mt-1 w-full border border-[#0E0E0E]/20 bg-white px-3 py-2 text-[16px] text-[#0E0E0E] outline-none transition-colors placeholder:text-[#8A8A84] focus:border-[#0E0E0E] disabled:bg-[#EFEFEB] disabled:text-[#666660] sm:text-[13px]";
const LABEL_CLASS =
  "block font-mono text-[9.5px] tracking-[0.15em] text-[#52524E] uppercase";

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
}

/* ============================================================================
 * 1. CONTACT INFO FORM
 * ========================================================================== */
export function ContactForm({
  value,
  disabled,
  onChange,
}: {
  value: ContactInfo;
  disabled: boolean;
  onChange: (next: ContactInfo) => void;
}) {
  const update = (field: keyof ContactInfo, val: string) =>
    onChange({ ...value, [field]: val });

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      <div>
        <label className={LABEL_CLASS}>Full Name</label>
        <input
          type="text"
          disabled={disabled}
          maxLength={RESUME_FIELD_LIMITS.contactShort}
          value={value.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          placeholder="Elena Vance"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Target Job Title</label>
        <input
          type="text"
          disabled={disabled}
          maxLength={RESUME_FIELD_LIMITS.contactShort}
          value={value.jobTitle}
          onChange={(e) => update("jobTitle", e.target.value)}
          placeholder="Senior Product Engineer"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Email</label>
        <input
          type="email"
          disabled={disabled}
          maxLength={RESUME_FIELD_LIMITS.contactShort}
          value={value.email}
          onChange={(e) => update("email", e.target.value)}
          placeholder="elena.vance@domain.com"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Phone</label>
        <input
          type="tel"
          disabled={disabled}
          maxLength={RESUME_FIELD_LIMITS.phone}
          value={value.phone}
          onChange={(e) => update("phone", e.target.value)}
          placeholder="(415) 555-0194"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>Location</label>
        <input
          type="text"
          disabled={disabled}
          maxLength={RESUME_FIELD_LIMITS.contactShort}
          value={value.location}
          onChange={(e) => update("location", e.target.value)}
          placeholder="San Francisco, CA"
          className={INPUT_CLASS}
        />
      </div>
      <div>
        <label className={LABEL_CLASS}>LinkedIn URL</label>
        <input
          type="text"
          disabled={disabled}
          maxLength={RESUME_FIELD_LIMITS.url}
          value={value.linkedin}
          onChange={(e) => update("linkedin", e.target.value)}
          placeholder="linkedin.com/in/elenavance"
          className={INPUT_CLASS}
        />
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL_CLASS}>Portfolio / Website</label>
        <input
          type="text"
          disabled={disabled}
          maxLength={RESUME_FIELD_LIMITS.url}
          value={value.website}
          onChange={(e) => update("website", e.target.value)}
          placeholder="elenavance.dev or [Portfolio](https://elenavance.dev)"
          className={INPUT_CLASS}
        />
        <p className="mt-1.5 font-mono text-[9.5px] text-[#666660]">
          Email, LinkedIn, and Website render as clickable links in preview &amp; PDF.
          Use <span className="text-[#0E0E0E]">[Label](https://...)</span> for custom link text.
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. PROFESSIONAL SUMMARY FORM (+ Simulated AI Draft)
 * ========================================================================== */
export function SummaryForm({
  content,
  targetRole,
  disabled,
  onChange,
  onQuotaBlocked,
}: {
  content: ResumeContent;
  targetRole?: string;
  disabled: boolean;
  onChange: (summary: string) => void;
  onQuotaBlocked: () => void;
}) {
  const { generateAiSummary } = useWorkspace();
  const [drafting, setDrafting] = useState(false);
  const [previousSummary, setPreviousSummary] = useState<string | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);

  const wordCount = content.summary.trim()
    ? content.summary.trim().split(/\s+/).length
    : 0;

  const handleAiDraft = async () => {
    setDraftError(null);
    setPreviousSummary(content.summary);
    setDrafting(true);
    const result = await generateAiSummary({ content, targetRole });
    setDrafting(false);

    if (!result.ok) {
      setPreviousSummary(null);
      if (result.reason === "ai_quota") {
        onQuotaBlocked();
        return;
      }
      setDraftError(result.error ?? "Unable to draft summary.");
      return;
    }

    onChange(result.summary);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`font-mono text-[10px] uppercase ${
            content.summary.length > RESUME_FIELD_LIMITS.summary
              ? "font-bold text-[#991b1b]"
              : "text-[#666660]"
          }`}
        >
          2–3 CRISP SENTENCES &bull; {wordCount} WORDS &bull;{" "}
          {content.summary.length.toLocaleString()}/
          {RESUME_FIELD_LIMITS.summary.toLocaleString()} CHARS
        </span>
        <div className="flex items-center gap-2">
          {previousSummary !== null && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                onChange(previousSummary);
                setPreviousSummary(null);
              }}
              className="border-b border-[#0E0E0E] font-mono text-[9.5px] uppercase text-[#0E0E0E]"
            >
              UNDO AI DRAFT
            </button>
          )}
          <button
            type="button"
            disabled={disabled || drafting}
            onClick={handleAiDraft}
            className="inline-flex items-center gap-1.5 bg-[#0E0E0E] px-3 py-1.5 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-50"
          >
            <SparkleIcon className="h-3 w-3" />
            <span>{drafting ? "DRAFTING..." : "AI GENERATE SUMMARY"}</span>
          </button>
        </div>
      </div>

      {draftError && (
        <p
          role="alert"
          className="border border-[#991b1b] bg-[#991b1b]/10 px-3 py-2 font-mono text-[10px] text-[#991b1b]"
        >
          {draftError}
        </p>
      )}

      <textarea
        rows={4}
        disabled={disabled}
        maxLength={RESUME_FIELD_LIMITS.summary}
        value={content.summary}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Concise 2–3 sentence summary highlighting years of experience, core domain, and measurable outcomes..."
        className={INPUT_CLASS}
      />
      {content.summary.length > RESUME_FIELD_LIMITS.summary && (
        <p role="alert" className="font-mono text-[9.5px] text-[#991b1b]">
          Professional summary exceeds the{" "}
          {RESUME_FIELD_LIMITS.summary.toLocaleString()}-character limit. Shorten it to
          save.
        </p>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. WORK EXPERIENCE FORM (+ AI Bullet Assistant Hook)
 * ========================================================================== */
export function ExperienceForm({
  items,
  disabled,
  onChange,
  onOpenAiModal,
}: {
  items: ExperienceItem[];
  disabled: boolean;
  onChange: (next: ExperienceItem[]) => void;
  onOpenAiModal: (payload: {
    entryId: string;
    role: string;
    company: string;
    initialNotes?: string;
  }) => void;
}) {
  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: makeLocalId("exp"),
        company: "",
        role: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        bullets: [""],
      },
    ]);
  };

  const removeItem = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  const updateBullet = (itemId: string, bulletIdx: number, val: string) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    const nextBullets = [...target.bullets];
    nextBullets[bulletIdx] = val;
    updateItem(itemId, { bullets: nextBullets });
  };

  const addBullet = (itemId: string) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    updateItem(itemId, { bullets: [...target.bullets, ""] });
  };

  const removeBullet = (itemId: string, bulletIdx: number) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    const nextBullets = target.bullets.filter((_, i) => i !== bulletIdx);
    updateItem(itemId, { bullets: nextBullets.length > 0 ? nextBullets : [""] });
  };

  return (
    <div className="space-y-4">
      {items.map((exp, idx) => (
        <div
          key={exp.id}
          className="border border-[#0E0E0E]/15 bg-[#F7F7F5] p-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#0E0E0E]/10 pb-2.5">
            <span className="min-w-0 truncate font-mono text-[10px] font-bold tracking-[0.14em] text-[#0E0E0E] uppercase">
              ROLE 0{idx + 1} {exp.company ? `— ${exp.company}` : ""}
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => removeItem(exp.id)}
              title="Remove role"
              aria-label={`Remove role ${idx + 1}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0E0E0E]/15 text-[#52524E] transition-colors hover:border-[#991b1b] hover:bg-[#991b1b] hover:text-white disabled:opacity-40 sm:h-7 sm:w-7"
            >
              <TrashIcon />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Job Title / Role</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={exp.role}
                onChange={(e) => updateItem(exp.id, { role: e.target.value })}
                placeholder="Senior Frontend Engineer"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Company</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={exp.company}
                onChange={(e) => updateItem(exp.id, { company: e.target.value })}
                placeholder="Northstar Cloud"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Location</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={exp.location}
                onChange={(e) => updateItem(exp.id, { location: e.target.value })}
                placeholder="San Francisco, CA"
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={LABEL_CLASS}>Start Date</label>
                <input
                  type="text"
                  disabled={disabled}
                  maxLength={RESUME_FIELD_LIMITS.date}
                  value={exp.startDate}
                  onChange={(e) => updateItem(exp.id, { startDate: e.target.value })}
                  placeholder="Jan 2023"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>End Date</label>
                <input
                  type="text"
                  disabled={disabled || exp.current}
                  maxLength={RESUME_FIELD_LIMITS.date}
                  value={exp.current ? "Present" : exp.endDate}
                  onChange={(e) => updateItem(exp.id, { endDate: e.target.value })}
                  placeholder="Present"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 font-mono text-[10px] text-[#52524E] uppercase">
            <input
              type="checkbox"
              disabled={disabled}
              checked={exp.current}
              onChange={(e) =>
                updateItem(exp.id, {
                  current: e.target.checked,
                  endDate: e.target.checked ? "Present" : "",
                })
              }
              className="h-3.5 w-3.5 accent-[#0E0E0E]"
            />
            <span>Current Role</span>
          </label>

          {/* Bullets */}
          <div className="mt-4 space-y-2 border-t border-[#0E0E0E]/10 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={LABEL_CLASS}>Impact Bullets</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onOpenAiModal({
                    entryId: exp.id,
                    role: exp.role,
                    company: exp.company,
                    initialNotes: exp.bullets.find((b) => b.trim()) ?? "",
                  })
                }
                className="inline-flex items-center gap-1.5 bg-[#0E0E0E] px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27] disabled:opacity-40"
              >
                <SparkleIcon className="h-3 w-3" />
                <span>AI BULLET WRITER</span>
              </button>
            </div>

            {exp.bullets.map((bullet, bIdx) => (
              <div key={`${exp.id}-bullet-${bIdx}`} className="flex items-start gap-2">
                <textarea
                  rows={2}
                  disabled={disabled}
                  maxLength={RESUME_FIELD_LIMITS.bullet}
                  value={bullet}
                  onChange={(e) => updateBullet(exp.id, bIdx, e.target.value)}
                  placeholder="Architected X that reduced Y by Z%..."
                  className="min-w-0 flex-1 border border-[#0E0E0E]/20 bg-white px-3 py-2 text-[16px] leading-snug text-[#0E0E0E] outline-none focus:border-[#0E0E0E] disabled:bg-[#EFEFEB] sm:text-[12.5px]"
                />
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeBullet(exp.id, bIdx)}
                  aria-label="Remove bullet"
                  className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0E0E0E]/15 text-[#666660] hover:border-[#991b1b] hover:text-[#991b1b] disabled:opacity-40 sm:h-7 sm:w-7"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            <button
              type="button"
              disabled={disabled}
              onClick={() => addBullet(exp.id)}
              className="inline-flex items-center gap-1 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase hover:opacity-70 disabled:opacity-40"
            >
              <PlusIcon className="h-3 w-3" />
              <span>ADD BULLET</span>
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={addItem}
        className="flex w-full items-center justify-center gap-2 border border-dashed border-[#0E0E0E]/35 bg-white py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase transition-colors hover:border-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-40"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        <span>ADD WORK EXPERIENCE</span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 4. EDUCATION FORM
 * ========================================================================== */
export function EducationForm({
  items,
  disabled,
  onChange,
}: {
  items: EducationItem[];
  disabled: boolean;
  onChange: (next: EducationItem[]) => void;
}) {
  const updateItem = (id: string, patch: Partial<EducationItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: makeLocalId("edu"),
        institution: "",
        degree: "",
        field: "",
        location: "",
        startDate: "",
        endDate: "",
        gpa: "",
      },
    ]);
  };

  const removeItem = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-4">
      {items.map((edu, idx) => (
        <div key={edu.id} className="border border-[#0E0E0E]/15 bg-[#F7F7F5] p-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#0E0E0E]/10 pb-2">
            <span className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
              DEGREE 0{idx + 1}
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => removeItem(edu.id)}
              aria-label={`Remove degree ${idx + 1}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0E0E0E]/15 text-[#52524E] hover:border-[#991b1b] hover:bg-[#991b1b] hover:text-white disabled:opacity-40 sm:h-7 sm:w-7"
            >
              <TrashIcon />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Institution</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.institution}
                value={edu.institution}
                onChange={(e) => updateItem(edu.id, { institution: e.target.value })}
                placeholder="University of Michigan"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Degree</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={edu.degree}
                onChange={(e) => updateItem(edu.id, { degree: e.target.value })}
                placeholder="Bachelor of Science"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Field of Study</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={edu.field}
                onChange={(e) => updateItem(edu.id, { field: e.target.value })}
                placeholder="Computer Science"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Location</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={edu.location}
                onChange={(e) => updateItem(edu.id, { location: e.target.value })}
                placeholder="Ann Arbor, MI"
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 min-[400px]:grid-cols-3">
              <div>
                <label className={LABEL_CLASS}>Start</label>
                <input
                  type="text"
                  disabled={disabled}
                  maxLength={RESUME_FIELD_LIMITS.date}
                  value={edu.startDate}
                  onChange={(e) => updateItem(edu.id, { startDate: e.target.value })}
                  placeholder="2016"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>End</label>
                <input
                  type="text"
                  disabled={disabled}
                  maxLength={RESUME_FIELD_LIMITS.date}
                  value={edu.endDate}
                  onChange={(e) => updateItem(edu.id, { endDate: e.target.value })}
                  placeholder="2020"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="col-span-2 min-[400px]:col-span-1">
                <label className={LABEL_CLASS}>GPA</label>
                <input
                  type="text"
                  disabled={disabled}
                  maxLength={RESUME_FIELD_LIMITS.gpa}
                  value={edu.gpa}
                  onChange={(e) => updateItem(edu.id, { gpa: e.target.value })}
                  placeholder="3.85"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={addItem}
        className="flex w-full items-center justify-center gap-2 border border-dashed border-[#0E0E0E]/35 bg-white py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase hover:border-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-40"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        <span>ADD EDUCATION</span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 5. SKILLS FORM (Categorized inline skill tags)
 * ========================================================================== */
export function SkillsForm({
  groups,
  disabled,
  onChange,
}: {
  groups: SkillGroup[];
  disabled: boolean;
  onChange: (next: SkillGroup[]) => void;
}) {
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});

  const updateGroup = (id: string, patch: Partial<SkillGroup>) => {
    onChange(groups.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const addSkillToGroup = (groupId: string) => {
    const raw = (draftInputs[groupId] ?? "").trim();
    if (!raw) return;
    const tokens = raw
      .split(",")
      .map((t) => t.trim().slice(0, RESUME_FIELD_LIMITS.skillItem))
      .filter(Boolean);
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    const merged = [...group.items];
    for (const token of tokens) {
      if (merged.length >= 50) break;
      if (!merged.some((x) => x.toLowerCase() === token.toLowerCase())) {
        merged.push(token);
      }
    }
    updateGroup(groupId, { items: merged });
    setDraftInputs((prev) => ({ ...prev, [groupId]: "" }));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, groupId: string) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkillToGroup(groupId);
    }
  };

  const removeSkill = (groupId: string, skill: string) => {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    updateGroup(groupId, { items: group.items.filter((item) => item !== skill) });
  };

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.id} className="border border-[#0E0E0E]/15 bg-[#F7F7F5] p-4">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label className={LABEL_CLASS}>Skill Category</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.skillCategory}
                value={group.category}
                onChange={(e) => updateGroup(group.id, { category: e.target.value })}
                placeholder="e.g., Languages, Frameworks, Tools"
                className={INPUT_CLASS}
              />
            </div>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(groups.filter((g) => g.id !== group.id))}
              title="Remove category"
              className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center border border-[#0E0E0E]/15 bg-white text-[#52524E] hover:border-[#991b1b] hover:bg-[#991b1b] hover:text-white disabled:opacity-40"
            >
              <TrashIcon />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {group.items.map((skill) => (
              <span
                key={`${group.id}-${skill}`}
                className="inline-flex items-center gap-1.5 border border-[#0E0E0E] bg-[#0E0E0E] px-2.5 py-1 font-mono text-[10.5px] text-[#F5F5F2]"
              >
                <span>{skill}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeSkill(group.id, skill)}
                    aria-label={`Remove ${skill}`}
                    className="text-white/70 hover:text-white"
                  >
                    <CloseIcon className="h-3 w-3" />
                  </button>
                )}
              </span>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              disabled={disabled}
              value={draftInputs[group.id] ?? ""}
              onChange={(e) =>
                setDraftInputs((prev) => ({ ...prev, [group.id]: e.target.value }))
              }
              onKeyDown={(e) => handleKeyDown(e, group.id)}
              placeholder="Type skill & press Enter (or comma-separated)"
              className="min-w-0 flex-1 border border-[#0E0E0E]/20 bg-white px-3 py-1.5 text-[16px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E] disabled:bg-[#EFEFEB] sm:text-[12.5px]"
            />
            <button
              type="button"
              disabled={disabled}
              onClick={() => addSkillToGroup(group.id)}
              className="shrink-0 border border-[#0E0E0E] bg-white px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase hover:bg-[#0E0E0E] hover:text-white disabled:opacity-40 sm:px-3"
            >
              ADD
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          onChange([
            ...groups,
            { id: makeLocalId("skill"), category: "Tools", items: [] },
          ])
        }
        className="flex w-full items-center justify-center gap-2 border border-dashed border-[#0E0E0E]/35 bg-white py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase hover:border-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-40"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        <span>ADD SKILL CATEGORY</span>
      </button>
    </div>
  );
}

/* ============================================================================
 * 6. PROJECTS FORM (+ AI Bullet Assistant Hook)
 * ========================================================================== */
export function ProjectsForm({
  items,
  disabled,
  onChange,
  onOpenAiModal,
}: {
  items: ProjectItem[];
  disabled: boolean;
  onChange: (next: ProjectItem[]) => void;
  onOpenAiModal: (payload: {
    entryId: string;
    role: string;
    company: string;
    initialNotes?: string;
  }) => void;
}) {
  const updateItem = (id: string, patch: Partial<ProjectItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addProject = () => {
    onChange([
      ...items,
      {
        id: makeLocalId("proj"),
        name: "",
        role: "",
        url: "",
        technologies: [],
        bullets: [""],
      },
    ]);
  };

  const updateBullet = (id: string, bIdx: number, val: string) => {
    const target = items.find((p) => p.id === id);
    if (!target) return;
    const next = [...target.bullets];
    next[bIdx] = val;
    updateItem(id, { bullets: next });
  };

  return (
    <div className="space-y-4">
      {items.map((proj, idx) => (
        <div key={proj.id} className="border border-[#0E0E0E]/15 bg-[#F7F7F5] p-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#0E0E0E]/10 pb-2">
            <span className="min-w-0 truncate font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
              PROJECT 0{idx + 1} {proj.name ? `— ${proj.name}` : ""}
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange(items.filter((p) => p.id !== proj.id))}
              aria-label={`Remove project ${idx + 1}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0E0E0E]/15 text-[#52524E] hover:border-[#991b1b] hover:bg-[#991b1b] hover:text-white disabled:opacity-40 sm:h-7 sm:w-7"
            >
              <TrashIcon />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Project Name</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={proj.name}
                onChange={(e) => updateItem(proj.id, { name: e.target.value })}
                placeholder="MetricLens CLI"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Your Role</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.roleOrCompany}
                value={proj.role}
                onChange={(e) => updateItem(proj.id, { role: e.target.value })}
                placeholder="Creator & Maintainer"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Link / Repo URL</label>
              <input
                type="text"
                disabled={disabled}
                maxLength={RESUME_FIELD_LIMITS.url}
                value={proj.url}
                onChange={(e) => updateItem(proj.id, { url: e.target.value })}
                placeholder="github.com/user/repo or [Demo](https://...)"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Technologies (comma-separated)</label>
              <input
                type="text"
                disabled={disabled}
                value={proj.technologies.join(", ")}
                onChange={(e) =>
                  updateItem(proj.id, {
                    technologies: e.target.value
                      .split(",")
                      .map((t) => t.trim().slice(0, RESUME_FIELD_LIMITS.skillItem))
                      .filter(Boolean)
                      .slice(0, 30),
                  })
                }
                placeholder="TypeScript, PostgreSQL, Next.js"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-4 space-y-2 border-t border-[#0E0E0E]/10 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={LABEL_CLASS}>Project Highlights</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onOpenAiModal({
                    entryId: proj.id,
                    role: proj.role || "Creator",
                    company: proj.name || "Project",
                    initialNotes: proj.bullets[0] ?? "",
                  })
                }
                className="inline-flex items-center gap-1.5 bg-[#0E0E0E] px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.14em] text-[#F5F5F2] uppercase hover:bg-[#2A2A27] disabled:opacity-40"
              >
                <SparkleIcon className="h-3 w-3" />
                <span>AI BULLET WRITER</span>
              </button>
            </div>

            {proj.bullets.map((b, bIdx) => (
              <div key={`${proj.id}-b-${bIdx}`} className="flex items-start gap-2">
                <textarea
                  rows={2}
                  disabled={disabled}
                  maxLength={RESUME_FIELD_LIMITS.bullet}
                  value={b}
                  onChange={(e) => updateBullet(proj.id, bIdx, e.target.value)}
                  placeholder="Shipped an open-source tool adopted by 180+ CI pipelines..."
                  className="min-w-0 flex-1 border border-[#0E0E0E]/20 bg-white px-3 py-2 text-[16px] leading-snug text-[#0E0E0E] outline-none focus:border-[#0E0E0E] disabled:bg-[#EFEFEB] sm:text-[12.5px]"
                />
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    const next = proj.bullets.filter((_, i) => i !== bIdx);
                    updateItem(proj.id, { bullets: next.length > 0 ? next : [""] });
                  }}
                  aria-label="Remove project bullet"
                  className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#0E0E0E]/15 text-[#666660] hover:border-[#991b1b] hover:text-[#991b1b] disabled:opacity-40 sm:h-7 sm:w-7"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            <button
              type="button"
              disabled={disabled}
              onClick={() => updateItem(proj.id, { bullets: [...proj.bullets, ""] })}
              className="inline-flex items-center gap-1 font-mono text-[9.5px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase hover:opacity-70 disabled:opacity-40"
            >
              <PlusIcon className="h-3 w-3" />
              <span>ADD BULLET</span>
            </button>
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={addProject}
        className="flex w-full items-center justify-center gap-2 border border-dashed border-[#0E0E0E]/35 bg-white py-2.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#0E0E0E] uppercase hover:border-[#0E0E0E] hover:bg-[#EFEFEB] disabled:opacity-40"
      >
        <PlusIcon className="h-3.5 w-3.5" />
        <span>ADD PROJECT</span>
      </button>
    </div>
  );
}
