# DevBlueprint technical design · proposal

One Next.js application serves a private, single-owner workspace per signed-in user. One PostgreSQL database stores projects. Only the app server contacts the configured hosted provider. This design describes DevBlueprint itself. Generating full database designs or API contracts for users remains outside [scope](SCOPE.md).

## Stack assessment

| Choice | Why use it here | Simpler alternative or cost |
|---|---|---|
| Next.js App Router, Node runtime, strict TypeScript | One deployable app shares contracts and keeps credentials server-side | A client-only SPA still needs a trusted server for ownership checks and paid calls. Separate services add deployment work. |
| Tailwind CSS with selected shadcn/ui controls | Reuse the same forms, dialogs and status labels across stages | Use native controls first. Skip a full component suite, rich editor and graph package. |
| Managed PostgreSQL with Prisma | Durable hosted projects, migrations and conditional updates | SQLite is simpler on a single persistent disk. Prefer it only for a local-only demo. Prisma adds tooling but avoids hand-written database access throughout the app. |
| Zod and the approved provider SDK (prefer Google Gen AI) | Share runtime validation between inputs, stored documents and model drafts | TypeScript alone cannot check external JSON. Skip orchestration libraries. |
| Supabase Auth with managed PostgreSQL | One account for identity and database operations | Manual pilot onboarding avoids a separate identity vendor and email infrastructure. |
| One ZIP library (fflate) and Node built-ins for content digests | Seven small in-memory entries per request | Avoid object storage and worker processes. Limit payload sizes. |

Use one Render Node service near Supabase with a small shared connection pool. See [pilot operating decisions](PILOT.md) for runtime limits and cost controls. Keep database credentials, provider secrets and model configuration server-only. No Redis, queue, vector database, global state framework or separate API service. Confirm host limits, versions and costs before installation.

## Boundaries and proposed folders

| Location | Responsibility |
|---|---|
| src/app | Pages, layouts and thin api route handlers. Authenticate, parse [requests](API.md), call one operation and map errors. |
| src/components/ui | Shared accessible controls and feedback. Keep stage-specific forms beside their pages. |
| src/modules/blueprint | [Schemas](DATA.md), review transitions, task graph validation and readiness checks. Pure functions with no network or database access. |
| src/modules/projects | Owner-scoped reads, mutation coordination, revision checks and persistence. |
| src/modules/generation | Stage prompts, one provider client and conversion into validated drafts. |
| src/modules/exports | Deterministic renderers, manifest comparison, archive assembly and receipt updates. |
| src/server | Database client, session check, configuration, usage limits and sanitized diagnostics. |
| prisma and tests | Future schema and migrations, fixtures, integration tests and browser journeys. |

Server pages read through the project module directly. Interactive forms use same-origin handlers for writes. Project operations coordinate pure blueprint rules, generation and rendering. Only server modules access secrets. Reuse the same readiness calculation for controls, previews and download enforcement.

## Pages and workflow

- **/sign-in and /projects** provide sign-in, a project list, last edit time, and a new-project form for name and idea. Open the selected project by ID.
- **/projects/[id]/brief** shows saved idea, editable goal, clarification cards and an answer or defer action. Show the exact outgoing fields and provider disclosure before each generation request.
- **/projects/[id]/requirements** presents editable behavior cards with stable IDs, rationale, draft comparison and explicit accept or reject actions.
- **/projects/[id]/architecture** groups stack and reasons, module responsibilities, folder tree and flow steps. Compare with accepted values, edit, reject or approve together.
- **/projects/[id]/tasks** combines a task editor, requirement picker, prerequisite selector, checks, coverage summary and self-reported status. Show graph errors beside affected IDs. Confirm the list after revisions.
- **/projects/[id]/exports** lists seven files and ZIP with freshness badges. Show escaped plain-text previews, review blockers linked to their forms and separate download actions.

Use a shared project header, stage navigation and save indicator. Persist drafts on explicit Save. Warn before leaving dirty forms and disable generation and download until saved. On failure keep local inputs, announce the problem and offer retry. On conflict let the user copy edits before reloading. Reset local state on project switch. Use native labels, keyboard navigation, visible focus, live status text and a focusable error summary.

## Generation

Prefer Gemini after [eligibility checks](PILOT.md). For Gemini use [structured JSON output](https://ai.google.dev/gemini-api/docs/structured-output). For a future P1 OpenAI integration use the [Responses API](https://developers.openai.com/api/docs/quickstart) with [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs). Each request is user-triggered and independent. Show the exact input projection, discourage secrets, and send no account data, previous chats or other projects.

| Stage | Saved inputs | Strict output |
|---|---|---|
| questions | Idea and goal | Up to five distinct question texts |
| requirements | Idea, goal and answered pairs after all questions are answered or deferred | List of behaviors with nullable reasons. Omit deferred answers. |
| architecture | Nonempty accepted requirement IDs and behaviors | Architecture object defined in the data model |
| tasks | Accepted requirement IDs and behaviors plus current approved architecture | Tasks with local keys, titles, requirement IDs, checks and prerequisite keys |

Use fixed instructions, delimit project content as untrusted data, disable tools, request only the stage shape and forbid invented decisions. Require all output keys, explicit nullable fields and no extras. Parse with Zod, then enforce size, reference, uniqueness, coverage and graph rules. Save generated questions as pending, one ID each. Start new tasks at todo. Map local keys to new server IDs only after validation. A valid shape cannot establish factual accuracy. Only a user can approve content.

Read a saved revision, call the model outside transactions and conditionally save only valid drafts at that revision. Keep existing accepted items. Generate questions, requirements and tasks only while the respective list is empty, then edit manually. Require confirmed goal before generation. Validate proposed tasks against the full approval rules before saving any generated batch. Allow users to skip clarification with an empty list. Require explicit dismissal of pending drafts before retry. Allow new architecture proposals alongside the approved version. No automatic merges, selective regeneration or silent retries.

Use a 30-second provider deadline and no automatic retries. Apply the [pilot model, input, output and usage limits](PILOT.md). Collect stage, latency, token counts and outcome without raw content. Keep manually entered drafts and exports available when AI is disabled.

## Authentication and safety

Follow [Next.js authorization guidance](https://nextjs.org/docs/app/guides/authentication) and [Supabase server session checks](https://supabase.com/docs/guides/auth/server-side/nextjs). Use provider-managed sessions over HTTPS. Verify identity on every private page, handler and server operation. Scope every project read and write by session subject and project ID. Return the same 404 for missing and foreign projects. Disable shared caching of private data.

Require same-origin JSON mutations with an exact configured [Origin check](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), no cross-origin access and no GET mutations. Reject unknown fields and oversized bodies. Render text without raw HTML, escape Markdown control characters in user fields and use fixed archive paths. Treat exported instructions as reviewable data. Never execute model output.

For Gemini disclose unpaid data use before sending. For a future OpenAI integration use store=false and explain [provider data handling](https://developers.openai.com/api/docs/guides/your-data) before sending. This does not guarantee zero retention. Keep logs free of project content, cookies, credentials and raw provider errors. Use fictional pilot projects and follow the [retention procedure](PILOT.md).

## MVP simplifications after review

Keep the module names as code boundaries inside one app. Expose one internal generate(stage, input, outputSchema) operation. Keep SDK types, schema translation and provider errors inside one client. Return draft data and usage to shared validation. P1 can add an OpenAI client and [account routing](CONNECTIONS.md) without changing stored blueprints, review rules or exports. Use one server session helper. Skip generic provider interfaces, separate stage controllers and a second database client for project CRUD. Use plain text previews and native inputs, adding shadcn/ui controls only where needed. Keep tests focused on pure rules, owner-scoped writes and the critical browser journey.

Store the eight receipts on the project row. Retain the confirmation request because recording success before receiving bytes would violate F9. Retain revision checks and transactional quotas because stale writes and duplicate paid calls remain possible for a single owner. Use the Supabase dashboard for manual pilot administration, with no application admin console.
