# S043 · First-time user audit request

> Read docs/PROGRESS.md, docs/SCOPE.md, docs/DECISIONS.md, docs/REQUIREMENTS.md, docs/PILOT.md, and evidence/README.md. Stay within the current approved IMPLEMENT phase. Do not edit application code or commit/push.
>
> Run a production-style first-time user audit across the entire app:
> 1. Route inventory & judge/user route gaps: List every page and API route in src/app/ (including /, /sign-in, /sign-up, /forgot-password, /reset-password, /projects, /projects/[id]/*, /projects/settings/connections, and /api/*). For each one, state whether it is complete for a first-time user or judge, and explicitly list which routes should be added, renamed, or changed (for example: /auth/callback or email-link landing handling, /sign-out or post-logout behavior, /projects/[id] index handling if missing, or project delete/archive if approved).
> 2. First-time user & edge-case verification: Run npm run check and browser/integration checks (in an isolated context, no prior cookies) for:
>    - Unauthenticated visit to / and /projects -> redirect/guard behavior and HTTP 401 on /api/projects.
>    - /sign-up (open vs closed registration, duplicate/weak password, resend confirmation, invalid/expired confirmation link).
>    - /forgot-password and /reset-password (generic response, invalid/expired link, recovery cookie isolation, password update, old password rejected).
>    - Sign-out -> redirect and HTTP 401 on subsequent /api/projects calls.
>    - Full project lifecycle (create, brief, requirements, architecture, tasks, generate stub, exports, freshness, reload).
>    - 1280px and 375px layout overflow, loading/empty/error states, and Retry recovery.
> 3. Output the AGENTS.md parity table, exact commands/results, any Docker/DB/email/Gemini blockers that prevented full live verification, and a prioritized "Add / Change Before Judge Demo" list.
