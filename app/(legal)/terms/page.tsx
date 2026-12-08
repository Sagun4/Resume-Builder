import Link from "next/link";
import { APP_NAME, ROUTES } from "@/lib/config/app";

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <div className="mt-8 space-y-6 border-t border-[#0E0E0E]/15 pt-8 text-[14px] leading-[1.75] text-[#333330]">
          <p>
            By accessing {APP_NAME}, you agree to use the resume editor, ATS scoring
            diagnostics, and PDF export tools solely for lawful career preparation.
          </p>
          <p>
            Free tier accounts include 1 active resume, the Standard single-column template,
            10 AI writing actions per month, and 2 PDF print-dialog opens per month. Pro
            access is completely free ($0) and unlocks unlimited resumes, all 3 templates,
            unlimited AI writing actions, and unlimited PDF print-dialog opens upon
            administrator approval.
          </p>
          <p>
            If Pro access is revoked or downgraded to Free, existing resumes are preserved
            in read-only mode rather than deleted. You are responsible for reviewing all
            resume content and placeholder metrics before submitting job applications.
          </p>
        </div>
      </main>
    </div>
  );
}
