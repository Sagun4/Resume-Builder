import "server-only";
import type { SealedLiveQuery } from "@neon/realtime/server";
import { and, desc, eq, getTableColumns } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  resumes,
  usageEvents,
  userProfiles,
  type ResumeRow,
  type UsageEventRow,
  type UserProfileRow,
} from "@/lib/db/schema";
import { realtime } from "./server";

export function userProfileQuery(userId: string) {
  return db
    .select(getTableColumns(userProfiles))
    .from(userProfiles)
    .where(eq(userProfiles.user_id, userId));
}

export function userResumesQuery(userId: string) {
  return db
    .select(getTableColumns(resumes))
    .from(resumes)
    .where(eq(resumes.user_id, userId))
    .orderBy(desc(resumes.updated_at));
}

export function userMonthlyUsageQuery(userId: string, monthUtc: string) {
  return db
    .select(getTableColumns(usageEvents))
    .from(usageEvents)
    .where(
      and(
        eq(usageEvents.user_id, userId),
        eq(usageEvents.month_utc, monthUtc)
      )
    );
}

export interface WorkspaceRealtimeBootstrap {
  monthUtc: string;
  initialProfiles: UserProfileRow[];
  sealedProfile: SealedLiveQuery<UserProfileRow>;
  initialResumes: ResumeRow[];
  sealedResumes: SealedLiveQuery<ResumeRow>;
  initialUsageEvents: UsageEventRow[];
  sealedUsageEvents: SealedLiveQuery<UsageEventRow>;
}

export async function loadWorkspaceBootstrap(
  userId: string,
  monthUtc: string
): Promise<WorkspaceRealtimeBootstrap> {
  const profileQ = userProfileQuery(userId);
  const resumesQ = userResumesQuery(userId);
  const usageQ = userMonthlyUsageQuery(userId, monthUtc);

  const [
    initialProfiles,
    sealedProfile,
    initialResumes,
    sealedResumes,
    initialUsageEvents,
    sealedUsageEvents,
  ] = await Promise.all([
    profileQ,
    realtime.seal({ query: profileQ }),
    resumesQ,
    realtime.seal({ query: resumesQ }),
    usageQ,
    realtime.seal({ query: usageQ }),
  ]);

  return {
    monthUtc,
    initialProfiles,
    sealedProfile,
    initialResumes,
    sealedResumes,
    initialUsageEvents,
    sealedUsageEvents,
  };
}
