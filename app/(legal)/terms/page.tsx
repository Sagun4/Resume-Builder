import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME, PRICING, ROUTES } from "@/lib/config/app";
import { RESUME_FIELD_LIMITS } from "@/lib/validation/resume";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service governing access to and use of ${APP_NAME}.`,
};

const SECTIONS = [
  { id: "acceptance", label: "01 Acceptance of Terms" },
  { id: "eligibility", label: "02 Eligibility" },
  { id: "service", label: "03 What the Service Does" },
  { id: "accounts", label: "04 Accounts & Security" },
  { id: "plans", label: "05 Free & Admin-Approved Pro Plans" },
  { id: "acceptable-use", label: "06 Acceptable Use & Technical Limits" },
  { id: "user-content", label: "07 User Content & License" },
  { id: "ai-ats", label: "08 AI Assistance & ATS Scoring Disclaimers" },
  { id: "third-party", label: "09 Third-Party Services" },
  { id: "ip", label: "10 Intellectual Property" },
  { id: "termination", label: "11 Suspension, Revocation & Deletion" },
  { id: "warranties", label: "12 Disclaimers of Warranty" },
  { id: "liability", label: "13 Limitation of Liability" },
  { id: "indemnification", label: "14 Indemnification" },
  { id: "changes", label: "15 Changes to These Terms" },
  { id: "governing-law", label: "16 Governing Law & Disputes" },
  { id: "contact", label: "17 Contact Information" },
] as const;

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F2] text-[#0E0E0E]">
      <header className="sticky top-0 z-30 border-b border-[#0E0E0E]/12 bg-[#EAEAE6]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4">
          <Link
            href={ROUTES.home}
            className="whitespace-nowrap text-[16px] font-bold tracking-[0.18em] uppercase sm:text-[18px] sm:tracking-[0.22em]"
          >
            {APP_NAME}
          </Link>
          <nav
            aria-label="Legal navigation"
            className="flex shrink-0 items-center gap-3.5 font-mono text-[10px] tracking-[0.12em] uppercase sm:gap-5 sm:text-[10.5px] sm:tracking-[0.14em]"
          >
            <Link
              href={ROUTES.privacy}
              className="text-[#52524E] transition-colors hover:text-[#0E0E0E]"
            >
              PRIVACY
            </Link>
            <Link
              href={ROUTES.dashboard}
              className="border-b border-[#0E0E0E] pb-0.5 font-semibold text-[#0E0E0E]"
            >
              WORKSPACE
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-9 sm:px-8 sm:py-12 lg:py-16">
        {/* Title & Document Meta */}
        <div className="border-b border-[#0E0E0E]/15 pb-7 sm:pb-8">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#666660] uppercase">
            LEGAL DOCUMENTATION &bull; {APP_NAME}
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold leading-none tracking-[-0.02em] uppercase sm:text-[42px]">
            Terms of Service
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10.5px] tracking-[0.12em] text-[#52524E] uppercase">
            <span>EFFECTIVE DATE: DECEMBER 8, 2026</span>
            <span>OPERATOR: {APP_NAME} (SAGUN PAUDEL)</span>
            <span>PRICE MODEL: $0 FREE &amp; FREE ADMIN-APPROVED PRO</span>
          </div>
          <p className="mt-4 max-w-3xl text-[14px] leading-[1.7] text-[#454540]">
            These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of{" "}
            <strong>{APP_NAME}</strong>, operated by{" "}
            <strong>Sagun Paudel</strong> (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or
            &ldquo;our&rdquo;). These Terms reflect the actual functionality, limits, and
            data practices implemented in {APP_NAME}.
          </p>
        </div>

        {/* Table of Contents */}
        <nav
          aria-label="Terms of Service sections"
          className="mt-8 border border-[#0E0E0E]/15 bg-[#FDFDFB] p-4 sm:p-6"
        >
          <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#52524E] uppercase">
            TABLE OF CONTENTS
          </p>
          <ol className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 text-[12.5px] sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="font-mono text-[11px] text-[#333330] transition-colors hover:text-[#0E0E0E] hover:underline"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Body */}
        <div className="mt-10 space-y-10 text-[14px] leading-[1.78] text-[#333330]">
          {/* 01 */}
          <section id="acceptance" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              01. Acceptance of Terms
            </h2>
            <p>
              By creating an account, accessing, or using {APP_NAME}, you agree to be
              bound by these Terms and our{" "}
              <Link
                href={ROUTES.privacy}
                className="border-b border-[#0E0E0E] font-medium text-[#0E0E0E]"
              >
                Privacy Policy
              </Link>
              . If you do not agree to these Terms, do not access or use the service.
            </p>
          </section>

          {/* 02 */}
          <section id="eligibility" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              02. Eligibility
            </h2>
            <p>
              You must be at least <strong>16</strong> years old (or the age of digital
              consent in your jurisdiction, if higher) and legally able to enter into a
              binding agreement to use {APP_NAME}. Because {APP_NAME} does not currently
              perform automated age verification at sign-up, you represent and warrant
              that you meet this requirement when creating an account.
            </p>
          </section>

          {/* 03 */}
          <section id="service" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              03. What the Service Does
            </h2>
            <p>
              {APP_NAME} is a web-based resume builder designed to help individuals draft,
              format, and prepare career documents. The application provides:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                A structured single-column resume editor supporting six sections (Contact
                Information, Professional Summary, Work Experience, Education, Skills, and
                Projects), customizable section visibility/order, typography, accent
                color, margin density, and US Letter or A4 page sizing.
              </li>
              <li>
                Three single-column templates: <strong>Standard</strong>,{" "}
                <strong>Modern</strong>, and <strong>Compact</strong> (all included on
                both Free and Pro).
              </li>
              <li>
                Live deterministic 0–100 ATS heuristic scoring and job-description keyword
                matching.
              </li>
              <li>
                Optional AI writing tools for generating or rewriting resume bullets,
                drafting professional summaries, and extracting keywords from pasted job
                descriptions.
              </li>
              <li>
                Text-selectable PDF export via your browser&apos;s native print dialog
                (<code>window.print()</code>) using a dedicated print layout.
              </li>
              <li>
                Cloud persistence and live workspace synchronization across your active
                sessions.
              </li>
            </ul>
          </section>

          {/* 04 */}
          <section id="accounts" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              04. Accounts &amp; Security
            </h2>
            <p>
              Workspace features (Dashboard, Editor, Settings, and Pro access requests)
              require an authenticated account. You may register using an email address
              and password (minimum 8 characters) or via Google OAuth sign-in.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                You are responsible for maintaining the confidentiality of your login
                credentials and for all activity occurring under your account.
              </li>
              <li>
                You agree to provide accurate account information (name and email) and to
                sign out on shared devices.
              </li>
              <li>
                You must not attempt to bypass authentication, manipulate session cookies
                or bearer tokens, or access another user&apos;s workspace or resumes.
              </li>
            </ul>
          </section>

          {/* 05 */}
          <section id="plans" className="scroll-mt-24 space-y-4">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              05. Free &amp; Admin-Approved Pro Plans
            </h2>
            <p>
              {APP_NAME} is currently offered at <strong>$0</strong>. Neither the Free
              plan nor the Pro plan charges a fee, collects payment card details, or
              creates a paid subscription. Accordingly, no billing, renewal, or refund
              terms apply unless paid plans are introduced in the future under updated
              Terms.
            </p>

            <div className="overflow-x-auto border border-[#0E0E0E]/16 bg-[#FDFDFB]">
              <table className="w-full min-w-[520px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#0E0E0E]/15 bg-[#EFEFEB] font-mono text-[10px] tracking-[0.14em] text-[#0E0E0E] uppercase">
                    <th className="px-4 py-3">Entitlement</th>
                    <th className="px-4 py-3">Free Plan ($0)</th>
                    <th className="px-4 py-3">Pro Plan ($0 &bull; Admin Approved)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0E0E0E]/10">
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-[#0E0E0E]">
                      Active Resumes
                    </td>
                    <td className="px-4 py-2.5">
                      Up to {PRICING.free.limits.maxResumes} active resumes &amp; duplicates
                    </td>
                    <td className="px-4 py-2.5">Unlimited resumes &amp; duplicates</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-[#0E0E0E]">Templates</td>
                    <td className="px-4 py-2.5">Standard, Modern &amp; Compact</td>
                    <td className="px-4 py-2.5">Standard, Modern &amp; Compact</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-[#0E0E0E]">
                      AI Writing Actions
                    </td>
                    <td className="px-4 py-2.5">
                      {PRICING.free.limits.aiUsesPerMonth} / UTC calendar month
                    </td>
                    <td className="px-4 py-2.5">Unlimited</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-[#0E0E0E]">
                      PDF Print-Dialog Opens
                    </td>
                    <td className="px-4 py-2.5">
                      {Number.isFinite(PRICING.free.limits.printDialogOpensPerMonth)
                        ? `${PRICING.free.limits.printDialogOpensPerMonth} / UTC calendar month`
                        : "Unlimited"}
                    </td>
                    <td className="px-4 py-2.5">Unlimited</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p>
              <strong>Pro Access Requests &amp; Discretion:</strong> Free-tier users may
              submit one pending request at a time for free Pro access (with an optional
              note of up to {RESUME_FIELD_LIMITS.proRequestNote} characters) and may
              withdraw a pending request before review. Administrators may approve,
              directly grant, reject, or revoke Pro access at their sole discretion and
              may include an optional review note.
            </p>
            <p>
              <strong>Read-Only Preservation on Revocation:</strong> If Pro access is
              revoked and your account returns to the Free plan, your existing resumes are
              preserved rather than deleted. Your {PRICING.free.limits.maxResumes} most
              recently updated resumes remain editable, while any additional resumes beyond
              that limit remain viewable in read-only mode. All three templates and
              unlimited PDF print exports remain available on Free.
            </p>
          </section>

          {/* 06 */}
          <section id="acceptable-use" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              06. Acceptable Use &amp; Technical Limits
            </h2>
            <p>
              You agree to use {APP_NAME} solely for lawful personal career preparation
              and resume authoring. You must not:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Attempt to self-assign plans, roles, or approval statuses, circumvent
                monthly UTC quotas, or abuse AI endpoints with automated scripts or
                high-volume scraping.
              </li>
              <li>
                Submit unlawful, defamatory, infringing, malicious, or deceptive content,
                or use the AI tools to generate fraudulent credentials or impersonate
                another individual.
              </li>
              <li>
                Probe, disrupt, or interfere with the application&apos;s APIs, database,
                real-time sync channels, or serverless AI infrastructure.
              </li>
            </ul>
            <p>
              <strong>Enforced Structural Limits:</strong> To preserve system stability,
              the server enforces maximum payload and field sizes, including: resume title
              ({RESUME_FIELD_LIMITS.title} chars), professional summary (
              {RESUME_FIELD_LIMITS.summary.toLocaleString()} chars), up to 25 work
              experience entries (20 bullets each, {RESUME_FIELD_LIMITS.bullet}{" "}
              chars/bullet), up to 15 education entries, up to 20 skill groups (50 items
              each), up to 20 projects (15 bullets each), target job descriptions (
              {RESUME_FIELD_LIMITS.jobDescription.toLocaleString()} chars), AI rough notes
              ({RESUME_FIELD_LIMITS.rawNotes.toLocaleString()} chars), and Pro request or
              review notes ({RESUME_FIELD_LIMITS.proRequestNote} chars).
            </p>
          </section>

          {/* 07 */}
          <section id="user-content" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              07. User Content &amp; License
            </h2>
            <p>
              You retain full ownership of all resume content, career history, target job
              descriptions, and notes you enter into {APP_NAME} (&ldquo;User
              Content&rdquo;). We do not claim ownership of your User Content and do not
              sell your resumes or personal information.
            </p>
            <p>
              Solely to operate and deliver the service, you grant{" "}
              <strong>{APP_NAME}</strong> a limited, non-exclusive, worldwide,
              royalty-free license to host, store, transmit, synchronize, display to you,
              and process your User Content (including transmitting relevant excerpts to
              our AI provider when you explicitly invoke an AI feature). This license ends
              when you delete your content or delete your workspace data, subject to
              routine backup retention windows.
            </p>
          </section>

          {/* 08 */}
          <section id="ai-ats" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              08. AI Assistance &amp; ATS Scoring Disclaimers
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>No Guarantee of Accuracy:</strong> AI-generated bullet points,
                summaries, and extracted keywords are produced by Google&apos;s Gemini
                language models and may contain errors, omissions, or awkward phrasing.
                When your input lacks numbers, the AI is instructed to insert editable
                placeholders (such as <code>[X%]</code>, <code>[$X]</code>, or{" "}
                <code>[N+]</code>) rather than fabricate metrics.
              </li>
              <li>
                <strong>Your Duty to Review:</strong> You are solely responsible for
                verifying the factual accuracy of every date, title, skill, metric, and
                claim on your resume and removing any placeholders before submitting job
                applications.
              </li>
              <li>
                <strong>Informational ATS Score Only:</strong> The live 0–100 ATS score
                and keyword match checklist are deterministic heuristics designed as an
                editing aid. They do not represent any specific employer&apos;s applicant
                tracking system and do not guarantee resume parsing results, interviews,
                or employment outcomes.
              </li>
              <li>
                <strong>Failed AI Requests:</strong> If an AI generation fails due to an
                upstream provider error, any reserved Free-plan quota slot for that call
                is automatically released.
              </li>
            </ul>
          </section>

          {/* 09 */}
          <section id="third-party" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              09. Third-Party Services
            </h2>
            <p>
              {APP_NAME} integrates with third-party services to deliver authentication,
              AI writing assistance, and cloud hosting, including{" "}
              <strong>Google LLC</strong> (for optional Google OAuth sign-in and the
              Google Gemini API) and our managed cloud database, authentication,
              real-time sync, serverless compute, and web hosting providers (including{" "}
              <strong>Vercel</strong>). Your use of Google Sign-In and AI-assisted
              features is additionally subject to applicable Google terms and
              acceptable-use policies. We are not responsible for outages, changes, or
              acts of third-party providers outside our control.
            </p>
          </section>

          {/* 10 */}
          <section id="ip" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              10. Intellectual Property
            </h2>
            <p>
              Excluding your User Content, all software, interface designs, resume
              template layouts, ATS scoring algorithms, branding, and trademarks
              associated with {APP_NAME} are owned by{" "}
              <strong>{APP_NAME} (Sagun Paudel)</strong> or its licensors. Subject to
              these Terms, we grant you a limited, revocable, non-transferable license to
              use the resume templates and exported PDFs for your personal job
              applications. You may not resell, redistribute, or commercially repackage{" "}
              {APP_NAME}&apos;s code or template source.
            </p>
          </section>

          {/* 11 */}
          <section id="termination" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              11. Suspension, Revocation &amp; Data Deletion
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Your Deletion Control:</strong> You may permanently delete your
                workspace data (your user profile, all saved resumes, target job data, Pro
                request records, and usage history) at any time from Workspace Settings by
                confirming deletion, after which you are signed out. Deletion cascades
                immediately across application tables. To request erasure of your
                underlying authentication identity record as well, contact{" "}
                <a
                  href="mailto:sagunpaudel12@gmail.com"
                  className="border-b border-[#0E0E0E] font-medium text-[#0E0E0E]"
                >
                  sagunpaudel12@gmail.com
                </a>
                .
              </li>
              <li>
                <strong>Admin Revocation &amp; Suspension:</strong> Administrators may
                revoke free Pro access at any time (downgrading the account to Free while
                preserving existing resumes in read-only mode) and we reserve the right to
                suspend or terminate accounts that violate these Terms, abuse AI or system
                resources, or pose a security risk.
              </li>
            </ul>
          </section>

          {/* 12 */}
          <section id="warranties" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              12. Disclaimers of Warranty
            </h2>
            <p className="uppercase text-[12.5px] leading-[1.75] text-[#454540]">
              {APP_NAME} IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE,&rdquo;
              WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY,
              INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
              PURPOSE, TITLE, NON-INFRINGEMENT, OR UNINTERRUPTED, ERROR-FREE OPERATION. WE
              DO NOT WARRANT THAT AI OUTPUTS, ATS SCORES, OR PRINTED PDFS WILL MEET EVERY
              EMPLOYER&apos;S REQUIREMENTS OR SECURE EMPLOYMENT.
            </p>
          </section>

          {/* 13 */}
          <section id="liability" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              13. Limitation of Liability
            </h2>
            <p className="uppercase text-[12.5px] leading-[1.75] text-[#454540]">
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL{" "}
              {APP_NAME}, ITS OPERATOR, OR ITS CONTRIBUTORS BE LIABLE FOR ANY INDIRECT,
              INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF
              DATA, CAREER OPPORTUNITIES, INCOME, OR PROFITS ARISING OUT OF OR RELATED TO
              YOUR USE OF {APP_NAME}. BECAUSE {APP_NAME} IS PROVIDED FREE OF CHARGE ($0),
              OUR TOTAL AGGREGATE LIABILITY FOR ANY CLAIM RELATING TO THE SERVICE SHALL
              NOT EXCEED USD $50 OR THE MINIMUM AMOUNT PERMITTED BY APPLICABLE LAW.
            </p>
          </section>

          {/* 14 */}
          <section id="indemnification" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              14. Indemnification
            </h2>
            <p>
              To the extent permitted by law, you agree to indemnify and hold harmless{" "}
              <strong>{APP_NAME}</strong> and its operator from any third-party claims,
              damages, or expenses arising out of your User Content, your misuse of{" "}
              {APP_NAME}, or your violation of these Terms or applicable law.
            </p>
          </section>

          {/* 15 */}
          <section id="changes" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              15. Changes to These Terms
            </h2>
            <p>
              We may update these Terms as {APP_NAME} evolves (for example, if features,
              quotas, or pricing change). When we make material changes, we will update
              the Effective Date at the top of this page. Your continued use of {APP_NAME}{" "}
              after updated Terms take effect constitutes your acceptance of the revised
              Terms.
            </p>
          </section>

          {/* 16 */}
          <section id="governing-law" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              16. Governing Law &amp; Dispute Resolution
            </h2>
            <p>
              These Terms are governed by the laws of <strong>Nepal</strong>, without
              regard to conflict-of-law principles. Any dispute arising out of or
              relating to these Terms or {APP_NAME} shall be resolved exclusively in the
              competent courts located in <strong>Kathmandu, Nepal</strong>, unless
              mandatory consumer-protection laws in your jurisdiction require otherwise.
            </p>
          </section>

          {/* 17 */}
          <section id="contact" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              17. Contact Information
            </h2>
            <p>
              Questions about these Terms, Pro access decisions, or account deletion may
              be directed to:
            </p>
            <div className="break-words border border-[#0E0E0E]/15 bg-[#FDFDFB] p-4 font-mono text-[11px] leading-[1.8] text-[#262624] sm:text-[11.5px]">
              <p>OPERATOR: {APP_NAME} (SAGUN PAUDEL)</p>
              <p>
                EMAIL:{" "}
                <a
                  href="mailto:sagunpaudel12@gmail.com"
                  className="underline hover:text-[#0E0E0E]"
                >
                  sagunpaudel12@gmail.com
                </a>
              </p>
              <p>LOCATION: KATHMANDU, NEPAL</p>
            </div>
          </section>

          {/* Document Footer Note */}
          <aside className="border-l-2 border-[#0E0E0E] bg-[#EFEFEB] p-5 text-[12.5px] leading-[1.7] text-[#454540]">
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#0E0E0E] uppercase">
              DOCUMENT NOTICE &bull; LAST UPDATED DECEMBER 8, 2026
            </p>
            <p className="mt-2">
              These Terms accurately describe the current functionality, quotas, and
              policies of {APP_NAME}. Before operating commercially across additional
              jurisdictions, we recommend periodic review by qualified legal counsel.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
