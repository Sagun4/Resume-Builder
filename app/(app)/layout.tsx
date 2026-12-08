import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { functionBaseUrl } from "@neon/env";
import { resolveIsAdmin } from "@/lib/auth/admin";
import { auth } from "@/lib/auth/server";
import { ROUTES } from "@/lib/config/app";
import { ensureUserProfile } from "@/lib/db";
import { loadAdminUsers } from "@/lib/db/admin-queries";
import { getCurrentUtcMonth } from "@/lib/db/mappers";
import { loadWorkspaceBootstrap } from "@/lib/realtime/queries";
import { WorkspaceProvider } from "@/lib/store/workspace";
import { AppNavbar } from "@/components/app/AppNavbar";
import { RealtimeRoot } from "@/components/providers/RealtimeRoot";

async function AuthenticatedWorkspace({ children }: { children: ReactNode }) {
  await connection();

  const { data: session } = await auth.getSession();
  if (!session?.user) {
    redirect(ROUTES.signIn);
  }

  await ensureUserProfile(session.user);

  const monthUtc = getCurrentUtcMonth();
  const isEnvOrAuthAdmin = resolveIsAdmin({ sessionUser: session.user });
  const [bootstrap, preloadedAdminUsers] = await Promise.all([
    loadWorkspaceBootstrap(session.user.id, monthUtc),
    isEnvOrAuthAdmin ? loadAdminUsers() : Promise.resolve(null),
  ]);
  const isAdmin =
    isEnvOrAuthAdmin || bootstrap.initialProfiles[0]?.role === "admin";
  const initialAdminUsers = isAdmin
    ? (preloadedAdminUsers ?? (await loadAdminUsers()))
    : null;
  const assistantFunctionUrl = functionBaseUrl("assistant");
  const realtimeUrl =
    process.env.NEON_REALTIME_URL ??
    process.env.NEXT_PUBLIC_NEON_REALTIME_URL ??
    "";

  return (
    <RealtimeRoot realtimeUrl={realtimeUrl}>
      <WorkspaceProvider
        key={session.user.id}
        userId={session.user.id}
        sessionEmail={session.user.email}
        sessionName={session.user.name ?? ""}
        isEnvOrAuthAdmin={isEnvOrAuthAdmin}
        initialAdminUsers={initialAdminUsers}
        assistantFunctionUrl={assistantFunctionUrl}
        bootstrap={bootstrap}
      >
        <div className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#0E0E0E]">
          <AppNavbar />
          <div className="flex-1">{children}</div>
        </div>
      </WorkspaceProvider>
    </RealtimeRoot>
  );
}

export default function AppShellLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#0E0E0E]">
          <div className="h-[88px] w-full border-b border-[#0E0E0E]/12 bg-[#EAEAE6]" />
          <div className="mx-auto max-w-[1440px] px-6 py-12 font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
            CONNECTING TO NEON WORKSPACE...
          </div>
        </div>
      }
    >
      <AuthenticatedWorkspace>{children}</AuthenticatedWorkspace>
    </Suspense>
  );
}
