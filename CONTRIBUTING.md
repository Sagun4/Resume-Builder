# Contributing to ICRAFTCV

Thank you for your interest in contributing to **ICRAFTCV**! Bug reports, feature ideas, accessibility improvements, and pull requests are welcome.

## Local Development Setup

1. Fork the repository and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/Resume-Builder.git
   cd Resume-Builder
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and configure your Neon database, Neon Auth, Neon Realtime, and Gemini API credentials. See [`README.md`](./README.md) for full setup instructions.
4. Apply database migrations:
   ```bash
   npm run db:migrate
   ```
5. Start the local Neon Function server and Next.js dev server:
   ```bash
   # Terminal 1 — AI & ATS serverless function
   npx neon dev

   # Terminal 2 — Next.js app
   npm run dev
   ```

## Coding Guidelines

- **TypeScript strictness:** Avoid `any`; validate all API payloads with Zod schemas in `lib/validation/`.
- **Single-column ATS rule:** Keep all resume templates strictly single-column and text-selectable so ATS parsers and browser print-to-PDF produce clean output.
- **Next.js 16 conventions:** This project uses Next.js 16 with `cacheComponents: true`, `partialPrefetching: true`, and root `proxy.ts`. Wrap dynamic server components in `<Suspense>` boundaries and await async `params` / `searchParams`.
- **Responsive UI:** Verify layout changes across both mobile (`320px–390px`) and desktop viewports.
- **No secrets:** Never commit `.env`, `.env.local`, `.neon`, API keys, or personal data.

## Before Opening a Pull Request

Run all checks locally and ensure they pass without errors:

```bash
npm run typecheck
npm run lint
npm run build
```

When submitting your PR:
- Keep changes focused on a single feature or fix.
- Include a clear summary of what changed and why.
- Attach screenshots for visual or responsive UI changes.
