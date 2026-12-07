import { Suspense, type ReactNode } from "react";
import { AppNavbar } from "@/components/app/AppNavbar";

export default function AppShellLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#0E0E0E]">
      <Suspense
        fallback={
          <div className="h-[88px] w-full border-b border-[#0E0E0E]/12 bg-[#EAEAE6]" />
        }
      >
        <AppNavbar />
      </Suspense>
      <div className="flex-1">{children}</div>
    </div>
  );
}
