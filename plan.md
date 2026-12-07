# CraftCV — AI Resume Builder (v1 MVP) Implementation Plan

> **Status:** Aligned & Ready for Execution  
> **App Placeholder Name:** `CraftCV` (centralized in `lib/config/app.ts` for a 1-line rename)  
> **Baseline Repo Verified:** Next.js `16.5.0`, React `19.3.1`, Tailwind CSS `4.3.3`, TypeScript `^5` (`app/` at project root, `@/*` mapped to `./*`)

---

## 1. Product Vision, Scope & Constraints

### 1.1 Goal
Build a fast, clean, single-column ATS-friendly AI Resume Builder for **general job seekers**, enabling users to create structured resumes, tailor copies to specific job descriptions using AI assistance and live ATS scoring, and export text-selectable PDFs that match the live preview.

### 1.2 Target Architecture & Budget Constraints
- **Fixed Cost Target:** `$0/month` during development and early validation (Vercel Hobby, Neon Free Tier, Google Gemini API Free Tier, Stripe Test Mode).
- **Hosting:** **Vercel** (portable Next.js architecture — can also deploy to Render Starter `$7/mo` when launching commercial Stripe Live Mode if avoiding Vercel Pro `$20/mo`).
- **Backend & Auth:** **Neon Postgres** (`@neondatabase/serverless` + Drizzle ORM) + **Neon Auth** (`@neondatabase/auth` — Managed Better Auth supporting Email/Password + Google OAuth). Neon Object Storage is intentionally **unused in v1** and kept clean for v2 file features.

### 1.3 In Scope (v1 MVP)
1. **Auth & Resume Dashboard:** Email/password + Google sign-in; create (blank or starter sample), edit, duplicate (for job-specific tailoring), and delete resumes.
2. **Structured Resume Editor + Live Preview:** Desktop split-screen (form left, live preview right); mobile/tablet tabbed view (`Edit` / `Preview` / `ATS & JD`); 6 core sections (**Contact Info, Professional Summary, Work Experience, Education, Skills, Projects**) with section reordering, hide/show toggles, and ~1s debounced auto-save.
3. **AI Writing Assistant:** Bullet Point Generator & Rewriter (rough notes → quantified, strong action-verb bullets) + Professional Summary Generator (auto-draft from resume content + target role).
4. **Job Description Keyword Matcher:** 1-to-1 optional Target Job attached per resume; AI extracts structured keywords on analyze (cached per JD); live highlighting of matched vs. missing keywords + match percentage.
5. **Real-Time Basic ATS Score (0–100):** 100% deterministic, instant updates on every keystroke with a concise fix checklist (contact completeness, quantified/action-verb bullets, JD keyword match, 1-page length check).
6. **Clean ATS-Safe Templates:** 3 single-column templates (**Standard**, **Modern**, **Compact**) with controls for font size, accent color, margins, and **US Letter / A4** page size.
7. **Clean PDF Export:** Server-generated, text-selectable, ATS-readable PDF via `@react-pdf/renderer` sharing design tokens with the live preview.
8. **Free vs. Pro Gating (Stripe):**
   - **Free:** 1 resume, `Standard` template only, 10 AI uses / calendar month (UTC), 2 PDF downloads / calendar month (UTC).
   - **Pro (`$9/mo`):** Unlimited resumes, all 3 templates, unlimited AI uses & PDF downloads (with per-minute anti-abuse throttling).
   - **Billing & Lifecycle:** Stripe Checkout, Stripe Customer Portal, idempotent webhooks, read-only downgrade preservation (never delete user data), and Delete Account.

### 1.4 Explicitly Out of Scope (v1)
- Importing/parsing existing PDF or DOCX resumes
- Cover letter generator
- Profile photos on resumes
- Custom/freeform sections beyond the 6 core sections
- Public shareable resume URLs
- Dark mode
- Admin dashboard
- File/blob storage in Neon Object Storage (reserved for v2)

---

## 2. System Architecture & Next.js 16 Conventions

### 2.1 High-Level Architecture

```mermaid
flowchart TB
    Browser["Browser (Next.js 16 App Router + React 19 + shadcn/ui)"]
    Proxy["proxy.ts (Route Protection via Neon Auth)"]
    RSC["Server Components + Server Actions"]
    API["Next.js Route Handlers (/api/*)"]
    NeonAuth["Neon Auth (Managed Better Auth / neon_auth schema)"]
    NeonDB["Neon Postgres (Drizzle ORM + @neondatabase/serverless)"]
    Gemini["Google Gemini API (@google/genai - gemini-2.5-flash)"]
    PDF["@react-pdf/renderer (Server renderToBuffer)"]
    Stripe["Stripe (Checkout, Customer Portal, Webhooks)"]

    Browser --> Proxy
    Proxy --> RSC
    Proxy --> API
    RSC --> NeonAuth
    RSC --> NeonDB
    API --> NeonAuth
    API --> NeonDB
    API --> Gemini
    API --> PDF
    API --> Stripe
    Stripe -- "Signed Webhooks" --> API
```

### 2.2 Critical Next.js 16.5.0 Technical Rules (Verified Against Installed Docs)
> [!IMPORTANT]
> The existing [next.config.ts](file:///c:/Users/Acer/Desktop/PRO/Resume%20Builder/next.config.ts) has `cacheComponents: true` and `partialPrefetching: true` enabled. Every server file must follow these Next.js 16 rules:
> 1. **Use `proxy.ts` at project root** — `middleware.ts` is deprecated in Next.js 16.
> 2. **Do NOT export `runtime = 'nodejs'` or `dynamic = 'force-dynamic'`** — `cacheComponents: true` requires Node.js runtime by default and disallows `runtime` segment exports.
> 3. **Wrap dynamic session/DB Server Components in `<Suspense>` boundaries** so static shells prerender cleanly while authenticated data streams dynamically.
> 4. **Configure `serverExternalPackages: ['@react-pdf/renderer']`** in `next.config.ts` to prevent Turbopack/bundler issues with `@react-pdf/renderer`'s custom reconciler.
> 5. **Await async `params` and `searchParams`** in dynamic routes (`app/resumes/[id]/page.tsx`, `app/api/resumes/[id]/route.ts`, etc.).

---

## 3. Routes & User Flows

### 3.1 Route Map

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public (SEO + OG) | Marketing landing page, ATS/AI feature showcase, template preview strip, Free vs. Pro pricing table, CTAs to `/sign-up`. |
| `/sign-in` | Public (redirect if authed) | Email/password sign-in + "Continue with Google" button via `authClient`. |
| `/sign-up` | Public (redirect if authed) | Email/password registration + "Continue with Google" button. |
| `/privacy` | Public | Clean Privacy Policy placeholder (required for Google OAuth & Stripe). |
| `/terms` | Public | Clean Terms of Service placeholder (required for Google OAuth & Stripe). |
| `/dashboard` | Protected | List of user resumes (title, template badge, ATS score pill, updated date), **New Resume** (Blank or Starter Sample), Duplicate, Delete, and monthly quota usage card. |
| `/resumes/[id]` | Protected (owner only) | Split-screen editor (left: collapsible section forms; right: scaled live paper preview + top toolbar for template/theme/PDF export; side/tab panel for ATS Score & JD Matcher). |
| `/settings` | Protected | Account info, current plan (`Free` / `Pro`), monthly usage counters, **Upgrade to Pro** / **Manage Billing** (Stripe Portal), and **Delete Account** confirmation flow. |

### 3.2 API Route Handlers

| Endpoint | Method | Auth | Responsibility |
| :--- | :--- | :--- | :--- |
| `/api/auth/[...path]` | `GET, POST` | Public | Neon Auth catch-all proxy (`auth.handler()`). |
| `/api/resumes` | `GET, POST` | Required | List user's resumes; create blank or starter resume (enforces Free 1-resume cap). |
| `/api/resumes/[id]` | `GET, PATCH, DELETE` | Owner | Fetch single resume; debounced auto-save updates (validates Zod schema & Pro template lock); delete resume. |
| `/api/resumes/[id]/duplicate` | `POST` | Owner | Clone resume (enforces Free 1-resume cap; clears or copies target job as chosen). |
| `/api/resumes/[id]/pdf` | `GET` | Owner | Server-renders `@react-pdf/renderer` PDF buffer; enforces template entitlement & Free `2/mo` quota; logs `pdf_export` only after success. |
| `/api/ai/bullets` | `POST` | Required | Generates/rewrites quantified action-verb bullets via Gemini; enforces `10/mo` Free quota + per-minute rate throttle; logs `ai_generate` only after success. |
| `/api/ai/summary` | `POST` | Required | Generates tailored Professional Summary from resume content + target role; enforces quota + rate throttle. |
| `/api/ai/extract-keywords` | `POST` | Required | Extracts structured keywords from pasted JD via Gemini and caches them on the resume's `target_job`; enforces quota + rate throttle. |
| `/api/stripe/checkout` | `POST` | Required | Creates/reuses Stripe Customer and returns Checkout Session URL for Pro `$9/mo`. |
| `/api/stripe/portal` | `POST` | Required | Creates Stripe Customer Portal session URL for managing/cancelling Pro subscription. |
| `/api/webhooks/stripe` | `POST` | Stripe Sig | Verifies raw-body signature, checks `stripe_webhook_events` idempotency, syncs `user_profiles` plan/status. |
| `/api/account` | `DELETE` | Required | Cancels active Stripe subscription (if any), deletes all user rows (`resumes`, `usage_events`, `user_profiles`), and signs out / removes user account. |

---

## 4. Database Schema (Neon Postgres + Drizzle ORM)

### 4.1 Design Decision: `neon_auth` Boundary
Neon Auth manages identity tables inside the dedicated `neon_auth` schema (`neon_auth.user`, `neon_auth.session`, `neon_auth.account`). To keep `drizzle-kit` migrations clean and prevent accidental modification of Neon-managed tables, application tables live in the default `public` schema and reference `user_id` as `text("user_id").notNull()` (matching Better Auth's string user IDs), with explicit indexes and transactional cleanup on account deletion.

### 4.2 Entity Relationship Diagram

```mermaid
erDiagram
    user_profiles ||--o{ resumes : "owns (user_id)"
    user_profiles ||--o{ usage_events : "generates (user_id)"

    user_profiles {
        text user_id PK
        text email
        text full_name
        text plan "free | pro"
        text stripe_customer_id UK
        text stripe_subscription_id
        text subscription_status "inactive | active | past_due | canceled"
        timestamp current_period_end
        timestamp created_at
        timestamp updated_at
    }

    resumes {
        uuid id PK
        text user_id FK
        text title
        text template_id "standard | modern | compact"
        jsonb theme_config
        jsonb section_config
        jsonb content
        jsonb target_job
        integer ats_score
        timestamp created_at
        timestamp updated_at
    }

    usage_events {
        uuid id PK
        text user_id FK
        text event_type "ai_generate | pdf_export"
        jsonb metadata
        timestamp created_at
    }

    stripe_webhook_events {
        text event_id PK
        text type
        timestamp processed_at
    }
```

### 4.3 Core TypeScript / Zod Schemas (`lib/validation/resume.ts`)

```ts
// Section IDs (fixed 6 core sections for v1)
export const SECTION_IDS = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
] as const; // Contact Info is always pinned at top

export type TemplateId = "standard" | "modern" | "compact";

export interface ThemeConfig {
  fontSize: "sm" | "md" | "lg";          // Maps to shared pt tokens (9.5pt / 10.5pt / 11.5pt)
  accentColor: string;                    // Curated ATS-safe hex (#111827, #1d4ed8, #0f766e, #4338ca, #991b1b)
  margins: "compact" | "normal" | "relaxed"; // 28pt / 36pt / 44pt
  pageSize: "LETTER" | "A4";             // 612x792pt vs 595x842pt
}

export interface SectionConfigItem {
  id: (typeof SECTION_IDS)[number];
  visible: boolean;
}

export interface ResumeContent {
  contact: {
    fullName: string;
    jobTitle: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    website: string;
  };
  summary: string;
  experience: Array<{
    id: string;
    company: string;
    role: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    bullets: string[];
  }>;
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    field: string;
    location: string;
    startDate: string;
    endDate: string;
    gpa: string;
  }>;
  skills: Array<{
    id: string;
    category: string;      // e.g., "Languages", "Frameworks", "Tools"
    items: string[];
  }>;
  projects: Array<{
    id: string;
    name: string;
    role: string;
    url: string;
    technologies: string[];
    bullets: string[];
  }>;
}

export interface TargetJob {
  jobTitle: string;
  company: string;
  description: string;
  extractedKeywords: string[]; // Cached from Gemini; empty until analyzed
  extractedAt: string | null;
}
```

### 4.4 Database Indexes & Integrity Rules
- `resumes`: composite index on `(user_id, updated_at DESC)` for fast `/dashboard` loading.
- `usage_events`: composite index on `(user_id, event_type, created_at DESC)` for fast monthly quota counts (`created_at >= date_trunc('month', now() AT TIME ZONE 'UTC')`).
- `user_profiles`: unique index on `stripe_customer_id` (where not null) for fast webhook lookups.
- **Lazy Profile Upsert Helper (`ensureUserProfile(user)`):** Called on authenticated requests so a `user_profiles` row (`plan: 'free'`) is automatically created on a user's first visit after Neon Auth sign-up — zero brittle external auth webhooks needed.

---

## 5. Core Feature Specifications

### 5.1 Real-Time Deterministic ATS Scorer (`lib/ats/scorer.ts`)
Pure TypeScript, zero API calls, runs instantaneously on every editor state change and is unit-tested with Vitest.

- **Scoring Breakdown (Total = 100 points):**
  1. **Contact Completeness (20 pts):** Full name (4), valid email (4), phone (4), location (4), LinkedIn or portfolio URL (4).
  2. **Bullet Quality — Metrics & Action Verbs (30 pts):**
     - Evaluates all non-empty bullets across Work Experience and Projects.
     - **Action Verbs (15 pts):** Percentage of bullets starting with a strong curated action verb (dictionary of ~150 verbs: *Architected, Built, Led, Reduced, Scaled, Delivered, Automated, Increased, ...*) and penalizes weak openers (*Responsible for, Helped with, Worked on*).
     - **Quantification / Metrics (15 pts):** Percentage of bullets containing measurable impact (`/\b\d+[%+$kKmMbBxX]?\b/`, currency, durations, percentages, team sizes). Full credit at ≥50% quantified bullets.
  3. **JD Keyword Match (30 pts when Target Job has extracted keywords):**
     - Case-insensitive normalized token/phrase match of `targetJob.extractedKeywords` against concatenated visible resume text.
     - Returns `{ matched: string[], missing: string[], matchPercent: number }`.
     - **No-JD Fallback:** When no JD is analyzed yet, the 30 points are proportionally redistributed across Contact (25), Bullets (45), and Page/Structure (30), and the checklist shows an info prompt: *"Add a target job description to unlock keyword match scoring."*
  4. **Clean 1-Page Length & Structure Check (20 pts):**
     - Estimates rendered single-page fill ratio from word count, line wraps, visible section count, `fontSize`, `margins`, and `pageSize`.
     - Ideal window: ~300–650 words & estimated fill `0.65–1.00` pages. Flags "Too sparse" (<250 words) or "Likely exceeds 1 page" (>1.02 estimated pages) with actionable tips (e.g., tighten margins or switch to Compact template).
- **Output:** `{ totalScore, breakdown, keywordMatch, checklist: AtsChecklistItem[] }` where each checklist item has `{ id, label, status: 'pass' | 'warn' | 'fail', detail, targetSection }`.

### 5.2 AI Writing Assistant & JD Keyword Extractor (`lib/ai/`)
- **Adapter Pattern:** `lib/ai/provider.ts` wraps `@google/genai` (`gemini-2.5-flash` with `responseMimeType: "application/json"` + `responseSchema`). Swapping to OpenAI/Anthropic later touches only one file.
- **3 AI Capabilities:**
  1. **Bullet Generator / Rewriter (`POST /api/ai/bullets`):** Input: `{ role, company, rawNotes, targetJobTitle?, mode: 'generate' | 'rewrite' }`. Output: `{ bullets: string[] }` (3–4 concise, ATS-safe, action-verb + quantified suggestions; never invents fake numbers — uses `[X%]` placeholders when user notes lack metrics).
  2. **Summary Generator (`POST /api/ai/summary`):** Input: condensed resume experience/skills/projects + optional `targetRole`. Output: `{ summary: string }` (2–3 crisp sentences, no first-person pronouns).
  3. **JD Keyword Extractor (`POST /api/ai/extract-keywords`):** Input: `{ jobTitle, description }` (max 10,000 chars). Output: `{ keywords: string[] }` (15–30 high-signal hard skills, tools, frameworks, domain terms — stripped of fluff). Automatically saved to `resumes.target_job.extractedKeywords` so subsequent edits re-score for free.
- **Safety & Quota Rules:**
  - Validate input length & auth first.
  - Check monthly quota (`10/mo` for Free) + in-memory/DB sliding window throttle (e.g., max 6 AI requests/minute per user) BEFORE calling Gemini.
  - Insert `usage_events` row **only after** Gemini succeeds and passes Zod validation (failed calls never burn user quota).

### 5.3 Templates, Live Preview & PDF Export Parity
- **Shared Design Tokens (`lib/templates/tokens.ts`):**
  - Single source of truth for page width/height (`LETTER: 612×792pt`, `A4: 595×842pt`), margins (`28 / 36 / 44pt`), font sizes (`sm / md / lg`), line heights, and accent colors.
  - Uses standard PDF-safe fonts (`Inter` TTF bundled locally in `public/fonts/` and loaded by both CSS `@font-face` and `@react-pdf/renderer`'s `Font.register`, OR built-in `Helvetica` fallback) so line wrapping stays closely aligned between browser preview and PDF output.
- **3 Single-Column ATS-Safe Templates:**
  1. **Standard (Free + Pro):** Centered or left-aligned clean header, horizontal section dividers, classic hierarchy.
  2. **Modern (Pro):** Bold accent-colored name & section headings, crisp left accent bar on header, clean pill-free inline skills list.
  3. **Compact (Pro):** Tighter vertical rhythm, inline company/role/date headers, compact spacing optimized to fit dense experience cleanly onto 1 page.
- **Live Preview Scaling:** Preview container renders the exact page aspect ratio (`612/792` or `595/842`) scaled smoothly via CSS `transform: scale(...)` via `ResizeObserver` so it never breaks layout across laptop or mobile widths, plus a subtle visual "Page 1 boundary" indicator when content approaches overflow.
- **Server PDF Route (`app/api/resumes/[id]/pdf/route.tsx`):**
  - Verifies session + resume ownership.
  - Checks if `resume.template_id !== 'standard'` requires Pro plan (`403` with upgrade code if Free).
  - Checks monthly `pdf_export` usage (`< 2` on Free).
  - Calls `renderToBuffer(<ResumePdfDocument resume={resume} />)`.
  - Logs `usage_events` (`pdf_export`) on success and streams `application/pdf` with `Content-Disposition: attachment; filename="<sanitized-title>.pdf"`.

### 5.4 Free vs. Pro Enforcement & Downgrade Behavior (`lib/billing/entitlements.ts`)

| Capability | Free Plan | Pro Plan (`$9/mo`) | Downgraded Pro → Free |
| :--- | :--- | :--- | :--- |
| **Max Resumes** | 1 | Unlimited | Existing resumes stay readable; creating/duplicating blocked while `count >= 1`. |
| **Editing Extra Resumes** | N/A | Unlimited | Only the user's 1 most-recently-updated (or oldest active) resume is editable; others show read-only banner + Upgrade / Delete options. |
| **Templates** | `standard` only | `standard`, `modern`, `compact` | Resumes using Pro templates prompt to switch to `standard` or re-upgrade before exporting/saving template changes. |
| **AI Uses / Month (UTC)** | 10 | Unlimited (rate-limited) | Resets to 10/month cap. |
| **PDF Downloads / Month (UTC)** | 2 | Unlimited (rate-limited) | Resets to 2/month cap. |

---

## 6. Target File Structure

```text
c:\Users\Acer\Desktop\PRO\Resume Builder\
├── app/
│   ├── layout.tsx                        # Root layout, fonts, Toaster, metadata
│   ├── globals.css                       # Tailwind v4 + shadcn/ui light theme tokens
│   ├── page.tsx                          # Public SEO Landing Page + Pricing
│   ├── (auth)/
│   │   ├── sign-in/page.tsx              # Email/Password + Google OAuth sign-in
│   │   └── sign-up/page.tsx              # Email/Password + Google OAuth sign-up
│   ├── (legal)/
│   │   ├── privacy/page.tsx              # Privacy Policy
│   │   └── terms/page.tsx                # Terms of Service
│   ├── (app)/
│   │   ├── layout.tsx                    # App shell navbar (Dashboard, Settings, Plan pill, Sign out)
│   │   ├── dashboard/page.tsx            # Resume list, create/duplicate/delete, usage card
│   │   ├── resumes/[id]/page.tsx         # Split-screen Resume Editor + Preview + ATS/JD
│   │   └── settings/page.tsx             # Profile, Stripe billing, usage, Delete Account
│   └── api/
│       ├── auth/[...path]/route.ts       # Neon Auth handler
│       ├── resumes/route.ts              # GET list, POST create
│       ├── resumes/[id]/route.ts         # GET, PATCH, DELETE resume
│       ├── resumes/[id]/duplicate/route.ts
│       ├── resumes/[id]/pdf/route.tsx    # @react-pdf/renderer server export
│       ├── ai/bullets/route.ts           # Gemini bullet generator/rewriter
│       ├── ai/summary/route.ts           # Gemini summary generator
│       ├── ai/extract-keywords/route.ts  # Gemini JD keyword extractor + cache
│       ├── stripe/checkout/route.ts      # Create Stripe Checkout session
│       ├── stripe/portal/route.ts        # Create Stripe Billing Portal session
│       ├── webhooks/stripe/route.ts      # Verified idempotent Stripe webhooks
│       └── account/route.ts              # DELETE account + cascade cleanup
├── components/
│   ├── ui/                               # shadcn/ui primitives (button, input, card, dialog, tabs, badge, select, slider, switch, sonner, ...)
│   ├── layout/                           # MarketingHeader, AppNavbar, Footer
│   ├── auth/                             # SignInForm, SignUpForm, GoogleAuthButton
│   ├── dashboard/                        # ResumeCard, CreateResumeDialog, UsageMeterCard, UpgradeBanner
│   ├── editor/
│   │   ├── ResumeEditorWorkspace.tsx     # Main split-screen / mobile-tabs state orchestrator + auto-save
│   │   ├── EditorToolbar.tsx             # Title inline edit, save status, Template/Theme popover, Export PDF
│   │   ├── SectionList.tsx               # Drag/up-down reorder + hide/show toggles + collapsible forms
│   │   ├── forms/                        # ContactForm, SummaryForm, ExperienceForm, EducationForm, SkillsForm, ProjectsForm
│   │   ├── ai/                           # AiBulletModal, AiSummaryButton
│   │   ├── ats/                          # AtsScorePanel, FixChecklist, JdMatcherPanel
│   │   └── preview/                      # ScaledPreviewContainer + StandardPreview, ModernPreview, CompactPreview
│   └── settings/                         # BillingCard, DeleteAccountDialog
├── db/
│   ├── index.ts                          # Neon serverless + Drizzle client
│   ├── schema.ts                         # Drizzle tables (user_profiles, resumes, usage_events, stripe_webhook_events)
│   └── migrations/                       # Generated Drizzle SQL migrations
├── lib/
│   ├── config/app.ts                     # APP_NAME ("CraftCV"), plan limits, pricing, URLs
│   ├── auth/server.ts                    # createNeonAuth() + requireUser() helper
│   ├── auth/client.ts                    # createAuthClient()
│   ├── validation/resume.ts              # Zod schemas, defaults, starter sample resume
│   ├── templates/tokens.ts               # Shared typography, margins, colors, page dimensions
│   ├── ats/
│   │   ├── action-verbs.ts               # Curated strong/weak verb sets
│   │   ├── scorer.ts                     # Deterministic 0-100 ATS engine & checklist
│   │   └── keywords.ts                   # Keyword normalization & matching
│   ├── ai/
│   │   ├── provider.ts                   # Swappable Gemini (@google/genai) wrapper
│   │   └── prompts.ts                    # System/user prompts & structured output schemas
│   ├── pdf/
│   │   ├── fonts.ts                      # Font registration for @react-pdf/renderer
│   │   └── templates/                    # StandardPdf, ModernPdf, CompactPdf + dispatcher
│   ├── billing/
│   │   ├── stripe.ts                     # Stripe SDK client
│   │   └── entitlements.ts               # Plan checks, monthly usage queries, quota helpers
│   └── rate-limit.ts                     # Lightweight per-user rate throttling
├── tests/
│   ├── ats-scorer.test.ts                # Unit tests for ATS scoring & checklist
│   ├── keywords.test.ts                  # Unit tests for JD keyword matching
│   ├── entitlements.test.ts              # Unit tests for Free/Pro quota & downgrade logic
│   └── resume-schema.test.ts             # Unit tests for Zod validation & defaults
├── proxy.ts                              # Next.js 16 route protection proxy
├── drizzle.config.ts                     # Drizzle Kit config
├── vitest.config.ts                      # Vitest config
├── next.config.ts                        # Updated with serverExternalPackages
├── .env.example                          # Documented environment variable template
└── plan.md                               # This permanent reference document
```

---

## 7. Dependencies to Install

| Category | Packages |
| :--- | :--- |
| **Database & ORM** | `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit` (dev) |
| **Auth** | `@neondatabase/auth` |
| **Validation** | `zod` |
| **UI & Icons** | `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `sonner` + shadcn/ui components (`radix-ui` primitives via shadcn CLI) |
| **AI** | `@google/genai` |
| **PDF Export** | `@react-pdf/renderer` (v4.1+ for React 19 compatibility) |
| **Payments** | `stripe` |
| **Testing** | `vitest`, `@vitejs/plugin-react` (dev) |

---

## 8. Phased Implementation Roadmap

### Phase 0: Dependencies, Config & Environment Setup
- Install core npm dependencies and initialize `shadcn/ui` (clean light-mode-first palette in `app/globals.css`).
- Update `next.config.ts` to add `serverExternalPackages: ['@react-pdf/renderer']` (preserving `cacheComponents: true` and `partialPrefetching: true`).
- Create `lib/config/app.ts`, `.env.example`, `drizzle.config.ts`, and `vitest.config.ts`.
- Bundle clean ATS-safe font files (`Inter-Regular.ttf`, `Inter-Medium.ttf`, `Inter-SemiBold.ttf`, `Inter-Bold.ttf`) into `public/fonts/` for preview/PDF parity.

### Phase 1: Neon Database Schema & Drizzle Setup
- Write `db/schema.ts` and `db/index.ts`.
- Write `lib/validation/resume.ts` (Zod schemas, empty resume factory, and realistic Starter Sample Resume factory).
- Push initial schema to Neon `dev` branch via `npx drizzle-kit push` and verify tables/indexes.

### Phase 2: Neon Auth & Route Protection (`proxy.ts`)
- Create `lib/auth/server.ts` (`createNeonAuth`, `getCurrentUser`, `requireUser`, `ensureUserProfile`) and `lib/auth/client.ts`.
- Add `app/api/auth/[...path]/route.ts`.
- Add root `proxy.ts` protecting `/dashboard`, `/resumes/*`, and `/settings` (with `Next-Action` bypass and public/webhook exclusions).
- Build `/sign-in` and `/sign-up` pages (Email/Password + Google OAuth button + inline error handling).

### Phase 3: Dashboard & Resume CRUD APIs
- Implement `lib/billing/entitlements.ts` (monthly UTC quota queries, plan entitlement checks, downgrade editability check).
- Build `/api/resumes`, `/api/resumes/[id]`, and `/api/resumes/[id]/duplicate` with strict ownership checks and Zod validation.
- Build `(app)/layout.tsx` and `/dashboard` (wrapped in `<Suspense>` for `cacheComponents`), featuring resume cards, blank/sample creation dialog, duplicate, delete confirmation, and monthly usage meter.

### Phase 4: Structured Resume Editor & Live Preview Templates
- Create `lib/templates/tokens.ts` and the 3 single-column HTML preview templates (`StandardPreview`, `ModernPreview`, `CompactPreview`) inside `ScaledPreviewContainer`.
- Build `ResumeEditorWorkspace.tsx` with:
  - Debounced auto-save (~1s) + `Saving... / Saved / Error` status badge + manual retry.
  - All 6 section forms (add/remove/reorder entries and bullets).
  - Section order (up/down buttons for reliable keyboard/mobile UX) + visibility switches.
  - Template picker (locking `modern` & `compact` with a clear Pro badge on Free), font size, accent color, margin, and US Letter / A4 controls.
  - Responsive layout: split-screen on `lg+`, tabbed (`Edit` / `Preview` / `ATS & JD`) on mobile/tablet.

### Phase 5: Deterministic ATS Engine & JD Keyword Matcher
- Implement `lib/ats/action-verbs.ts`, `lib/ats/keywords.ts`, and `lib/ats/scorer.ts`.
- Integrate live ATS score ring (0–100), sub-score bars, and clickable fix checklist into the editor sidebar/tab.
- Integrate `JdMatcherPanel` showing matched keyword pills (green), missing keyword pills (amber), match %, and "Analyze Job Description" trigger.

### Phase 6: AI Writing Assistant (Google Gemini)
- Build `lib/ai/provider.ts`, `lib/ai/prompts.ts`, and `lib/rate-limit.ts`.
- Build `/api/ai/bullets`, `/api/ai/summary`, and `/api/ai/extract-keywords` with quota & throttle enforcement (recording usage only after success).
- Wire `AiBulletModal` (inside Experience & Projects bullet lists), `AiSummaryButton` (inside Summary form), and JD keyword extraction button — with clear loading states, quota-exceeded upgrade prompts, and non-destructive insert/replace UX.

### Phase 7: Server-Side PDF Export (`@react-pdf/renderer`)
- Implement `lib/pdf/fonts.ts` and `lib/pdf/templates/` (`StandardPdf`, `ModernPdf`, `CompactPdf`) consuming `lib/templates/tokens.ts`.
- Implement `app/api/resumes/[id]/pdf/route.tsx` with ownership, template-tier, and `2/mo` Free quota checks.
- Wire the Editor "Download PDF" button with loading spinner, error toast, and quota upgrade modal.
- Verify visual parity and selectable ATS text across all 3 templates in both Letter & A4.

### Phase 8: Stripe Billing, Settings, Landing Page & Legal
- Implement `lib/billing/stripe.ts`, `/api/stripe/checkout`, `/api/stripe/portal`, and idempotent `/api/webhooks/stripe`.
- Build `/settings` (plan badge, usage stats, Upgrade / Manage Billing buttons, Delete Account modal wired to `DELETE /api/account`).
- Build SEO-ready Landing Page (`/`) with Open Graph metadata, hero, feature highlights, interactive/visual template showcase, and Free vs. Pro pricing section.
- Build `/privacy` and `/terms`.

### Phase 9: Verification, Testing & Vercel Deployment Prep
- Write Vitest unit test suites in `tests/` (`ats-scorer`, `keywords`, `entitlements`, `resume-schema`).
- Run full automated checks (`npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`).
- Complete manual end-to-end verification (Email + Google Auth, CRUD, auto-save, all 3 templates, AI tools, JD matcher, PDF download & text selection, Stripe Test Mode checkout + webhook + portal + downgrade behavior, Delete Account).

---

## 9. Environment Variables & External Setup Checklist

### 9.1 Required Environment Variables (`.env.local` & Vercel Project Settings)

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Neon Postgres (pooled connection string from Neon Console)
DATABASE_URL=postgresql://user:password@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require

# Neon Auth (Managed Better Auth)
NEON_AUTH_BASE_URL=https://ep-xxx.neonauth.region.aws.neon.tech/neondb/auth
NEON_AUTH_COOKIE_SECRET=<generate-with: openssl rand -base64 32>

# Google Gemini API (AI Studio)
GEMINI_API_KEY=<your-gemini-api-key>
GEMINI_MODEL=gemini-2.5-flash

# Stripe (Test Mode first, Live Mode after commercial launch)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...
```

### 9.2 External Service Setup Steps (Before E2E Testing)
1. **Neon:** Create project → create `dev` branch (for local) and keep `main` (for production) → enable **Neon Auth** → copy `DATABASE_URL` and `NEON_AUTH_BASE_URL`.
2. **Google Cloud Console (for Google Sign-In):** Create OAuth 2.0 Web Client → add Neon Auth's callback URL as Authorized Redirect URI → paste Client ID & Secret into Neon Auth provider settings.
3. **Google AI Studio:** Generate a free-tier `GEMINI_API_KEY`.
4. **Stripe (Test Mode):** Create product **"CraftCV Pro"** with recurring price **\$9.00/month** → copy `STRIPE_PRO_PRICE_ID` → enable Customer Portal in Stripe Dashboard → configure local webhook via `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and production webhook pointing to `https://<your-vercel-domain>/api/webhooks/stripe`.
5. **Vercel:** Import GitHub repo → add all Production environment variables (pointing to Neon `main` branch and production `NEXT_PUBLIC_APP_URL`) → deploy.

---

## 10. Verification Plan

### 10.1 Automated Tests & Checks
```bash
npm run test          # Vitest unit tests: ATS scorer, JD keyword matcher, Free/Pro entitlements, Zod schemas
npx tsc --noEmit      # Strict TypeScript type-check
npm run lint          # ESLint check
npm run build         # Production Next.js 16 build (verifies cacheComponents, Suspense boundaries, serverExternalPackages)
```

### 10.2 Manual End-to-End Checklist
- [ ] **Auth:** Sign up with email/password, sign out, sign in with Google, verify unauthenticated `/dashboard` redirects to `/sign-in`.
- [ ] **Dashboard & Quotas:** Create starter resume (succeeds), try creating 2nd resume on Free (blocked with Upgrade CTA), duplicate blocked on Free, delete works.
- [ ] **Editor & Auto-Save:** Edit all 6 sections, reorder/hide sections, refresh page and confirm persistence; verify mobile tabbed view at 375px width.
- [ ] **ATS & JD Matcher:** Verify ATS score updates live as bullets gain numbers/action verbs; paste JD → run Analyze → verify matched/missing keywords and cached reload.
- [ ] **AI Assistant:** Generate/rewrite bullets and summary; verify quota counter increments only on success and blocks at 10/month on Free.
- [ ] **PDF Export:** Export `Standard` PDF in Letter & A4; open PDF, select/copy text to confirm ATS readability, verify visual match with preview; confirm 3rd export in same month blocks on Free.
- [ ] **Stripe Pro Flow:** Upgrade via Stripe Test Card (`4242...`) → verify webhook flips plan to `pro` → unlock `Modern`/`Compact` templates & unlimited resumes → open Customer Portal and cancel → verify downgrade keeps existing resumes readable without deleting data.
- [ ] **Account Deletion:** Trigger Delete Account in `/settings` → verify user resumes & profile rows are removed and session terminates.

---

## 11. Open Risks & Mitigations
1. **Vercel Hobby Commercial Restriction:** Vercel Hobby forbids live commercial/revenue-generating apps. Before flipping Stripe from Test Mode to Live Mode, either upgrade to **Vercel Pro (`$20/mo`)** or deploy production on **Render Starter (`$7/mo`)** (zero code changes needed).
2. **Gemini Free Tier Rate Limits:** High concurrency may hit `429` limits. Mitigated via cached JD extraction, per-user rate throttling, friendly retry messages, and the swappable `lib/ai/provider.ts` adapter.
3. **Preview vs. PDF 1-Page Boundary Drift:** Minor font-metric differences can occur near the bottom of page 1. Mitigated by sharing `lib/templates/tokens.ts` and bundling identical `Inter` TTF fonts for both browser CSS and `@react-pdf/renderer`, plus visual verification on all 3 templates across Letter and A4.
