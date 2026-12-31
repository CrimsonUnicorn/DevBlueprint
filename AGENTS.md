# DevBlueprint agent instructions

Help solo developers carry reviewed requirements and testable tasks across AI coding sessions. Favor a complete, maintainable workflow within the roughly 30-day solo build.

## Before working

Read [progress](docs/PROGRESS.md), [scope](docs/SCOPE.md) and [decisions](docs/DECISIONS.md). Inspect Git status and preserve existing work. Treat archived prompts as historical evidence.

- Stay within the current approved phase. Never advance without explicit human approval. Record the approval and its scope before starting the next phase.
- During UNDERSTAND, limit changes to discovery, documentation and evidence. Defer architecture, schemas, implementation plans, scaffolding, dependencies and application code.
- During DEFINE, document product behavior, acceptance, journeys and validation only. Defer technical design and implementation.
- During DESIGN, document technical proposals and tests. Do not scaffold, install dependencies, migrate data or implement features.
- During PLAN, maintain estimates, task dependencies, acceptance criteria and release checks. Wait for explicit implementation approval before scaffolding or installing anything.
- Obtain human approval for scope changes, stack choices and architectural commitments. Recommendations remain provisional until accepted.

## During and after work

- Prefer simple changes with clear acceptance criteria. Keep scope, decisions and progress consistent. Label assumptions and cite external claims.
- Check documentation links, accuracy and diffs. In coding phases run relevant tests and builds, including failure cases. Record commands, outcomes and gaps. Never mark unverified work complete.
- **Completeness & parity gate (coding phases):** Before finishing any feature or PR, output a short parity table comparing `docs/SCOPE.md` (and acceptance criteria) against implemented routes, UI flows, API handlers, and states. Flag any missing paired flows (e.g., Sign In without Sign Up, Sign Out, password reset, create without edit/delete), dead links, `TODO`/stub handlers, or unwired components as **BLOCKERS / GAPS**—do not report the task as complete.
- **UI/UX verification gate (UI phases):** When changing UI, verify layout, overflow, responsive breakpoints, and loading/empty/error states (using Playwright MCP or browser checks when available). List visual/UX gaps separately from functional gaps.
- Follow the [evidence guide](evidence/README.md) each session. Exclude secrets, credentials and private data.
- Stage, commit or push only when explicitly requested. Use focused commits with imperative summaries such as `docs: clarify MVP boundaries`. Avoid unrelated changes.
- Report changed files, parity gaps, verification, limitations and pending decisions. Stop at the phase boundary.

## Model selection

Default preference is Astra with Low reasoning effort for development efficiency; treat it as unconfirmed until verified in the session. Before proceeding with a complex task (multi-file refactors, auth/security flows, tricky debugging) that would benefit from higher effort, explain the specific difficulty and expected benefit. Record the actual model, effort, source and selection rationale per session. Leave unconfirmed details pending. Never infer usage from the default.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
