import { APP_NAME } from "@/lib/config/app";

export function PageContentSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading workspace"
      className={`mx-auto w-full px-4 py-8 sm:px-6 lg:py-10 ${
        compact ? "max-w-[1040px]" : "max-w-[1440px]"
      }`}
    >
      <div className="border-b border-[#0E0E0E]/12 pb-6">
        <div className="h-2.5 w-32 animate-pulse bg-[#0E0E0E]/12" />
        <div className="mt-3 h-8 w-56 animate-pulse bg-[#0E0E0E]/14" />
      </div>

      <div className="mt-6 border border-[#0E0E0E]/12 bg-[#FDFDFB] p-6">
        <div className="h-3 w-40 animate-pulse bg-[#0E0E0E]/10" />
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-16 animate-pulse bg-[#0E0E0E]/6" />
          <div className="h-16 animate-pulse bg-[#0E0E0E]/6" />
          <div className="h-16 animate-pulse bg-[#0E0E0E]/6" />
        </div>
      </div>

      {!compact && (
        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 xl:grid-cols-3">
          <div className="h-[360px] animate-pulse border border-[#0E0E0E]/10 bg-[#FDFDFB]" />
          <div className="hidden h-[360px] animate-pulse border border-[#0E0E0E]/10 bg-[#FDFDFB] md:block" />
          <div className="hidden h-[360px] animate-pulse border border-[#0E0E0E]/10 bg-[#FDFDFB] xl:block" />
        </div>
      )}
    </div>
  );
}

export function WorkspaceShellSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label={`Loading ${APP_NAME}`}
      className="flex min-h-screen flex-col bg-[#F5F5F2] text-[#0E0E0E]"
    >
      <header className="w-full">
        <div className="bg-[#0E0E0E] text-[#F5F5F2]">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase sm:px-6">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2 w-2 rounded-full bg-amber-300 animate-pulse"
                aria-hidden="true"
              />
              <span className="text-[#C8C8C0]">{APP_NAME} WORKSPACE</span>
            </div>
            <div className="h-3.5 w-20 animate-pulse bg-white/15" />
          </div>
        </div>

        <div className="border-b border-[#0E0E0E]/12 bg-[#EAEAE6]/95">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-6 sm:gap-8">
              <span className="text-[18px] font-bold tracking-[0.22em] text-[#0E0E0E] uppercase sm:text-[20px]">
                {APP_NAME}
              </span>
              <div className="hidden items-center gap-2 sm:flex">
                <div className="h-6 w-20 animate-pulse bg-[#0E0E0E]/10" />
                <div className="h-6 w-16 animate-pulse bg-[#0E0E0E]/10" />
                <div className="h-6 w-20 animate-pulse bg-[#0E0E0E]/10" />
              </div>
            </div>
            <div className="h-6 w-24 animate-pulse bg-[#0E0E0E]/10" />
          </div>
        </div>
      </header>

      <div className="flex-1">
        <PageContentSkeleton />
      </div>
    </div>
  );
}
