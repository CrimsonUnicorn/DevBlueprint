# Product and architecture decision log

Record dated human approval or rejection and supporting evidence when a decision changes. Preserve superseded entries. Technical proposals await approval. Earlier entries retain their status at the time of recording.

| ID | Recommendation | Alternative and trade-off | Status |
|---|---|---|---|
| D001 | Focus on solo agent users including students | Teams broaden reach but add coordination needs | Pending |
| D002 | Connect reviewed requirements to tasks and context | A generator alone is simpler but loses the handoff focus | Pending |
| D003 | Start with raw ideas | Existing projects offer richer context but require ingestion | Pending |
| D004 | Defer repository analysis | Early import adds privacy, size and accuracy risks | Pending |
| D005 | Use acceptance criteria and human status updates | Automated checks offer stronger evidence but require safe execution | Pending |
| D006 | Export Markdown including AGENTS.md guidance | Direct integration reduces copying but requires permissions | Refined by D009 |
| D007 | Defer technology selection | Early commitment may speed setup but lock in unnecessary infrastructure | Pending |
| D008 | Require explicit human approval between phases | Automatic progression removes review opportunities | Required by [original brief](../evidence/prompts/001-problem-discovery.md) |

The proposed stack includes Next.js, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod, React Flow and the OpenAI API. Evaluate simpler alternatives after scope approval. React Flow remains optional even for P1 visualization.

Open questions include what project data may leave the workspace, acceptable generation cost and latency, and which event submission and evidence requirements apply.

## Phase authorization

2026-12-24 — The user [authorized starting DEFINE](../evidence/prompts/002-define.md) in response to the Phase 1 proposal covering requirements, journeys, acceptance, validation and demo goals. At that point D001–D007 remained pending and authorization covered DEFINE only.

## 2026-12-24 · DEFINE revision

The [user review](../evidence/prompts/003-scope-review.md) supports the overall direction and requests these changes before final approval. These concern the product users will build blueprints with. DevBlueprint's own stack remains undecided.

| ID | Direction and trade-off | Status |
|---|---|---|
| D009 | Replace the single-file default with seven previewable documents, individual downloads and ZIP. More consistency checks, easier selective reuse. Combined export optional. | Requested. Exact set and P2 placement of combined export proposed |
| D010 | Move editable basic architecture to P0. Adds review time. Exclude detailed database design, API contracts, advanced repository analysis and automated verification. | Requested |
| D011 | Move direct task flags and dependency visualization to P1. Preserve status and task content. P0 relies on manual review. | Requested |
| D012 | Track export freshness. Per-file and ZIP content comparisons reduce false alarms but require more checks than one project-wide indicator. | Tracking requested. P0 and comparison rules proposed |
| D013 | Measure a five-minute median as a stretch goal while retaining the unaided completion target. | Proposed pending pilot feedback |

## 2026-12-24 · DESIGN authorization

The [user approved revised scope and authorized DESIGN](../evidence/prompts/005-design.md). This accepts D001–D006 and D009–D013 as revised in scope. D007's deferral ends with evaluation. Technical choices remain proposals. Implementation is explicitly excluded.

## DESIGN proposals · pending human approval

| ID | Proposal | Trade-off |
|---|---|---|
| D014 | One Next.js Node app with strict TypeScript, Tailwind and selective shadcn/ui | Shared code and deployment. Long generation requests depend on host limits. |
| D015 | Managed PostgreSQL, Prisma and one versioned JSONB blueprint per project | Atomic review state. Application enforces embedded links and coarse revisions can conflict. |
| D016 | Clerk hosted identity, private owner-only projects | Avoid local credentials. Adds account setup and provider dependency. |
| D017 | OpenAI Responses, Zod, manual stage calls and usage caps | Human control costs extra clicks. Confirm model, budget, data handling and limits before live use. |
| D018 | Deterministic Markdown, fflate ZIP and browser-confirmed receipts | Precise per-file comparisons. Browser cannot establish local disk state. |
| D019 | Explicit saves, initial collection generation and whole-list task review | Fewer merge cases. Revision requires manual reconciliation. |

See [architecture](ARCHITECTURE.md), [data rules](DATA.md), [API](API.md) and [testing](TESTING.md) for details. See D020–D024 below for revised operating recommendations.

## 2026-12-24 · DESIGN review

The [user endorsed the overall approach](../evidence/prompts/006-pilot-design.md) and requested concrete recommendations before advancing. The following entries supersede earlier open options. See [pilot details and sources](PILOT.md). Approval of spending, provisioning and the next phase remains pending.

| ID | Recommended default | Trade-off |
|---|---|---|
| D020 | Render Free and Supabase Free for D014–D015 | Cold starts and possible database pauses. Rehearse before demos. Paid hosting requires separate approval. |
| D021 | Replace D016 Clerk with Supabase Auth. Five invited testers plus developer. | One fewer vendor. Manual account provisioning and revocation are practical at this size. |
| D022 | D017 uses GPT-5.4 mini, $5 usage allowance, 160 generations overall and 12 per user per day. | Shorter prompts and manual edits may be needed at limits. |
| D023 | Fictional projects, 30-day pilot, manual removal within 48 hours of verified request or pilot close. | No automated recovery or control over provider retention. |
| D024 | Retain D018 confirmation and D019 explicit editing. Embed export receipts, reuse native inputs and avoid generic adapters. | Less schema and UI work. Keep row locking and validation. |

## D025 · 2026-12-24 · Proposed AI connections page

[Settings → AI connections](CONNECTIONS.md) would let users select a supported provider. Recommend P1 to protect the core journey. Key ownership and release priority are pending. D022 remains the baseline estimate.

### D025 clarification · 2026-12-24

[User clarification](../evidence/prompts/008-provider-choice.md) establishes independent provider selection per user. Propose persistence across sessions and projects. Key ownership and priority remain separate decisions.

## D026 · 2026-12-24 · BYOK

[User direction](../evidence/prompts/009-byok.md) requires user-owned credentials outside DevBlueprint servers. Cookies conflict with that goal. [Transport choice](CONNECTIONS.md) remains open. Suspend D022 and the hosted AI flow for BYOK pending review.

## D027 · 2026-12-24 · Hosted AI approved for hackathon

The [user accepted the hosted recommendation](../evidence/prompts/010-hosted-ai.md). This supersedes D025's proposed P1 placement and D026's BYOK requirement for the MVP. Restore D022 as the proposed OpenAI budget. Support Gemini and OpenAI through developer-managed keys, subject to eligibility and funding. Each account chooses independently. Private BYOK via a local connector is deferred beyond the hackathon. Approval covers design, without authorizing purchases, provisioning or phase advancement.

## D028 · 2026-12-24 · PLAN authorized

The [user authorized Phase 3](../evidence/prompts/011-plan.md) under the existing scope. Planning only. No implementation, provider setup, spending or publication authorized.

## D029 · 2026-12-24 · Delivery sequence proposed

Use one fixture-based review journey before live AI to isolate workflow defects and avoid spending quota during routine tests. Schedule the two providers sequentially for one developer. Reserve two contingency days and five validation days. Actual deadline, focused days available, service access and financial approval remain unconfirmed.

## D030 · 2026-12-24 · Single-provider P0 approved

[User approval](../evidence/prompts/012-provider-scope.md) supersedes D027's dual-provider release requirement and D029's schedule. Require one hosted integration for all four stages. Prefer free-tier Gemini subject to event rules, data terms and usable quota. No official contest permission was verified. Seek approval for a replacement and any spending if blocked. D022 is only a historical OpenAI estimate.

Move F12, Connections and the second provider to P1. Keep BYOK after the hackathon. Reserve all three recovered days for overruns, increasing contingency from two to five days. This reduces integration and release risk while accepting that a provider outage temporarily stops generation. Manual editing and export remain available.

## D031 · 2026-12-24 · IMPLEMENT authorized

[User approval](../evidence/prompts/013-implementation.md) covers the revised plan, five documentation commits and push, then Phase 4 starting with T01. Verified clean main at e7083fe before entering implementation. Later commits, spending, provisioning and external outreach require separate authorization.

## D032 · Optional personal AI approved

[S035](../evidence/SESSION_LOG.md#s035) records approval to implement a feature-flagged local connector for temporary personal keys. This updates D030's deferral of personal keys for this optional workflow. App-managed Gemini remains the default and the single P0 provider. F12's account-wide hosted provider preference remains P1.

## D033 · Self-service account pages approved

[User requested implementation](../evidence/prompts/039-account-access.md) of sign-up, forgotten-password requests and password reset within IMPLEMENT. Use the existing Supabase Auth integration. Each deployment controls registration through its Supabase settings. The private pilot can keep registration disabled.
