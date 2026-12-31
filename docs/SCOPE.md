# Approved MVP scope · 2026-12-24

One developer, roughly 30 days. Aim for a complete new-project workflow. Only P0 counts toward the approved hackathon MVP. See [acceptance criteria](REQUIREMENTS.md) and [validation](VALIDATION.md).

## P0 · required
- One hosted provider for all four stages, developer-managed credentials, recipient disclosure and usage limits. Prefer Gemini after [eligibility checks](PILOT.md).

- Save, reopen and edit projects. Clarify ideas and review structured requirements.
- Generate an editable architecture overview with stack rationale, modules and responsibilities, folder structure and basic data flow. Keep it text-only and human-approved.
- Generate linked tasks with prerequisites and observable checks. Track status manually and preserve work after requirement edits.
- Preview and download seven Markdown documents individually or together as a ZIP. Show export freshness for each document and the bundle.

## P1 · after P0

- Second hosted provider (OpenAI if Gemini is primary), [Connections](CONNECTIONS.md) and per-account selection (F12).

- Flag directly linked tasks for review when accepted requirements change. Preserve content and progress.
- Visualize existing task dependencies in a read-only view.

## P2 · optional stretch

Combined single-file handoff, decision history, selective regeneration, manual evidence attachments and limited public repository summaries. Defer these beyond the 30-day commitment.

## Separately approved additions

[Account access](PILOT.md#self-service-account-pages) includes sign-up, email confirmation and password recovery through Supabase. Registration is controlled per deployment.

[Temporary personal AI connections](CONNECTIONS.md#optional-personal-connections) let users run a local connector with their own keys when a deployment enables the feature. App-managed Gemini remains the default and the sole P0 generation provider. The account-wide hosted provider preference in F12 remains P1.

## Excluded

Advanced repository analysis, private repository access, detailed database designs and API contracts for generated projects, automated implementation verification, untrusted code execution, repository writes, autonomous coding, real-time collaboration, enterprise permissions and billing.

## Feasibility estimate

[D030](DECISIONS.md#d030--2026-12-24--single-provider-p0-approved) superseded the earlier two-provider schedule in [D029](DECISIONS.md#d029--2026-12-24--delivery-sequence-proposed). The current [Phase 3 schedule](PLAN.md) allows 20 focused days for development and integration, five for contingency and five for validation and delivery. The 30-day target depends on actual available workdays, access and timely approvals.

## Proposed success measures

- Five example projects round-trip with edits intact, complete task coverage, correct downloads and freshness transitions.
- Four of five pilot users finish unaided. Measure the original five-minute median as a stretch target because architecture review adds reading time.
- Three consecutive demos without repair. Index every substantive Codex session with its prompt, artifacts and checks.
