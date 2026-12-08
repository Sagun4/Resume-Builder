import { Fragment, type ReactNode } from "react";
import { parseInlineLinks, parseSingleFieldLink } from "@/lib/templates/links";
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
  unit?: "px" | "pt";
  interactiveLinks?: boolean;
}

export function ResumePreviewSheet({
  templateId,
  themeConfig,
  sectionConfig,
  content,
  showPageBoundary = false,
  unit = "px",
  interactiveLinks = true,
}: ResumePreviewSheetProps) {
  const page = PAGE_DIMENSIONS[themeConfig.pageSize];
  const baseFontPt = FONT_SIZE_PT[themeConfig.fontSize];
  const marginPt = MARGIN_PT[themeConfig.margins];
  const accent = themeConfig.accentColor;

  const isCompact = templateId === "compact";
  const isModern = templateId === "modern";
  const isPrintUnits = unit === "pt";
  const u = (value: number) => `${value}${unit}`;

  // Screen preview uses 1pt = 1px inside the scaled 612x792 / 595x842 viewport;
  // print-only sheet uses physical CSS units (in/mm/pt) to fill Letter or A4 cleanly.
  const pageWidth = isPrintUnits
    ? themeConfig.pageSize === "A4"
      ? "210mm"
      : "8.5in"
    : u(page.widthPt);
  const pageMinHeight = isPrintUnits
    ? themeConfig.pageSize === "A4"
      ? "297mm"
      : "11in"
    : u(page.heightPt);

  const bodySize = isCompact ? baseFontPt - 0.6 : baseFontPt;
  const headingSize = isCompact ? bodySize + 0.5 : bodySize + 1;
  const nameSize = isCompact ? bodySize + 8 : isModern ? bodySize + 10 : bodySize + 9;
  const sectionGap = isCompact ? 11 : 16;
  const itemGap = isCompact ? 7 : 11;
  const lineHeight = isCompact ? 1.35 : 1.46;

  type ContactItemSpec = {
    key: string;
    label: string;
    href: string | null;
  };

  const contactItems: ContactItemSpec[] = [];
  if (content.contact.email.trim()) {
    const parsed = parseSingleFieldLink(content.contact.email, "email");
    contactItems.push({ key: "email", label: parsed.label, href: parsed.href });
  }
  if (content.contact.phone.trim()) {
    contactItems.push({
      key: "phone",
      label: content.contact.phone.trim(),
      href: null,
    });
  }
  if (content.contact.location.trim()) {
    contactItems.push({
      key: "location",
      label: content.contact.location.trim(),
      href: null,
    });
  }
  if (content.contact.linkedin.trim()) {
    const parsed = parseSingleFieldLink(content.contact.linkedin, "url");
    contactItems.push({
      key: "linkedin",
      label: parsed.label,
      href: parsed.href,
    });
  }
  if (content.contact.website.trim()) {
    const parsed = parseSingleFieldLink(content.contact.website, "url");
    contactItems.push({
      key: "website",
      label: parsed.label,
      href: parsed.href,
    });
  }

  const renderSafeLink = (
    label: string,
    href: string | null,
    key: string
  ): ReactNode => {
    if (!interactiveLinks || !href) {
      return <span key={key}>{label}</span>;
    }
    const isMailto = href.startsWith("mailto:");
    return (
      <a
        key={key}
        href={href}
        target={isMailto ? undefined : "_blank"}
        rel={isMailto ? undefined : "noopener noreferrer"}
        className="underline decoration-[#9CA3AF] underline-offset-[2px] transition-colors hover:text-[#0E0E0E] hover:decoration-[#0E0E0E]"
      >
        {label}
      </a>
    );
  };

  const renderContactLine = (
    items: ContactItemSpec[],
    separator: string
  ): ReactNode =>
    items.map((item, idx) => (
      <Fragment key={item.key}>
        {idx > 0 ? separator : null}
        {renderSafeLink(item.label, item.href, `link-${item.key}`)}
      </Fragment>
    ));

  const renderInlineText = (text: string): ReactNode => {
    const segments = parseInlineLinks(text);
    if (segments.length === 0) return text;
    return segments.map((seg, idx) =>
      seg.type === "link" ? (
        renderSafeLink(seg.label, seg.href, `inl-${idx}`)
      ) : (
        <Fragment key={`txt-${idx}`}>{seg.text}</Fragment>
      )
    );
  };

  const renderSectionTitle = (label: string) => {
    if (isModern) {
      return (
        <h2
          style={{
            fontSize: u(headingSize),
            color: accent,
            letterSpacing: "0.14em",
            marginBottom: u(isCompact ? 4 : 6),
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
            fontSize: u(headingSize),
            color: accent,
            borderBottom: `${u(1)} solid ${accent}33`,
            letterSpacing: "0.12em",
            paddingBottom: u(2),
            marginBottom: u(5),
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
          fontSize: u(headingSize),
          color: accent,
          borderBottom: `${u(1)} solid #D1D5DB`,
          letterSpacing: "0.12em",
          paddingBottom: u(3),
          marginBottom: u(7),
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
          <section key="summary" style={{ marginTop: u(sectionGap) }}>
            {renderSectionTitle("Professional Summary")}
            <p
              style={{
                fontSize: u(bodySize),
                lineHeight,
                color: "#1F2937",
              }}
            >
              {renderInlineText(content.summary)}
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
          <section key="experience" style={{ marginTop: u(sectionGap) }}>
            {renderSectionTitle("Work Experience")}
            <div style={{ display: "flex", flexDirection: "column", gap: u(itemGap) }}>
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
                            borderLeft: `${u(1.5)} solid #E5E7EB`,
                            paddingLeft: u(10),
                          }
                        : undefined
                    }
                  >
                    {isCompact ? (
                      <div
                        className="flex items-baseline justify-between"
                        style={{ gap: u(12) }}
                      >
                        <p style={{ fontSize: u(bodySize + 0.4), color: "#111827" }}>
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
                            style={{ fontSize: u(bodySize - 0.8), color: "#6B7280" }}
                            className="shrink-0 font-medium"
                          >
                            {dateLabel}
                          </span>
                        )}
                      </div>
                    ) : (
                      <>
                        <div
                          className="flex items-baseline justify-between"
                          style={{ gap: u(12) }}
                        >
                          <p
                            style={{ fontSize: u(bodySize + 0.7), color: "#111827" }}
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
                              style={{ fontSize: u(bodySize - 0.6), color: "#4B5563" }}
                              className="shrink-0"
                            >
                              {dateLabel}
                            </span>
                          )}
                        </div>
                        {(!isModern || exp.location) && (
                          <div
                            className="flex items-baseline justify-between"
                            style={{ gap: u(12) }}
                          >
                            <p
                              style={{ fontSize: u(bodySize - 0.2), color: "#374151" }}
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
                          marginTop: u(isCompact ? 3 : 4),
                          paddingLeft: u(isModern ? 0 : 14),
                          fontSize: u(bodySize),
                          lineHeight,
                          color: "#1F2937",
                        }}
                        className={isModern ? undefined : "list-disc"}
                      >
                        {nonEmptyBullets.map((bullet, idx) => (
                          <li
                            key={`${exp.id}-b-${idx}`}
                            style={{ marginTop: idx > 0 ? u(4) : undefined }}
                          >
                            {isModern ? "— " : ""}
                            {renderInlineText(bullet)}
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
          <section key="education" style={{ marginTop: u(sectionGap) }}>
            {renderSectionTitle("Education")}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: u(Math.max(5, itemGap - 2)),
              }}
            >
              {validEdu.map((edu) => {
                const dateLabel = [edu.startDate.trim(), edu.endDate.trim()]
                  .filter(Boolean)
                  .join(" – ");
                const degreeText = [edu.degree.trim(), edu.field.trim()]
                  .filter(Boolean)
                  .join(" in ");

                return (
                  <div key={edu.id}>
                    <div
                      className="flex items-baseline justify-between"
                      style={{ gap: u(12) }}
                    >
                      <p
                        style={{ fontSize: u(bodySize + 0.4), color: "#111827" }}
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
                          style={{ fontSize: u(bodySize - 0.6), color: "#4B5563" }}
                          className="shrink-0"
                        >
                          {dateLabel}
                        </span>
                      )}
                    </div>
                    {(!isCompact || edu.gpa.trim() || edu.location.trim()) && (() => {
                      const leftEduDetail = !isCompact
                        ? degreeText
                        : edu.location.trim();
                      const gpaText = edu.gpa.trim()
                        ? `${leftEduDetail ? " · " : ""}GPA ${edu.gpa.trim()}`
                        : "";
                      return (
                        <div
                          style={{
                            fontSize: u(bodySize - 0.2),
                            color: "#374151",
                            gap: u(12),
                          }}
                          className="flex items-baseline justify-between"
                        >
                          <span>
                            {leftEduDetail}
                            {gpaText}
                          </span>
                          {!isCompact && edu.location.trim() && (
                            <span style={{ color: "#6B7280" }}>
                              {edu.location}
                            </span>
                          )}
                        </div>
                      );
                    })()}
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
          <section key="skills" style={{ marginTop: u(sectionGap) }}>
            {renderSectionTitle("Skills")}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: u(isCompact ? 3 : 4),
              }}
            >
              {validGroups.map((group) => {
                const cleanItems = group.items.filter((i) => i.trim().length > 0);
                if (cleanItems.length === 0 && !group.category.trim()) return null;
                return (
                  <p
                    key={group.id}
                    style={{
                      fontSize: u(bodySize),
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
          <section key="projects" style={{ marginTop: u(sectionGap) }}>
            {renderSectionTitle("Projects")}
            <div style={{ display: "flex", flexDirection: "column", gap: u(itemGap) }}>
              {validProjects.map((proj) => {
                const cleanTech = proj.technologies.filter((t) => t.trim().length > 0);
                const cleanBullets = proj.bullets.filter((b) => b.trim().length > 0);

                return (
                  <div key={proj.id}>
                    <div
                      className="flex items-baseline justify-between"
                      style={{ gap: u(12) }}
                    >
                      <p style={{ fontSize: u(bodySize + 0.4), color: "#111827" }}>
                        <strong className="font-bold">{proj.name || "Project"}</strong>
                        {proj.role ? (
                          <span className="text-[#4B5563]"> — {proj.role}</span>
                        ) : null}
                        {cleanTech.length > 0 ? (
                          <span
                            style={{ fontSize: u(bodySize - 0.6), color: "#6B7280" }}
                          >
                            {" "}
                            ({cleanTech.join(", ")})
                          </span>
                        ) : null}
                      </p>
                      {proj.url.trim() && (() => {
                        const parsedProjLink = parseSingleFieldLink(
                          proj.url,
                          "url"
                        );
                        return (
                          <span
                            style={{ fontSize: u(bodySize - 0.8), color: "#4B5563" }}
                            className="shrink-0"
                          >
                            {renderSafeLink(
                              parsedProjLink.label,
                              parsedProjLink.href,
                              `proj-url-${proj.id}`
                            )}
                          </span>
                        );
                      })()}
                    </div>
                    {cleanBullets.length > 0 && (
                      <ul
                        style={{
                          marginTop: u(3),
                          paddingLeft: u(isModern ? 0 : 14),
                          fontSize: u(bodySize),
                          lineHeight,
                          color: "#1F2937",
                        }}
                        className={isModern ? undefined : "list-disc"}
                      >
                        {cleanBullets.map((b, idx) => (
                          <li
                            key={`${proj.id}-b-${idx}`}
                            style={{ marginTop: idx > 0 ? u(4) : undefined }}
                          >
                            {isModern ? "— " : ""}
                            {renderInlineText(b)}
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
        width: pageWidth,
        minHeight: pageMinHeight,
        padding: u(marginPt),
        fontFamily:
          'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
      }}
      className="relative bg-white text-[#111827] antialiased"
    >
      {/* CONTACT HEADER — Always pinned at top per plan.md Section 4.3 */}
      {isModern ? (
        <header
          style={{
            borderLeft: `${u(3.5)} solid ${accent}`,
            paddingLeft: u(14),
          }}
        >
          <h1
            style={{
              fontSize: u(nameSize),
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
                fontSize: u(bodySize + 1.2),
                color: "#111827",
                marginTop: u(3),
              }}
              className="font-semibold"
            >
              {content.contact.jobTitle}
            </p>
          )}
          {contactItems.length > 0 && (
            <p
              style={{
                fontSize: u(bodySize - 0.8),
                color: "#4B5563",
                marginTop: u(5),
              }}
            >
              {renderContactLine(contactItems, "  •  ")}
            </p>
          )}
        </header>
      ) : isCompact ? (
        <header
          style={{
            borderBottom: `${u(2)} solid ${accent}`,
            paddingBottom: u(8),
            gap: u(16),
          }}
          className="flex items-end justify-between"
        >
          <div>
            <h1
              style={{
                fontSize: u(nameSize),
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
                  fontSize: u(bodySize + 0.6),
                  color: "#374151",
                  marginTop: u(2),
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
                fontSize: u(bodySize - 1),
                color: "#4B5563",
                lineHeight: 1.4,
              }}
              className="text-right"
            >
              <p>{renderContactLine(contactItems.slice(0, 2), "  ·  ")}</p>
              {contactItems.length > 2 && (
                <p>{renderContactLine(contactItems.slice(2), "  ·  ")}</p>
              )}
            </div>
          )}
        </header>
      ) : (
        <header
          style={{
            borderBottom: `${u(1.5)} solid ${accent}`,
            paddingBottom: u(10),
          }}
          className="text-center"
        >
          <h1
            style={{
              fontSize: u(nameSize),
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
                fontSize: u(bodySize + 0.8),
                color: "#374151",
                marginTop: u(3),
              }}
              className="font-medium"
            >
              {content.contact.jobTitle}
            </p>
          )}
          {contactItems.length > 0 && (
            <p
              style={{
                fontSize: u(bodySize - 0.7),
                color: "#4B5563",
                marginTop: u(5),
              }}
            >
              {renderContactLine(contactItems, "  ·  ")}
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
          style={{ top: u(page.heightPt) }}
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
