# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **ICRAFTCV** (such as an authentication bypass, authorization flaw, cross-user data leak, XSS/injection vector, or quota bypass), please report it privately rather than opening a public GitHub issue.

You can report vulnerabilities by:
- Opening a **Private Security Advisory** under the repository's **Security** tab on GitHub, or
- Emailing **sagunpaudel12@gmail.com** with the subject `[ICRAFTCV Security] <short summary>`.

Please include:
- A description of the vulnerability and its potential impact
- Steps to reproduce or a proof-of-concept
- Affected routes, files, or endpoints (if known)

We will acknowledge receipt promptly and work to investigate and resolve confirmed issues before any public disclosure.

## Security Architecture Highlights

- **Per-user data isolation:** All resume, profile, and usage endpoints verify the authenticated Neon Auth session and scope database queries to the caller's user ID.
- **Cryptographic realtime sealing:** Neon Realtime subscriptions are sealed server-side per authenticated user in `app/api/realtime/seal/route.ts`.
- **Short-lived JWT verification:** Requests to the `functions/assistant` serverless function verify EdDSA bearer JWTs against the Neon Auth remote JWKS.
- **Input validation & atomic quotas:** Request bodies are validated with Zod (`lib/validation/resume.ts`), and quota checks execute inside row-locked PostgreSQL transactions.
- **Encrypted Postgres connections:** Database pools enforce `sslmode=verify-full`.
