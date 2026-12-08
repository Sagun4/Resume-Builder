import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { TemplateId, ThemeConfig } from "../templates/tokens";
import type {
  PlanTier,
  ProRequestStatus,
  ResumeContent,
  SectionConfigItem,
  TargetJob,
  UserRole,
} from "../types/resume";

export const userProfiles = pgTable(
  "user_profiles",
  {
    user_id: text("user_id").primaryKey(),
    email: text("email").notNull(),
    full_name: text("full_name").notNull(),
    plan: text("plan").$type<PlanTier>().notNull().default("free"),
    role: text("role").$type<UserRole>().notNull().default("user"),
    subscription_status: text("subscription_status")
      .$type<"inactive" | "active" | "canceled">()
      .notNull()
      .default("inactive"),
    current_period_end: timestamp("current_period_end", { withTimezone: true }),
    pro_request_status: text("pro_request_status")
      .$type<ProRequestStatus>()
      .notNull()
      .default("none"),
    pro_request_note: text("pro_request_note"),
    pro_requested_at: timestamp("pro_requested_at", { withTimezone: true }),
    pro_reviewed_at: timestamp("pro_reviewed_at", { withTimezone: true }),
    pro_reviewed_by: text("pro_reviewed_by"),
    pro_review_note: text("pro_review_note"),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("user_profiles_pro_request_idx").on(
      table.pro_request_status,
      table.pro_requested_at
    ),
  ]
);

export const resumes = pgTable(
  "resumes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: text("user_id")
      .notNull()
      .references(() => userProfiles.user_id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    template_id: text("template_id")
      .$type<TemplateId>()
      .notNull()
      .default("standard"),
    theme_config: jsonb("theme_config").$type<ThemeConfig>().notNull(),
    section_config: jsonb("section_config")
      .$type<SectionConfigItem[]>()
      .notNull(),
    content: jsonb("content").$type<ResumeContent>().notNull(),
    target_job: jsonb("target_job").$type<TargetJob>().notNull(),
    ats_score: integer("ats_score").notNull().default(0),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updated_at: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("resumes_user_updated_idx").on(table.user_id, table.updated_at),
  ]
);

export const usageEvents = pgTable(
  "usage_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    user_id: text("user_id")
      .notNull()
      .references(() => userProfiles.user_id, { onDelete: "cascade" }),
    event_type: text("event_type")
      .$type<"ai_generate" | "pdf_print">()
      .notNull(),
    month_utc: text("month_utc").notNull(),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    created_at: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("usage_events_user_month_idx").on(
      table.user_id,
      table.month_utc,
      table.event_type
    ),
  ]
);

export type UserProfileRow = typeof userProfiles.$inferSelect;
export type ResumeRow = typeof resumes.$inferSelect;
export type UsageEventRow = typeof usageEvents.$inferSelect;
