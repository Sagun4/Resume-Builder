import Link from "next/link";
import { APP_NAME, ROUTES } from "@/lib/config/app";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F2] text-[#0E0E0E]">
      <header className="border-b border-[#0E0E0E]/12 bg-[#EAEAE6]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link
            href={ROUTES.home}
            className="text-[18px] font-bold tracking-[0.22em] uppercase"
          >
            {APP_NAME}
          </Link>
          <Link
            href={ROUTES.dashboard}
            className="font-mono text-[10.5px] tracking-[0.14em] uppercase underline"
          >
            WORKSPACE
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-14">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#666660] uppercase">
          LEGAL DOCUMENTATION
        </p>
        <h1 className="mt-2 text-[32px] font-extrabold tracking-[-0.02em] uppercase">
          Privacy Policy
        </h1>
        <div className="mt-8 space-y-6 border-t border-[#0E0E0E]/15 pt-8 text-[14px] leading-[1.75] text-[#333330]">
          <p>
            {APP_NAME} respects your privacy and stores only the structured resume data and
            account settings required to deliver your resume workspace, ATS score
            diagnostics, and PDF exports.
          </p>
          <p>
            In the current local UI prototype, all resume content, preferences, and simulated
            usage counters remain exclusively inside your browser&apos;s local storage and
            are never transmitted to third-party services.
          </p>
          <p>
            When production authentication, database persistence, AI writing, and billing
            are enabled, you retain full ownership of your resumes and may delete your
            account and associated records at any time from Settings.
          </p>
        </div>
      </main>
    </div>
  );
}
