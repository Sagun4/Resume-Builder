import { stripMarkdownLinks } from "@/lib/templates/links";
import { FONT_SIZE_PT, MARGIN_PT, type ThemeConfig } from "@/lib/templates/tokens";
import type {
  AtsChecklistItem,
  AtsResult,
  ResumeContent,
  SectionConfigItem,
  TargetJob,
} from "@/lib/types/resume";
import { STRONG_ACTION_VERBS, WEAK_OPENER_PATTERNS } from "./action-verbs";

const METRIC_REGEX = /\b\d+([.,]\d+)?(%|\+|x|k|m|b|ms|s|hrs?|hours?|days?|weeks?|months?|years?)?\b|\$\d+|\[\s*x%?\s*\]/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+#./\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function collectVisibleResumeText(
  content: ResumeContent,
  sectionConfig: SectionConfigItem[]
): string {
  const visibleIds = new Set(sectionConfig.filter((s) => s.visible).map((s) => s.id));
  const parts: string[] = [
    content.contact.fullName,
    content.contact.jobTitle,
    content.contact.location,
  ];

  if (visibleIds.has("summary")) {
    parts.push(content.summary);
  }

  if (visibleIds.has("experience")) {
    for (const exp of content.experience) {
      parts.push(exp.company, exp.role, exp.location, ...exp.bullets);
    }
  }

  if (visibleIds.has("education")) {
    for (const edu of content.education) {
      parts.push(edu.institution, edu.degree, edu.field, edu.location);
    }
  }

  if (visibleIds.has("skills")) {
    for (const group of content.skills) {
      parts.push(group.category, ...group.items);
    }
  }

  if (visibleIds.has("projects")) {
    for (const proj of content.projects) {
      parts.push(proj.name, proj.role, ...proj.technologies, ...proj.bullets);
    }
  }

  return stripMarkdownLinks(parts.filter(Boolean).join(" "));
}

export function calculateAtsScore(
  content: ResumeContent,
  sectionConfig: SectionConfigItem[],
  themeConfig: ThemeConfig,
  targetJob: TargetJob
): AtsResult {
  const visibleIds = new Set(sectionConfig.filter((s) => s.visible).map((s) => s.id));
  const hasTargetJob = targetJob.extractedKeywords.length > 0;

  // Plan.md Section 5.1 point allocations (with No-JD proportional fallback)
  const contactMax = hasTargetJob ? 20 : 25;
  const bulletsMax = hasTargetJob ? 30 : 45;
  const keywordsMax = hasTargetJob ? 30 : 0;
  const lengthMax = hasTargetJob ? 20 : 30;

  // 1. Contact Completeness (5 equal fields)
  const hasName = content.contact.fullName.trim().length >= 2;
  const hasEmail = EMAIL_REGEX.test(content.contact.email.trim());
  const hasPhone = content.contact.phone.trim().length >= 7;
  const hasLocation = content.contact.location.trim().length >= 2;
  const hasProfileLink =
    content.contact.linkedin.trim().length >= 4 ||
    content.contact.website.trim().length >= 4;

  const contactChecks = [hasName, hasEmail, hasPhone, hasLocation, hasProfileLink];
  const contactRatio = contactChecks.filter(Boolean).length / contactChecks.length;
  const contactEarned = Math.round(contactRatio * contactMax);

  // 2. Bullet Quality — Action Verbs + Quantification
  const bullets: string[] = [];
  if (visibleIds.has("experience")) {
    for (const exp of content.experience) {
      for (const b of exp.bullets) {
        const clean = stripMarkdownLinks(b.trim());
        if (clean.length > 0) bullets.push(clean);
      }
    }
  }
  if (visibleIds.has("projects")) {
    for (const proj of content.projects) {
      for (const b of proj.bullets) {
        const clean = stripMarkdownLinks(b.trim());
        if (clean.length > 0) bullets.push(clean);
      }
    }
  }

  let strongVerbCount = 0;
  let weakOpenerCount = 0;
  let quantifiedCount = 0;

  for (const bullet of bullets) {
    const firstWord = bullet
      .replace(/^[^a-zA-Z]+/, "")
      .split(/\s+/)[0]
      ?.toLowerCase();
    const isWeak = WEAK_OPENER_PATTERNS.some((rx) => rx.test(bullet));
    if (isWeak) {
      weakOpenerCount += 1;
    } else if (firstWord && STRONG_ACTION_VERBS.has(firstWord)) {
      strongVerbCount += 1;
    }
    if (METRIC_REGEX.test(bullet)) {
      quantifiedCount += 1;
    }
  }

  const verbMax = Math.floor(bulletsMax / 2);
  const metricMax = bulletsMax - verbMax;

  const verbRatio =
    bullets.length > 0
      ? Math.max(0, (strongVerbCount - weakOpenerCount * 0.5) / bullets.length)
      : 0;
  // Full metric credit at >= 50% quantified bullets (plan.md Section 5.1)
  const metricRatio =
    bullets.length > 0 ? Math.min(1, quantifiedCount / (bullets.length * 0.5)) : 0;

  const bulletsEarned = Math.round(
    Math.min(1, verbRatio) * verbMax + Math.min(1, metricRatio) * metricMax
  );

  // 3. JD Keyword Match
  const fullVisibleText = collectVisibleResumeText(content, sectionConfig);
  const normalizedResume = ` ${normalizeText(fullVisibleText)} `;
  const matched: string[] = [];
  const missing: string[] = [];

  for (const rawKeyword of targetJob.extractedKeywords) {
    const clean = normalizeText(rawKeyword);
    if (!clean) continue;
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const phraseRx = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
    if (phraseRx.test(normalizedResume)) {
      matched.push(rawKeyword);
    } else {
      missing.push(rawKeyword);
    }
  }

  const totalExtracted = matched.length + missing.length;
  const matchPercent =
    totalExtracted > 0 ? Math.round((matched.length / totalExtracted) * 100) : 0;
  const keywordsEarned =
    hasTargetJob && totalExtracted > 0
      ? Math.round((matched.length / totalExtracted) * keywordsMax)
      : 0;

  // 4. Clean 1-Page Length & Structure Check
  const words = fullVisibleText.trim() ? fullVisibleText.trim().split(/\s+/) : [];
  const wordCount = words.length;

  const fontScale = FONT_SIZE_PT[themeConfig.fontSize] / 10.5;
  const marginPenalty = MARGIN_PT[themeConfig.margins] / 36;
  const pageCapacityFactor = themeConfig.pageSize === "A4" ? 1.05 : 1.0;
  const sectionCount = visibleIds.size;
  const entryOverhead =
    (visibleIds.has("experience") ? content.experience.length * 24 : 0) +
    (visibleIds.has("education") ? content.education.length * 16 : 0) +
    (visibleIds.has("projects") ? content.projects.length * 18 : 0) +
    sectionCount * 16;

  const effectiveUnits = ((wordCount + entryOverhead) * fontScale * marginPenalty) / pageCapacityFactor;
  const estimatedPages = Number((effectiveUnits / 580).toFixed(2));

  let lengthScoreRatio = 1;
  if (wordCount < 160) {
    lengthScoreRatio = 0.4;
  } else if (wordCount < 250 || estimatedPages < 0.58) {
    lengthScoreRatio = 0.72;
  } else if (estimatedPages > 1.12) {
    lengthScoreRatio = 0.55;
  } else if (estimatedPages > 1.02) {
    lengthScoreRatio = 0.78;
  }

  const lengthEarned = Math.round(lengthScoreRatio * lengthMax);

  const totalScore = Math.min(
    100,
    Math.max(0, contactEarned + bulletsEarned + keywordsEarned + lengthEarned)
  );

  // Build actionable Fix Checklist
  const checklist: AtsChecklistItem[] = [];

  if (contactRatio === 1) {
    checklist.push({
      id: "contact-ok",
      label: "Contact header complete",
      status: "pass",
      detail: "Name, email, phone, location, and profile URL are all present.",
      targetSection: "contact",
    });
  } else {
    const missingFields = [
      !hasName && "full name",
      !hasEmail && "valid email",
      !hasPhone && "phone",
      !hasLocation && "location",
      !hasProfileLink && "LinkedIn or website",
    ].filter(Boolean);
    checklist.push({
      id: "contact-missing",
      label: "Complete contact details",
      status: missingFields.length >= 2 ? "fail" : "warn",
      detail: `Add ${missingFields.join(", ")} for full ATS recruiter parsing.`,
      targetSection: "contact",
    });
  }

  if (bullets.length === 0) {
    checklist.push({
      id: "bullets-none",
      label: "Add achievement bullets",
      status: "fail",
      detail: "Add 2–4 concise bullets per role starting with strong action verbs.",
      targetSection: "experience",
    });
  } else {
    if (weakOpenerCount > 0) {
      checklist.push({
        id: "bullets-weak",
        label: `Replace ${weakOpenerCount} weak bullet opener${weakOpenerCount > 1 ? "s" : ""}`,
        status: "warn",
        detail: 'Swap passive phrases ("Worked on", "Responsible for") with strong action verbs.',
        targetSection: "experience",
      });
    } else if (strongVerbCount / bullets.length >= 0.75) {
      checklist.push({
        id: "bullets-verbs",
        label: "Strong action verbs",
        status: "pass",
        detail: `${strongVerbCount}/${bullets.length} bullets open with recruiter-recognized action verbs.`,
        targetSection: "experience",
      });
    } else {
      checklist.push({
        id: "bullets-verbs-warn",
        label: "Lead with stronger action verbs",
        status: "warn",
        detail: `Only ${strongVerbCount}/${bullets.length} bullets start with strong verbs (e.g., Architected, Led, Reduced).`,
        targetSection: "experience",
      });
    }

    const pctQuant = Math.round((quantifiedCount / bullets.length) * 100);
    if (pctQuant >= 50) {
      checklist.push({
        id: "bullets-metrics",
        label: "Quantified impact detected",
        status: "pass",
        detail: `${quantifiedCount}/${bullets.length} bullets (${pctQuant}%) include measurable results.`,
        targetSection: "experience",
      });
    } else {
      checklist.push({
        id: "bullets-metrics-warn",
        label: "Quantify more achievements",
        status: "warn",
        detail: `${pctQuant}% of bullets contain numbers. Aim for 50%+ using %, $, latency, or scale.`,
        targetSection: "experience",
      });
    }
  }

  if (!hasTargetJob) {
    checklist.push({
      id: "jd-missing",
      label: "Add a target job description",
      status: "warn",
      detail: "Paste a job posting in JD Matcher to unlock keyword match scoring.",
      targetSection: "jd",
    });
  } else if (matchPercent >= 80) {
    checklist.push({
      id: "jd-strong",
      label: `Strong JD alignment (${matchPercent}%)`,
      status: "pass",
      detail: `Matched ${matched.length}/${totalExtracted} extracted keywords from ${targetJob.jobTitle || "target job"}.`,
      targetSection: "jd",
    });
  } else {
    checklist.push({
      id: "jd-gaps",
      label: `Cover ${missing.length} missing JD keywords`,
      status: matchPercent >= 55 ? "warn" : "fail",
      detail: `Currently matching ${matchPercent}%. Weave missing skills naturally into Experience or Skills.`,
      targetSection: "jd",
    });
  }

  if (wordCount < 250) {
    checklist.push({
      id: "length-sparse",
      label: "Resume looks too sparse",
      status: "warn",
      detail: `${wordCount} words (~${estimatedPages} pages). Ideal single-page target is 300–650 words.`,
      targetSection: "summary",
    });
  } else if (estimatedPages > 1.02) {
    checklist.push({
      id: "length-overflow",
      label: "Likely exceeds 1 page",
      status: "warn",
      detail: `Estimated ${estimatedPages} pages (${wordCount} words). Tighten margins or switch to Compact.`,
      targetSection: "experience",
    });
  } else {
    checklist.push({
      id: "length-ideal",
      label: "Clean 1-page length",
      status: "pass",
      detail: `${wordCount} words (~${Math.min(1, estimatedPages)} page fill) fits comfortably on one page.`,
      targetSection: "summary",
    });
  }

  return {
    totalScore,
    breakdown: {
      contact: { earned: contactEarned, max: contactMax },
      bullets: { earned: bulletsEarned, max: bulletsMax },
      keywords: { earned: keywordsEarned, max: keywordsMax, active: hasTargetJob },
      length: { earned: lengthEarned, max: lengthMax },
    },
    keywordMatch: {
      matched,
      missing,
      matchPercent,
      hasTargetJob,
    },
    wordCount,
    estimatedPages,
    checklist,
  };
}
