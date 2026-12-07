import type { ReactNode } from "react";
import {
  FONT_SIZE_PT,
  MARGIN_PT,
  PAGE_DIMENSIONS,
  type TemplateId,
  type ThemeConfig,
} from "@/lib/templates/tokens";
import type {
  ResumeContent,
  SectionConfigItem,
  SectionId,
} from "@/lib/types/resume";

export interface ResumePreviewSheetProps {
  templateId: TemplateId;
  themeConfig: ThemeConfig;
  sectionConfig: SectionConfigItem[];
  content: ResumeContent;
  showPageBoundary?: boolean;
}

export function ResumePreviewSheet({
  templateId,
  themeConfig,
  sectionConfig,
  content,
  showPageBoundary = false,
}: ResumePreviewSheetProps) {
  const page = PAGE_DIMENSIONS[themeConfig.pageSize];
  const baseFontPt = FONT_SIZE_PT[themeConfig.fontSize];
  const marginPt = MARGIN_PT[themeConfig.margins];
  const accent = themeConfig.accentColor;

  const isCompact = templateId === "compact";
  const isModern = templateId === "modern";

  // Convert pt to px at 1pt = 1px inside the exact 612x792 / 595x842 coordinate system
  const bodySize = isCompact ? baseFontPt - 0.6 : baseFontPt;
  const headingSize = isCompact ? bodySize + 0.5 : bodySize + 1;
  const nameSize = isCompact ? bodySize + 8 : isModern ? bodySize + 10 : bodySize + 9;
  const sectionGap = isCompact ? 11 : 16;
  const itemGap = isCompact ? 7 : 11;
  const lineHeight = isCompact ? 1.35 : 1.46;

  const contactItems = [
    content.contact.email,
    content.contact.phone,
    content.contact.location,
    content.contact.linkedin,
    content.contact.website,
  ].filter((item) => item.trim().length > 0);

  const renderSectionTitle = (label: string) => {
    if (isModern) {
      return (
        <h2
          style={{
            fontSize: `${headingSize}px`,
            color: accent,
            letterSpacing: "0.14em",
            marginBottom: isCompact ? "4px" : "6px",
          }}
          className="font-extrabold uppercase"
        >
          {label}
        </h2>
      );
    }

    if (isCompact) {
      return (
        <h2
          style={{
            fontSize: `${headingSize}px`,
            color: accent,
            borderBottom: `1px solid ${accent}33`,
            letterSpacing: "0.12em",
            paddingBottom: "2px",
            marginBottom: "5px",
          }}
          className="font-bold uppercase"
        >
          {label}
        </h2>
      );
    }

    // Standard
    return (
      <h2
        style={{
          fontSize: `${headingSize}px`,
          color: accent,
          borderBottom: `1px solid #D1D5DB`,
          letterSpacing: "0.12em",
          paddingBottom: "3px",
          marginBottom: "7px",
        }}
        className="font-bold uppercase"
      >
        {label}
      </h2>
    );
  };

  const renderSection = (id: SectionId): ReactNode => {
    switch (id) {
      case "summary": {
        if (!content.summary.trim()) return null;
        return (
          <section key="summary" style={{ marginTop: `${sectionGap}px` }}>
            {renderSectionTitle("Professional Summary")}
            <p
              style={{
                fontSize: `${bodySize}px`,
                lineHeight,
                color: "#1F2937",
              }}
            >
              {content.summary}
            </p>
          </section>
        );
      }

      case "experience": {
        const validExp = content.experience.filter(
          (e) =>
            e.company.trim() ||
            e.role.trim() ||
            e.bullets.some((b) => b.trim().length > 0)
        );
        if (validExp.length === 0) return null;

        return (
          <section key="experience" style={{ marginTop: `${sectionGap}px` }}>
            {renderSectionTitle("Work Experience")}
            <div style={{ display: "flex", flexDirection: "column", gap: `${itemGap}px` }}>
              {validExp.map((exp) => {
                const dateLabel = [
                  exp.startDate.trim(),
                  exp.current ? "Present" : exp.endDate.trim(),
                ]
                  .filter(Boolean)
                  .join(" – ");
                const nonEmptyBullets = exp.bullets.filter((b) => b.trim().length > 0);

                return (
                  <div
                    key={exp.id}
                    style={
                      isModern
                        ? {
                            borderLeft: "1.5px solid #E5E7EB",
                            paddingLeft: "10px",
                          }
                        : undefined
                    }
                  >
                    {isCompact ? (
                      <div className="flex items-baseline justify-between gap-3">
                        <p style={{ fontSize: `${bodySize + 0.4}px`, color: "#111827" }}>
                          <strong className="font-bold">
                            {exp.company || "Company"}
                          </strong>
                          {exp.role ? (
                            <>
                              {" · "}
                              <span className="font-semibold text-[#374151]">
                                {exp.role}
                              </span>
                            </>
                          ) : null}
                          {exp.location ? (
                            <span className="text-[#6B7280]"> ({exp.location})</span>
                          ) : null}
                        </p>
                        {dateLabel && (
                          <span
                            style={{ fontSize: `${bodySize - 0.8}px`, color: "#6B7280" }}
                            className="shrink-0 font-medium"
                          >
                            {dateLabel}
                          </span>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-baseline justify-between gap-3">
                          <p
                            style={{ fontSize: `${bodySize + 0.7}px`, color: "#111827" }}
                            className="font-bold"
                          >
                            {exp.role || "Role Title"}
                            {isModern && exp.company ? (
                              <span className="font-normal text-[#4B5563]">
                                {" "}
                                / {exp.company}
                              </span>
                            ) : null}
                          </p>
                          {dateLabel && (
                            <span
                              style={{ fontSize: `${bodySize - 0.6}px`, color: "#4B5563" }}
                              className="shrink-0"
                            >
                              {dateLabel}
                            </span>
                          )}
                        </div>
                        {(!isModern || exp.location) && (
                          <div className="flex items-baseline justify-between gap-3">
                            <p
                              style={{ fontSize: `${bodySize - 0.2}px`, color: "#374151" }}
                              className="font-medium"
                            >
                              {!isModern ? exp.company : ""}
                              {!isModern && exp.company && exp.location ? " — " : ""}
                              {exp.location}
                            </p>
                          </div>
                        )}
                      </>
                    )}

                    {nonEmptyBullets.length > 0 && (
                      <ul
                        style={{
                          marginTop: isCompact ? "3px" : "4px",
                          paddingLeft: isModern ? "0px" : "14px",
                          fontSize: `${bodySize}px`,
                          lineHeight,
                          color: "#1F2937",
                        }}
                        className={isModern ? "space-y-1" : "list-disc space-y-1"}
                      >
                        {nonEmptyBullets.map((bullet, idx) => (
                          <li key={`${exp.id}-b-${idx}`}>
                            {isModern ? "— " : ""}
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "education": {
        const validEdu = content.education.filter(
          (e) => e.institution.trim() || e.degree.trim() || e.field.trim()
        );
        if (validEdu.length === 0) return null;

        return (
          <section key="education" style={{ marginTop: `${sectionGap}px` }}>
            {renderSectionTitle("Education")}
            <div style={{ display: "flex", flexDirection: "column", gap: `${Math.max(5, itemGap - 2)}px` }}>
              {validEdu.map((edu) => {
                const dateLabel = [edu.startDate.trim(), edu.endDate.trim()]
                  .filter(Boolean)
                  .join(" – ");
                const degreeText = [edu.degree.trim(), edu.field.trim()]
                  .filter(Boolean)
                  .join(" in ");

                return (
                  <div key={edu.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <p
                        style={{ fontSize: `${bodySize + 0.4}px`, color: "#111827" }}
                        className="font-bold"
                      >
                        {edu.institution || "Institution"}
                        {isCompact && degreeText ? (
                          <span className="font-normal text-[#374151]">
                            {" · "}
                            {degreeText}
                          </span>
                        ) : null}
                      </p>
                      {dateLabel && (
                        <span
                          style={{ fontSize: `${bodySize - 0.6}px`, color: "#4B5563" }}
                          className="shrink-0"
                        >
                          {dateLabel}
                        </span>
                      )}
                    </div>
                    {(!isCompact || edu.gpa || edu.location) && (
                      <div
                        style={{ fontSize: `${bodySize - 0.2}px`, color: "#374151" }}
                        className="flex items-baseline justify-between gap-3"
                      >
                        <span>
                          {!isCompact ? degreeText : edu.location}
                          {edu.gpa ? `${!isCompact && degreeText ? " · " : ""}GPA ${edu.gpa}` : ""}
                        </span>
                        {!isCompact && edu.location && (
                          <span style={{ color: "#6B7280" }}>{edu.location}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case "skills": {
        const validGroups = content.skills.filter(
          (g) => g.category.trim() || g.items.some((i) => i.trim().length > 0)
        );
        if (validGroups.length === 0) return null;

        return (
          <section key="skills" style={{ marginTop: `${sectionGap}px` }}>
            {renderSectionTitle("Skills")}
            <div style={{ display: "flex", flexDirection: "column", gap: isCompact ? "3px" : "4px" }}>
              {validGroups.map((group) => {
                const cleanItems = group.items.filter((i) => i.trim().length > 0);
                if (cleanItems.length === 0 && !group.category.trim()) return null;
                return (
                  <p
                    key={group.id}
                    style={{
                      fontSize: `${bodySize}px`,
                      lineHeight,
                      color: "#1F2937",
                    }}
                  >
                    {group.category.trim() ? (
                      <strong className="font-semibold text-[#111827]">
                        {group.category.trim()}:{" "}
                      </strong>
                    ) : null}
                    {cleanItems.join(isModern ? " · " : ", ")}
                  </p>
                );
              })}
            </div>
          </section>
        );
      }

      case "projects": {
        const validProjects = content.projects.filter(
          (p) =>
            p.name.trim() ||
            p.bullets.some((b) => b.trim().length > 0) ||
            p.technologies.length > 0
        );
        if (validProjects.length === 0) return null;

        return (
          <section key="projects" style={{ marginTop: `${sectionGap}px` }}>
            {renderSectionTitle("Projects")}
            <div style={{ display: "flex", flexDirection: "column", gap: `${itemGap}px` }}>
              {validProjects.map((proj) => {
                const cleanTech = proj.technologies.filter((t) => t.trim().length > 0);
                const cleanBullets = proj.bullets.filter((b) => b.trim().length > 0);

                return (
                  <div key={proj.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <p style={{ fontSize: `${bodySize + 0.4}px`, color: "#111827" }}>
                        <strong className="font-bold">{proj.name || "Project"}</strong>
                        {proj.role ? (
                          <span className="text-[#4B5563]"> — {proj.role}</span>
                        ) : null}
                        {cleanTech.length > 0 ? (
                          <span
                            style={{ fontSize: `${bodySize - 0.6}px`, color: "#6B7280" }}
                          >
                            {" "}
                            ({cleanTech.join(", ")})
                          </span>
                        ) : null}
                      </p>
                      {proj.url.trim() && (
                        <span
                          style={{ fontSize: `${bodySize - 0.8}px`, color: "#4B5563" }}
                          className="shrink-0"
                        >
                          {proj.url}
                        </span>
                      )}
                    </div>
                    {cleanBullets.length > 0 && (
                      <ul
                        style={{
                          marginTop: "3px",
                          paddingLeft: isModern ? "0px" : "14px",
                          fontSize: `${bodySize}px`,
                          lineHeight,
                          color: "#1F2937",
                        }}
                        className={isModern ? "space-y-1" : "list-disc space-y-1"}
                      >
                        {cleanBullets.map((b, idx) => (
                          <li key={`${proj.id}-b-${idx}`}>
                            {isModern ? "— " : ""}
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }
    }
  };

  return (
    <div
      style={{
        width: `${page.widthPt}px`,
        minHeight: `${page.heightPt}px`,
        padding: `${marginPt}px`,
        fontFamily:
          'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
      }}
      className="relative bg-white text-[#111827] antialiased"
    >
      {/* CONTACT HEADER — Always pinned at top per plan.md Section 4.3 */}
      {isModern ? (
        <header
          style={{
            borderLeft: `3.5px solid ${accent}`,
            paddingLeft: "14px",
          }}
        >
          <h1
            style={{
              fontSize: `${nameSize}px`,
              color: accent,
              letterSpacing: "0.05em",
              lineHeight: 1.1,
            }}
            className="font-extrabold uppercase"
          >
            {content.contact.fullName || "YOUR FULL NAME"}
          </h1>
          {content.contact.jobTitle.trim() && (
            <p
              style={{
                fontSize: `${bodySize + 1.2}px`,
                color: "#111827",
                marginTop: "3px",
              }}
              className="font-semibold"
            >
              {content.contact.jobTitle}
            </p>
          )}
          {contactItems.length > 0 && (
            <p
              style={{
                fontSize: `${bodySize - 0.8}px`,
                color: "#4B5563",
                marginTop: "5px",
              }}
            >
              {contactItems.join("  •  ")}
            </p>
          )}
        </header>
      ) : isCompact ? (
        <header
          style={{
            borderBottom: `2px solid ${accent}`,
            paddingBottom: "8px",
          }}
          className="flex items-end justify-between gap-4"
        >
          <div>
            <h1
              style={{
                fontSize: `${nameSize}px`,
                color: accent,
                letterSpacing: "0.08em",
                lineHeight: 1.05,
              }}
              className="font-bold uppercase"
            >
              {content.contact.fullName || "YOUR FULL NAME"}
            </h1>
            {content.contact.jobTitle.trim() && (
              <p
                style={{
                  fontSize: `${bodySize + 0.6}px`,
                  color: "#374151",
                  marginTop: "2px",
                }}
                className="font-semibold"
              >
                {content.contact.jobTitle}
              </p>
            )}
          </div>
          {contactItems.length > 0 && (
            <div
              style={{
                fontSize: `${bodySize - 1}px`,
                color: "#4B5563",
                lineHeight: 1.4,
              }}
              className="text-right"
            >
              <p>{contactItems.slice(0, 2).join("  ·  ")}</p>
              {contactItems.length > 2 && (
                <p>{contactItems.slice(2).join("  ·  ")}</p>
              )}
            </div>
          )}
        </header>
      ) : (
        <header
          style={{
            borderBottom: `1.5px solid ${accent}`,
            paddingBottom: "10px",
          }}
          className="text-center"
        >
          <h1
            style={{
              fontSize: `${nameSize}px`,
              color: accent,
              letterSpacing: "0.14em",
              lineHeight: 1.1,
            }}
            className="font-bold uppercase"
          >
            {content.contact.fullName || "YOUR FULL NAME"}
          </h1>
          {content.contact.jobTitle.trim() && (
            <p
              style={{
                fontSize: `${bodySize + 0.8}px`,
                color: "#374151",
                marginTop: "3px",
              }}
              className="font-medium"
            >
              {content.contact.jobTitle}
            </p>
          )}
          {contactItems.length > 0 && (
            <p
              style={{
                fontSize: `${bodySize - 0.7}px`,
                color: "#4B5563",
                marginTop: "5px",
              }}
            >
              {contactItems.join("  ·  ")}
            </p>
          )}
        </header>
      )}

      {/* ORDERED VISIBLE CORE SECTIONS */}
      <div>
        {sectionConfig
          .filter((s) => s.visible)
          .map((section) => renderSection(section.id))}
      </div>

      {/* Subtle Page 1 Boundary Indicator (only inside interactive editor preview, hidden on print) */}
      {showPageBoundary && (
        <div
          style={{ top: `${page.heightPt}px` }}
          className="no-print pointer-events-none absolute inset-x-0 flex items-center justify-end border-t border-dashed border-[#0E0E0E]/35"
        >
          <span className="-translate-y-1/2 bg-[#EAEAE6] px-2 py-0.5 font-mono text-[8.5px] tracking-[0.12em] text-[#52524E] uppercase">
            PAGE 1 BOUNDARY ({page.label.toUpperCase()})
          </span>
        </div>
      )}
    </div>
  );
}
