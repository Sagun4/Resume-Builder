import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME, PRICING, ROUTES } from "@/lib/config/app";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy explaining what personal data ${APP_NAME} collects, how it is processed and secured, and your controls.`,
};

const SECTIONS = [
  { id: "overview", label: "01 Scope & Overview" },
  { id: "data-collected", label: "02 Data We Collect" },
  { id: "how-used", label: "03 How We Use Your Data" },
  { id: "ai-processing", label: "04 AI Data Processing" },
  { id: "third-parties", label: "05 Third-Party Services & Subprocessors" },
  { id: "cookies-tracking", label: "06 Cookies, Storage & Tracking" },
  { id: "admin-access", label: "07 Administrator Access Scope" },
  { id: "security", label: "08 How We Secure Your Data" },
  { id: "retention", label: "09 Data Retention" },
  { id: "your-controls", label: "10 Your Privacy Controls & Rights" },
  { id: "children", label: "11 Children's Privacy" },
  { id: "changes", label: "12 Changes to This Policy" },
  { id: "contact", label: "13 Contact Information" },
] as const;

export default function PrivacyPage() {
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
              href={ROUTES.terms}
              className="text-[#52524E] transition-colors hover:text-[#0E0E0E]"
            >
              TERMS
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
        {/* Title & Meta */}
        <div className="border-b border-[#0E0E0E]/15 pb-7 sm:pb-8">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#666660] uppercase">
            LEGAL DOCUMENTATION &bull; {APP_NAME}
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold leading-none tracking-[-0.02em] uppercase sm:text-[42px]">
            Privacy Policy
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10.5px] tracking-[0.12em] text-[#52524E] uppercase">
            <span>EFFECTIVE DATE: DECEMBER 8, 2026</span>
            <span>CONTROLLER: {APP_NAME} (SAGUN PAUDEL)</span>
            <span>TRACKING: NO AD OR ANALYTICS SDKs</span>
          </div>
          <p className="mt-4 max-w-3xl text-[14px] leading-[1.7] text-[#454540]">
            This Privacy Policy describes how <strong>{APP_NAME}</strong>, operated by{" "}
            <strong>Sagun Paudel</strong> (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or
            &ldquo;our&rdquo;), collects, uses, stores, and protects personal data when
            you use {APP_NAME}. Every practice below corresponds to data flows actually
            implemented in the application.
          </p>
        </div>

        {/* Table of Contents */}
        <nav
          aria-label="Privacy Policy sections"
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
          <section id="overview" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              01. Scope &amp; Overview
            </h2>
            <p>
              This policy applies to all visitors and registered users of{" "}
              <strong>{APP_NAME}</strong>, including the marketing landing page, sign-in
              and sign-up flows, resume workspace, ATS score engine, AI writing tools,
              and Pro access request workflow. {APP_NAME} is completely free ($0) and
              does not collect payment card or billing information.
            </p>
          </section>

          {/* 02 */}
          <section id="data-collected" className="scroll-mt-24 space-y-4">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              02. Personal Data We Collect
            </h2>
            <p>
              We collect only the information you actively provide when creating an
              account, editing resumes, requesting Pro access, or invoking AI and PDF
              export features:
            </p>

            <div className="overflow-x-auto border border-[#0E0E0E]/16 bg-[#FDFDFB]">
              <table className="w-full min-w-[540px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#0E0E0E]/15 bg-[#EFEFEB] font-mono text-[10px] tracking-[0.14em] text-[#0E0E0E] uppercase">
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Data Fields Stored</th>
                    <th className="px-4 py-3">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0E0E0E]/10">
                  <tr>
                    <td className="px-4 py-3 font-medium text-[#0E0E0E]">
                      Account &amp; Authentication
                    </td>
                    <td className="px-4 py-3">
                      User ID, email address, full name, hashed password (for
                      email/password accounts) or Google OAuth provider linkage, and
                      active session records.
                    </td>
                    <td className="px-4 py-3">
                      Creating your account, authenticating sessions, and isolating your
                      workspace.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[#0E0E0E]">
                      Workspace Profile &amp; Pro Requests
                    </td>
                    <td className="px-4 py-3">
                      Display name, email, plan tier (Free/Pro), workspace role, Pro
                      request status, optional Pro request note, request timestamp, and
                      admin review metadata (reviewer email, timestamp, optional review
                      note).
                    </td>
                    <td className="px-4 py-3">
                      Enforcing plan entitlements and managing admin-approved free Pro
                      requests.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[#0E0E0E]">
                      Resume &amp; Target Job Content
                    </td>
                    <td className="px-4 py-3">
                      Resume title, template choice, theme/layout configuration, contact
                      fields (full name, target job title, email, phone, location,
                      LinkedIn URL, website), professional summary, work experience,
                      education, skills, projects, pasted target job title/company/job
                      description, extracted keywords, and computed 0–100 ATS score.
                    </td>
                    <td className="px-4 py-3">
                      Saving, editing, live-syncing, ATS-scoring, and printing your
                      resumes.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[#0E0E0E]">
                      Usage &amp; Quota Events
                    </td>
                    <td className="px-4 py-3">
                      Per-user monthly UTC event logs for AI generations and PDF
                      print-dialog opens, including event type, UTC month, and limited
                      operational metadata (AI action type, model name, mode, role/target
                      job title, extracted keyword count, template ID, and resume ID).
                    </td>
                    <td className="px-4 py-3">
                      Enforcing Free-tier monthly UTC AI limits (
                      {PRICING.free.limits.aiUsesPerMonth} AI uses) and displaying usage
                      meters for AI and unlimited PDF print opens.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 03 */}
          <section id="how-used" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              03. How We Use Your Data
            </h2>
            <p>We process your personal data strictly to:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                Authenticate your account, maintain your login session, and synchronize
                edits in real time across your browser sessions.
              </li>
              <li>
                Store, duplicate, score, and render your resumes and print-to-PDF
                layouts.
              </li>
              <li>
                Deliver optional AI bullet rewriting, professional summary drafting, and
                job-description keyword extraction when you explicitly request them.
              </li>
              <li>
                Enforce Free vs. Pro quotas, validate input schemas, and allow workspace
                administrators to review Pro access requests.
              </li>
            </ul>
            <p>
              We do <strong>not</strong> sell your personal data, do <strong>not</strong>{" "}
              serve targeted advertising, and do <strong>not</strong> use your resumes to
              train our own machine-learning models.
            </p>
          </section>

          {/* 04 */}
          <section id="ai-processing" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              04. AI Data Processing (Google Gemini)
            </h2>
            <p>
              AI features are opt-in per action — data is sent to the{" "}
              <strong>Google Gemini API</strong> only when you click an AI generation
              button:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Bullet Generator / Rewriter:</strong> transmits the role title,
                company name, optional target job title, and (in rewrite mode) the rough
                notes you enter.
              </li>
              <li>
                <strong>Professional Summary Generator:</strong> transmits your target
                role/job title, skills, up to 4 work experience entries (with up to 3
                bullets each), up to 2 education entries, and up to 2 projects. Direct
                contact identifiers (full name, email, phone number, location, LinkedIn,
                and website) are intentionally omitted from this prompt payload.
              </li>
              <li>
                <strong>Job-Description Keyword Extractor:</strong> transmits the target
                job title and pasted job description text.
              </li>
              <li>
                <strong>Stateless API Configuration:</strong> Every Gemini API request is
                sent with <code>store: false</code> to disable server-side conversation
                state storage. Processing remains subject to Google&apos;s Gemini API
                terms and standard abuse-monitoring policies. Please avoid entering
                sensitive personal identifiers (such as government IDs or financial
                numbers) into AI prompt inputs.
              </li>
            </ul>
          </section>

          {/* 05 */}
          <section id="third-parties" className="scroll-mt-24 space-y-4">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              05. Third-Party Services &amp; Subprocessors
            </h2>
            <p>
              We share personal data only with third-party service providers required to
              operate {APP_NAME}:
            </p>
            <div className="overflow-x-auto border border-[#0E0E0E]/16 bg-[#FDFDFB]">
              <table className="w-full min-w-[540px] border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#0E0E0E]/15 bg-[#EFEFEB] font-mono text-[10px] tracking-[0.14em] text-[#0E0E0E] uppercase">
                    <th className="px-4 py-3">Provider</th>
                    <th className="px-4 py-3">Role in {APP_NAME}</th>
                    <th className="px-4 py-3">Data Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0E0E0E]/10">
                  <tr>
                    <td className="px-4 py-3 font-medium text-[#0E0E0E]">
                      Google LLC (Google OAuth)
                    </td>
                    <td className="px-4 py-3">
                      Optional social sign-in (&ldquo;Continue with Google&rdquo;).
                    </td>
                    <td className="px-4 py-3">
                      OAuth authentication exchange; provides your Google account name
                      and email to establish your session.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[#0E0E0E]">
                      Google LLC (Gemini API)
                    </td>
                    <td className="px-4 py-3">
                      On-demand AI bullet, summary, and job-keyword generation.
                    </td>
                    <td className="px-4 py-3">
                      Prompt text for the specific AI feature you invoke (see Section 04).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-[#0E0E0E]">
                      Managed Cloud Backend &amp; Hosting Providers (including Vercel)
                    </td>
                    <td className="px-4 py-3">
                      PostgreSQL database storage, managed authentication, real-time
                      workspace sync, serverless AI/ATS compute, and web application
                      hosting.
                    </td>
                    <td className="px-4 py-3">
                      Account credentials/sessions, workspace profile, resumes, usage
                      events, and HTTP request logs (such as IP address and user agent).
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[12.5px] text-[#52524E]">
              Note: Typography fonts (<code>Geist</code> and <code>Geist Mono</code>) are
              bundled and self-hosted at build time via Next.js font optimization, so
              your browser does not contact Google Fonts servers at runtime.
            </p>
          </section>

          {/* 06 */}
          <section id="cookies-tracking" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              06. Cookies, Local Storage &amp; Tracking
            </h2>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Strictly Necessary Auth Cookies Only:</strong> {APP_NAME} sets{" "}
                <code>HttpOnly</code>, HMAC-signed session and OAuth-state cookies
                required solely to keep you signed in and protect authentication flows.
                Because only strictly necessary functional cookies are used, no
                advertising cookie consent banner is displayed.
              </li>
              <li>
                <strong>No Browser Local Storage Persistence:</strong> Your resumes and
                account settings are stored in the cloud database, not in{" "}
                <code>localStorage</code> or <code>sessionStorage</code>.
              </li>
              <li>
                <strong>No Third-Party Analytics or Ad Trackers:</strong> {APP_NAME} does
                not embed Google Analytics, Meta Pixel, PostHog, Mixpanel, Sentry, or
                third-party advertising trackers. Standard server/hosting access logs may
                still be recorded by our web host for operational security and debugging.
              </li>
            </ul>
          </section>

          {/* 07 */}
          <section id="admin-access" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              07. Administrator Access Scope
            </h2>
            <p>
              Authorized workspace administrators who review free Pro access requests in
              the Admin Console can view your display name, email address, workspace role,
              plan tier, Pro request status, optional Pro request note, review metadata,
              and <strong>total count of saved resumes</strong>. The Admin Console does
              not expose an interface or endpoint to read the text or contents of your
              resumes.
            </p>
          </section>

          {/* 08 */}
          <section id="security" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              08. How We Secure Your Data
            </h2>
            <p>
              The following technical safeguards are implemented directly in the{" "}
              {APP_NAME} codebase:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Encrypted Connections:</strong> Database connections enforce TLS
                certificate verification (<code>sslmode=verify-full</code>), and browser
                traffic is served over HTTPS in production.
              </li>
              <li>
                <strong>Strict Per-User Isolation:</strong> Every resume, usage, and
                profile API endpoint verifies your authenticated session and scopes
                database queries strictly to your user ID. Real-time workspace
                subscriptions are cryptographically sealed on the server to your user ID
                and verified on renewal.
              </li>
              <li>
                <strong>Cryptographic Token Verification:</strong> Requests to the
                serverless AI and ATS assistant service require short-lived EdDSA bearer
                JWTs verified against the authentication issuer&apos;s remote JWKS.
              </li>
              <li>
                <strong>Server-Side Validation &amp; Privilege Guards:</strong> All inputs
                are validated with strict Zod schemas, quota checks run inside row-locked
                database transactions, and attempts to self-assign roles, plans, or Pro
                approvals are rejected with HTTP <code>403</code>.
              </li>
            </ul>
            <p className="text-[12.5px] text-[#52524E]">
              No internet-connected system can guarantee absolute security; please use a
              strong, unique password and report suspected unauthorized access to{" "}
              <a
                href="mailto:sagunpaudel12@gmail.com"
                className="border-b border-[#0E0E0E] font-medium text-[#0E0E0E]"
              >
                sagunpaudel12@gmail.com
              </a>
              .
            </p>
          </section>

          {/* 09 */}
          <section id="retention" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              09. Data Retention
            </h2>
            <p>
              {APP_NAME} does not currently run automated expiration jobs that delete
              inactive accounts or historical usage events. We retain your profile,
              resumes, Pro request history, and monthly usage records for as long as your
              account remains active, or until you delete individual resumes or delete
              your workspace data from Settings. Residual copies in infrastructure backups
              expire automatically according to our hosting provider&apos;s backup cycle
              (typically <strong>up to 30 days</strong>).
            </p>
          </section>

          {/* 10 */}
          <section id="your-controls" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              10. Your Privacy Controls &amp; Rights
            </h2>
            <p>
              The following self-service controls are implemented directly in {APP_NAME}:
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong>Edit &amp; Correct:</strong> Update your display name in Workspace
                Settings and edit or delete any resume content at any time.
              </li>
              <li>
                <strong>Withdraw Pro Requests:</strong> Cancel a pending Pro access
                request (which clears your submitted request note and timestamp) at any
                time before administrator review.
              </li>
              <li>
                <strong>PDF Print Export:</strong> Export any editable resume to a
                text-selectable PDF using your browser&apos;s print dialog (unlimited on
                both Free and Pro plans). Note: {APP_NAME} does
                not currently provide a self-service bulk JSON/CSV data export button; to
                request a machine-readable copy of your data, email{" "}
                <a
                  href="mailto:sagunpaudel12@gmail.com"
                  className="border-b border-[#0E0E0E] font-medium text-[#0E0E0E]"
                >
                  sagunpaudel12@gmail.com
                </a>
                .
              </li>
              <li>
                <strong>Delete Workspace Data:</strong> In Workspace Settings, you can
                type <code>DELETE</code> to permanently erase your user profile, all saved
                resumes, target job data, Pro request records, and usage history from
                application database tables and immediately sign out. Because this action
                deletes application workspace tables but does not automatically purge your
                underlying managed authentication identity record, email{" "}
                <a
                  href="mailto:sagunpaudel12@gmail.com"
                  className="border-b border-[#0E0E0E] font-medium text-[#0E0E0E]"
                >
                  sagunpaudel12@gmail.com
                </a>{" "}
                if you also want your authentication credentials/identity record
                permanently erased.
              </li>
              <li>
                <strong>Regional Privacy Rights:</strong> Depending on your jurisdiction
                (including Nepal&apos;s Individual Privacy Act, EEA/UK GDPR, or
                CCPA/CPRA), you may have rights to access, correct, port, restrict, or
                erase your personal data. Submit any request to{" "}
                <a
                  href="mailto:sagunpaudel12@gmail.com"
                  className="border-b border-[#0E0E0E] font-medium text-[#0E0E0E]"
                >
                  sagunpaudel12@gmail.com
                </a>
                .
              </li>
            </ul>
          </section>

          {/* 11 */}
          <section id="children" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              11. Children&apos;s Privacy
            </h2>
            <p>
              {APP_NAME} is intended for job seekers aged <strong>16</strong> and older
              and is not directed to children. We do not knowingly collect personal
              information from children below the applicable age of digital consent. If
              you believe a child has provided personal data to {APP_NAME}, contact{" "}
              <a
                href="mailto:sagunpaudel12@gmail.com"
                className="border-b border-[#0E0E0E] font-medium text-[#0E0E0E]"
              >
                sagunpaudel12@gmail.com
              </a>{" "}
              so we can delete it.
            </p>
          </section>

          {/* 12 */}
          <section id="changes" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              12. Changes to This Policy
            </h2>
            <p>
              We may revise this Privacy Policy when our data practices, third-party
              subprocessors, or legal obligations change. Updates will be reflected by
              revising the Effective Date at the top of this page.
            </p>
          </section>

          {/* 13 */}
          <section id="contact" className="scroll-mt-24 space-y-3">
            <h2 className="border-b border-[#0E0E0E]/12 pb-2 text-[17px] font-bold tracking-[0.08em] text-[#0E0E0E] uppercase">
              13. Contact Information
            </h2>
            <p>
              For privacy questions, data-access requests, or full authentication record
              erasure, contact:
            </p>
            <div className="break-words border border-[#0E0E0E]/15 bg-[#FDFDFB] p-4 font-mono text-[11px] leading-[1.8] text-[#262624] sm:text-[11.5px]">
              <p>DATA CONTROLLER: {APP_NAME} (SAGUN PAUDEL)</p>
              <p>
                PRIVACY EMAIL:{" "}
                <a
                  href="mailto:sagunpaudel12@gmail.com"
                  className="underline hover:text-[#0E0E0E]"
                >
                  sagunpaudel12@gmail.com
                </a>
              </p>
              <p>LOCATION: KATHMANDU, NEPAL</p>
              <p>JURISDICTION: NEPAL</p>
            </div>
          </section>

          {/* Document Footer Note */}
          <aside className="border-l-2 border-[#0E0E0E] bg-[#EFEFEB] p-5 text-[12.5px] leading-[1.7] text-[#454540]">
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#0E0E0E] uppercase">
              DOCUMENT NOTICE &bull; LAST UPDATED DECEMBER 8, 2026
            </p>
            <p className="mt-2">
              This Privacy Policy accurately reflects the current data practices and
              safeguards implemented in {APP_NAME}. Before operating commercially across
              additional jurisdictions, we recommend periodic review by qualified legal
              counsel.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
