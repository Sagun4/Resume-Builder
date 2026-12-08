import type { ResumeRow, UsageEventRow, UserProfileRow } from "./schema";
import type {
  ResumeRecord,
  UsageCounters,
  UserProfileMock,
} from "../types/resume";

export function getCurrentUtcMonth(now = new Date()): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function toIsoString(value: Date | string | null | undefined): string {
  if (!value) return new Date().toISOString();
  if (value instanceof Date) return value.toISOString();
  return value;
}

export function mapResumeRowToRecord(row: ResumeRow): ResumeRecord {
  return {
    id: row.id,
    title: row.title,
    templateId: row.template_id,
    themeConfig: row.theme_config,
    sectionConfig: row.section_config,
    content: row.content,
    targetJob: row.target_job,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

export function mapUserProfileRow(
  row: UserProfileRow | undefined,
  fallback: { fullName: string; email: string }
): UserProfileMock {
  if (!row) {
    return {
      fullName: fallback.fullName,
      email: fallback.email,
      plan: "free",
      role: "user",
      subscriptionStatus: "inactive",
      currentPeriodEnd: null,
      proRequestStatus: "none",
      proRequestNote: null,
      proRequestedAt: null,
      proReviewedAt: null,
      proReviewNote: null,
    };
  }
  return {
    fullName: row.full_name,
    email: row.email,
    plan: row.plan,
    role: row.role ?? "user",
    subscriptionStatus: row.subscription_status,
    currentPeriodEnd: row.current_period_end
      ? toIsoString(row.current_period_end)
      : null,
    proRequestStatus: row.pro_request_status ?? "none",
    proRequestNote: row.pro_request_note ?? null,
    proRequestedAt: row.pro_requested_at
      ? toIsoString(row.pro_requested_at)
      : null,
    proReviewedAt: row.pro_reviewed_at
      ? toIsoString(row.pro_reviewed_at)
      : null,
    proReviewNote: row.pro_review_note ?? null,
  };
}

export function computeUsageCounters(
  events: readonly UsageEventRow[],
  monthUtc: string
): UsageCounters {
  let aiUsesThisMonth = 0;
  let printDialogOpensThisMonth = 0;
  for (const ev of events) {
    if (ev.month_utc !== monthUtc) continue;
    if (ev.event_type === "ai_generate") aiUsesThisMonth += 1;
    else if (ev.event_type === "pdf_print") printDialogOpensThisMonth += 1;
  }
  return {
    monthUtc,
    aiUsesThisMonth,
    printDialogOpensThisMonth,
  };
}
