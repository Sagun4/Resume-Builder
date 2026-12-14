# ICRAFTCV

[![Live Demo](https://img.shields.io/badge/Live%20Demo-icraftcv.vercel.app-0E0E0E?style=for-the-badge&logo=vercel&logoColor=white)](https://icraftcv.vercel.app/)
[![License: MIT](https://img.shields.io/badge/License-MIT-0E0E0E?style=for-the-badge)](./LICENSE)
[![Next.js 16.5](https://img.shields.io/badge/Next.js-16.5-0E0E0E?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-0E0E0E?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-0E0E0E?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-0E0E0E?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)](https://tailwindcss.com/)

**Single-column ATS-friendly AI resume builder** with real-time 0–100 deterministic ATS scoring, Google Gemini AI writing tools, job-description keyword matching, live cloud sync, and text-selectable US Letter & A4 PDF export.

[**Open Live App**](https://icraftcv.vercel.app/) &middot; [**Report Bug**](https://github.com/Sagun4/Resume-Builder/issues) &middot; [**Contributing**](./CONTRIBUTING.md) &middot; [**Security Policy**](./SECURITY.md) &middot; [**MIT License**](./LICENSE)

Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **Neon Postgres (Drizzle ORM)**, **Neon Auth**, **Neon Realtime**, **Neon Functions (Hono)**, and the **Google Gemini API**.

---

## Table of Contents

- [Features](#features)
- [Plans & Quotas](#plans--quotas)
- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [Contributing & Security](#contributing--security)
- [License](#license)

---

## Features

- **Structured Single-Column Editor** — Edit six core sections (**Contact Info**, **Professional Summary**, **Work Experience**, **Education**, **Skills**, **Projects**) with section reordering, visibility toggles, clickable inline Markdown links (`[Label](https://...)`), and debounced auto-save.
- **3 ATS-Safe Templates** — Switch anytime between **Standard**, **Modern**, and **Compact** single-column layouts with 5 accent colors, 3 font sizes (`9.5pt` / `10.5pt` / `11.5pt`), 3 margin presets, and **US Letter** or **A4** paper sizing.
- **Live 0–100 Deterministic ATS Scorer** — Instant scoring on every keystroke across contact completeness, strong action verbs & quantified metrics, target job keyword alignment, and 1-page length fit, paired with a clickable fix checklist.
- **Gemini AI Writing Assistant** — Powered by `@google/genai` (stateless Interactions API with `store: false`):
  - **Bullet Generator & Rewriter:** Turns rough notes into strong action-verb bullets and uses editable `[X%]` placeholders instead of fabricating numbers.
  - **Professional Summary Generator:** Drafts a concise 2–3 sentence summary grounded in your experience while omitting direct contact PII.
  - **JD Keyword Extractor:** Extracts high-signal keywords from pasted job descriptions and lets you add missing skills in one click.
- **Text-Selectable PDF Export** — Uses a dedicated unscaled print portal with physical `in` / `mm` / `pt` units and `@page` rules so browser print-to-PDF matches the live preview cleanly.
- **Live Workspace Sync** — Per-user cryptographically sealed Neon Realtime queries keep dashboard, editor, profile, and quota counters synchronized across tabs and devices.
- **Mobile-Responsive Experience** — Adaptive navigation drawers, bottom-sheet style controls, and a persistent mobile editor tab bar (`Edit`, `Preview`, `ATS`).
- **Admin Pro Approval Console** — Built-in `/admin` dashboard to review, approve, grant, reject, or revoke free Pro access requests.

---

## Plans & Quotas

ICRAFTCV is **100% free ($0)** with no billing or payment collection. Free accounts include full access to every template and editor feature:

| Feature | Free (`$0`) | Pro (`$0` • Admin Approved) |
| :--- | :--- | :--- |
| **Active Resumes & Duplicates** | Up to **10** resumes | Unlimited |
| **Templates** | All 3 (**Standard**, **Modern**, **Compact**) | All 3 (**Standard**, **Modern**, **Compact**) |
| **AI Assistant Uses** | **15** / UTC calendar month | Unlimited |
| **PDF Print-Dialog Opens** | **Unlimited** (US Letter & A4) | **Unlimited** (US Letter & A4) |
| **Downgrade Preservation** | Top 10 most recently updated stay editable; extras preserved read-only | — |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.5` (App Router, Turbopack, Cache Components, Partial Prefetching) |
| **UI & Styling** | React `19.3`, TypeScript `5`, Tailwind CSS `4.3` |
| **Database & ORM** | Neon Postgres (`pg`), Drizzle ORM (`drizzle-orm`, `drizzle-kit`) |
| **Authentication** | Neon Auth (`@neon/auth` — Email/Password & Google OAuth) |
| **Realtime Sync** | Neon Realtime (`@neon/realtime`, `@neon/realtime-drizzle`, `@neon/realtime-react`) |
| **AI & ATS Backend** | Neon Functions (`@neon/functions`), Hono `4`, `jose` (JWKS JWT verification), Google Gemini (`@google/genai`) |
| **Validation** | Zod `4` |

---

## Architecture Overview

```mermaid
flowchart TB
    Browser["Browser (Next.js 16 App Router + React 19)"]
    Proxy["proxy.ts (Neon Auth Route Protection)"]
    AppAPI["Next.js Route Handlers (/api/*)"]
    NeonAuth["Neon Auth (Managed Better Auth + JWKS)"]
    NeonDB["Neon Postgres (user_profiles, resumes, usage_events)"]
    NeonRT["Neon Realtime (Sealed Live Queries)"]
    Fn["Neon Function: functions/assistant (Hono + JWT Verify)"]
    Gemini["Google Gemini API (@google/genai)"]

    Browser --> Proxy
    Proxy --> AppAPI
    AppAPI --> NeonAuth
    AppAPI --> NeonDB
    AppAPI --> NeonRT
    Browser <--> NeonRT
    Browser -- "Short-lived Bearer JWT" --> Fn
    Fn --> NeonAuth
    Fn --> NeonDB
    Fn --> Gemini
```

### Project Structure

```text
├── app/
│   ├── (app)/                  # Authenticated workspace shell (dashboard, editor, settings, admin)
│   ├── (auth)/                 # Sign-in and sign-up pages
│   ├── (legal)/                # Privacy Policy and Terms of Service
│   ├── api/                    # Next.js route handlers (resumes, profile, pro-request, admin, realtime seal, print usage)
│   ├── globals.css             # Tailwind v4 theme tokens, print styles, animations
│   ├── layout.tsx              # Root layout, fonts, metadata, viewport
│   └── page.tsx                # Marketing landing page
├── components/
│   ├── admin/                  # Admin Pro-approval console UI
│   ├── app/                    # Workspace navbar, icons, upgrade modal, skeletons
│   ├── dashboard/              # Resume cards, create/duplicate modals, usage meter
│   ├── editor/                 # Split-screen editor, toolbar, forms, scaled preview, ATS panel, AI modal
│   ├── landing/                # Editorial landing page sections & interactive ATS showcase
│   ├── providers/              # Neon Realtime provider wrapper
│   └── settings/               # Account profile, plan details, delete workspace flow
├── drizzle/                    # SQL migrations generated by drizzle-kit
├── functions/
│   └── assistant/index.ts      # Hono Neon Function for Gemini AI & ATS audit endpoints
├── lib/
│   ├── ai/                     # Gemini Interactions API client & sample job descriptions
│   ├── ats/                    # Deterministic 0–100 ATS scorer & action-verb dictionaries
│   ├── auth/                   # Neon Auth server/client helpers & admin resolution
│   ├── config/app.ts           # Centralized app branding, routes, and plan limits
│   ├── db/                     # Postgres pool, Drizzle schema, mappers, admin queries
│   ├── realtime/               # Sealed Neon Realtime query definitions
│   ├── store/workspace.tsx     # Client workspace state & optimistic/realtime sync
│   ├── templates/              # Template tokens, paper dimensions, safe link parser
│   ├── types/resume.ts         # Shared TypeScript interfaces & starter content
│   └── validation/resume.ts    # Strict Zod schemas & character limits
├── neon.ts                     # Neon project config (Auth, Realtime, Assistant Function)
├── next.config.ts              # Next.js 16 config (Cache Components, Turbopack Tailwind)
└── proxy.ts                    # Root auth middleware
```

---

## Getting Started

### Prerequisites

- **Node.js** `20+` and **npm**
- A **Neon** project with **Neon Auth**, **Neon Realtime**, and **Neon Functions** enabled (see [`neon.ts`](./neon.ts))
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone and Install

```bash
git clone https://github.com/Sagun4/Resume-Builder.git
cd Resume-Builder
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

If you use the Neon CLI, you can pull Neon-managed variables directly and then add `GEMINI_API_KEY` and optional `ADMIN_EMAILS`:

```bash
npx neon env pull
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical app URL (e.g., `http://localhost:3000` locally or `https://icraftcv.vercel.app` in production) |
| `DATABASE_URL` | Yes | Pooled Neon Postgres connection string |
| `DATABASE_URL_UNPOOLED` | Yes | Direct Neon Postgres connection string for Drizzle migrations |
| `NEON_AUTH_BASE_URL` | Yes | Neon Auth base URL |
| `NEON_AUTH_JWKS_URL` | Recommended | Neon Auth JWKS endpoint (defaults to `${NEON_AUTH_BASE_URL}/.well-known/jwks.json`) |
| `NEON_AUTH_COOKIE_SECRET` | Yes | 32+ byte secret for signing auth cookies (`openssl rand -base64 32`) |
| `NEON_REALTIME_URL` | Yes | Neon Realtime endpoint URL |
| `NEXT_PUBLIC_NEON_REALTIME_URL` | Optional | Client-visible fallback for Neon Realtime URL |
| `NEON_REALTIME_SECRET` | Yes | Secret for server-side Neon Realtime query sealing |
| `NEON_BRANCH` / `NEON_BRANCH_ID` | Yes | Active Neon branch metadata (populated by Neon) |
| `NEON_FUNCTION_HOST_SUFFIX` | Yes | Host suffix used by `@neon/env` (`functionBaseUrl("assistant")`) |
| `GEMINI_API_KEY` | Yes | Google Gemini API key used by `functions/assistant/index.ts` |
| `GEMINI_MODEL` | Optional | Gemini model override (defaults to `gemini-3.5-flash-lite`) |
| `ADMIN_EMAILS` | Optional | Comma-separated emails granted access to `/admin` |

### 3. Run Database Migrations

```bash
npm run db:migrate
```

This creates the `user_profiles`, `resumes`, and `usage_events` tables defined in [`lib/db/schema.ts`](./lib/db/schema.ts).

### 4. Start Local Development Servers

Run the Neon Function locally (for AI bullet/summary/keyword endpoints) alongside the Next.js app:

```bash
# Terminal 1 — Neon Function dev server
npx neon dev

# Terminal 2 — Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production Next.js bundle |
| `npm run start` | Start the production Next.js server |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run db:generate` | Generate a new Drizzle SQL migration from schema changes |
| `npm run db:migrate` | Apply pending Drizzle migrations to Postgres |
| `npm run db:studio` | Open Drizzle Studio to inspect database tables |

---

## Deployment

### 1. Deploy the Neon Assistant Function

Deploy `functions/assistant/index.ts` and sync `neon.ts` settings to your Neon branch:

```bash
npx neon deploy --env .env.local
```

### 2. Deploy the Next.js App (Vercel)

1. Import this repository in [Vercel](https://vercel.com/new).
2. Add all environment variables from `.env.example` (pointing `NEXT_PUBLIC_APP_URL` to your production URL).
3. Ensure your Google OAuth redirect URI (if using Google Sign-In) is configured in Neon Auth for your production domain.
4. Deploy!

---

## Contributing & Security

- Contributions are welcome — please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) before opening a pull request.
- To report a security issue responsibly, see [`SECURITY.md`](./SECURITY.md).

## License

This project is licensed under the **MIT License** — see [`LICENSE`](./LICENSE) for details.
