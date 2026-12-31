# Evidence index

## S001 · UNDERSTAND · 2026-12-24

- [Prompt](prompts/001-problem-discovery.md) and [session verification](SESSION_LOG.md#s001)
- [Overview](../README.md) and [agent rules](../AGENTS.md)
- [Problem](../docs/PROBLEM.md), [research](../docs/RESEARCH.md), [scope](../docs/SCOPE.md), [progress](../docs/PROGRESS.md) and [decisions](../docs/DECISIONS.md)
- [Evidence guide](README.md), [model template](MODEL_SELECTION.md) and this index

## S002 · DEFINE · 2026-12-24

- [Authorization](prompts/002-define.md), [session checks](SESSION_LOG.md#s002) and [model record](MODEL_SELECTION.md#s002)
- [Requirements](../docs/REQUIREMENTS.md), [validation](../docs/VALIDATION.md), [progress](../docs/PROGRESS.md) and [decision log](../docs/DECISIONS.md)

## S003 · DEFINE revision · 2026-12-24

- [Prompt](prompts/003-scope-review.md), [checks](SESSION_LOG.md#s003) and [model record](MODEL_SELECTION.md#s003)
- [Scope](../docs/SCOPE.md), [requirements](../docs/REQUIREMENTS.md), [validation](../docs/VALIDATION.md), [decisions](../docs/DECISIONS.md) and [progress](../docs/PROGRESS.md)

## S004 · DEFINE · 2026-12-24

- [Prompt](prompts/004-model-preference.md), [session checks](SESSION_LOG.md#s004), [selection rationale](MODEL_SELECTION.md#s004) and [agent instructions](../AGENTS.md)

## S005 · DESIGN · 2026-12-24

- [Authorization and prompt](prompts/005-design.md), [model record](MODEL_SELECTION.md#s005) and [verification](SESSION_LOG.md#s005)
- [Architecture](../docs/ARCHITECTURE.md), [data](../docs/DATA.md), [API](../docs/API.md), [tests](../docs/TESTING.md), [decisions](../docs/DECISIONS.md) and [progress](../docs/PROGRESS.md)

## S006 · DESIGN review · 2026-12-24

- [Prompt](prompts/006-pilot-design.md), [session checks](SESSION_LOG.md#s006) and [model record](MODEL_SELECTION.md#s006)
- [Pilot](../docs/PILOT.md), [design](../docs/ARCHITECTURE.md), [decisions](../docs/DECISIONS.md) and [progress](../docs/PROGRESS.md)

## S007 · DESIGN · 2026-12-24

- [Prompt](prompts/007-connections.md), [session](SESSION_LOG.md#s007), [model record](MODEL_SELECTION.md#s007) and [proposal](../docs/CONNECTIONS.md)

## S008 · DESIGN · 2026-12-24

- [Prompt](prompts/008-provider-choice.md), [session](SESSION_LOG.md#s008), [model record](MODEL_SELECTION.md#s008) and [account preference](../docs/CONNECTIONS.md)

## S009 · DESIGN · 2026-12-24

[Prompt](prompts/009-byok.md), [session](SESSION_LOG.md#s009), [model](MODEL_SELECTION.md#s009), [BYOK boundary](../docs/CONNECTIONS.md)

## S010 · DESIGN · 2026-12-24

[Approval](prompts/010-hosted-ai.md), [session](SESSION_LOG.md#s010), [model](MODEL_SELECTION.md#s010), [connections](../docs/CONNECTIONS.md) and [decision](../docs/DECISIONS.md)

## S011 · PLAN · 2026-12-24

- [Instructions](prompts/011-plan.md), [session checks](SESSION_LOG.md#s011), [model record](MODEL_SELECTION.md#s011)
- [Delivery plan](../docs/PLAN.md), [tasks](../docs/TASKS.md), [decisions](../docs/DECISIONS.md) and [progress](../docs/PROGRESS.md)

## S012 · PLAN revision · 2026-12-24

[Prompt](prompts/012-provider-scope.md), [session](SESSION_LOG.md#s012), [model record](MODEL_SELECTION.md#s012), [scope](../docs/SCOPE.md), [schedule](../docs/PLAN.md) and [tasks](../docs/TASKS.md)

## S013 · IMPLEMENT · 2026-12-24

- [Authorization](prompts/013-implementation.md), [verification](SESSION_LOG.md#s013), [model record](MODEL_SELECTION.md#s013)
- [T01](../docs/TASKS.md), [progress](../docs/PROGRESS.md), [project setup](../README.md), [test](../tests/home.test.tsx)

## S014 · IMPLEMENT · 2026-12-24

- [Request](prompts/014-persistence.md), [session](SESSION_LOG.md#s014), [model record](MODEL_SELECTION.md#s014)
- [T02](../docs/TASKS.md), [storage model](../prisma/schema.prisma), [migration](../prisma/migrations/202612240001_initial/migration.sql), [database tests](../tests/persistence.test.ts)

## S015 · IMPLEMENT · 2026-12-24

- [Request](prompts/015-workspace.md), [session](SESSION_LOG.md#s015), [model record](MODEL_SELECTION.md#s015)
- [T03 and T04](../docs/TASKS.md), [API](../docs/API.md), [browser checks](../tests/workspace.mjs), [brief tests](../tests/brief.test.ts)

## S016 · IMPLEMENT · 2026-12-24

[Request](prompts/016-commit.md), [session](SESSION_LOG.md#s016), [model record](MODEL_SELECTION.md#s016) and [T03–T04 verification](SESSION_LOG.md#s015) for local commit aeac625.

## S017 · IMPLEMENT · 2026-12-24

- [Request](prompts/017-requirements.md), [session](SESSION_LOG.md#s017), [model record](MODEL_SELECTION.md#s017)
- [T05](../docs/TASKS.md), [browser checks](../tests/workspace.mjs)

## S018 · T05 verification

- [Request](prompts/018-complete-t05.md), [session](SESSION_LOG.md#s018), [model record](MODEL_SELECTION.md#s018)
- [Requirement tests](../tests/requirements.test.ts), [browser workflow](../tests/workspace.mjs), [progress](../docs/PROGRESS.md)

## S019 · T06 architecture review

- [Request](prompts/019-architecture.md), [session](SESSION_LOG.md#s019), [model record](MODEL_SELECTION.md#s019)
- [Architecture tests](../tests/architecture.test.ts), [browser workflow](../tests/workspace.mjs), [progress](../docs/PROGRESS.md)

## S020 · T07 task review

- [Request](prompts/020-tasks.md), [session](SESSION_LOG.md#s020), [model record](MODEL_SELECTION.md#s020)
- [Task rules](../src/modules/blueprint/tasks.ts), [TASKS.md renderer](../src/modules/exports/tasks.ts), [unit tests](../tests/tasks.test.ts), [browser workflow](../tests/workspace.mjs)

## S021 · T07 commit and T08 requirement revision

- [Request](prompts/021-requirement-revision.md), [session](SESSION_LOG.md#s021), [model record](MODEL_SELECTION.md#s021)
- [Export readiness](../src/modules/exports/readiness.ts), [browser workflow](../tests/workspace.mjs), [progress](../docs/PROGRESS.md)

## S022 · T08 commit and T09 exports

- [Request](prompts/022-exports.md), [session](SESSION_LOG.md#s022), [model record](MODEL_SELECTION.md#s022), [T08 verification](SESSION_LOG.md#s021)
- [Exports page](../src/app/projects/[id]/exports/page.tsx), [document renderers](../src/modules/exports/documents.ts), [export handlers](../src/server/exports.ts), [renderer tests](../tests/exports.test.ts), [browser workflow](../tests/workspace.mjs)

## S023 · T09 commit and T10 export receipts

- [Request](prompts/023-export-receipts.md), [session](SESSION_LOG.md#s023), [model record](MODEL_SELECTION.md#s023), [T09 verification](SESSION_LOG.md#s022)
- [Receipt storage](../src/modules/projects/store.ts), [confirmation handler](../src/server/exports.ts), [exports page](../src/app/projects/[id]/exports/page.tsx), [browser workflow](../tests/workspace.mjs)

## S024 · T10 commit and T12 generation boundary

- [Request](prompts/024-generation-boundary.md), [session](SESSION_LOG.md#s024), [model record](MODEL_SELECTION.md#s024), [T10 verification](SESSION_LOG.md#s023)
- [Stage and output validation](../src/modules/generation/stages.ts), [quota reservation](../src/modules/generation/quota.ts), [generation endpoint](../src/server/generation.ts), [tests](../tests/generation.test.ts)

## S025 · T12 commit and T13 eligibility

- [Request](prompts/025-provider-eligibility.md), [session](SESSION_LOG.md#s025), [model record](MODEL_SELECTION.md#s025), [T12 verification](SESSION_LOG.md#s024), [pilot checks](../docs/PILOT.md)

## S026 · T13 evidence commit and local checks

- [Request](prompts/026-provider-gate.md), [session](SESSION_LOG.md#s026), [model record](MODEL_SELECTION.md#s026), [T13 eligibility review](SESSION_LOG.md#s025)
- [Sanitized local rehearsal](../tests/workspace.mjs)

## S027 · Local verification and release preparation

- [Request](prompts/027-remaining-release-work.md), [session](SESSION_LOG.md#s027), [model record](MODEL_SELECTION.md#s027)
- [Release checklist and draft submission](../docs/RELEASE.md), [scenario results](../docs/VALIDATION.md#local-fixture-results), [additional browser scenarios](../tests/acceptance-scenarios.mjs), [sanitized fallback ZIP](demo/reading-list.zip)

## S028 · Challenge requirements and runnable release

- [Supplied challenge excerpt](prompts/028-build-challenge-requirements.md), [session](SESSION_LOG.md#s028), [model record](MODEL_SELECTION.md#s028)
- [Draft challenge evidence pack](CHALLENGE_PACK.md), [runnable demo instructions](../README.md#runnable-local-demo), [release checklist](../docs/RELEASE.md)

## S029 · Consolidated evidence pack

- [Request](prompts/029-evidence-pack.md), [session](SESSION_LOG.md#s029), [model record](MODEL_SELECTION.md#s029), [pack contents and coverage](pack/README.md)

## S030–S032 · Release commits and README revisions

- [Release commit request](prompts/030-commit-release-and-evidence.md), [judge README](prompts/031-judge-readme.md), [repository README](prompts/032-repository-readme.md), and [session records](SESSION_LOG.md#s030)

## S033–S034 · Gemini integration and runtime confirmation

- [Integration request](prompts/033-gemini-integration.md), [mocked verification](SESSION_LOG.md#s033), and [user confirmation](prompts/034-provider-permission.md)

## S035–S036 · Personal AI connections and deployment evidence

- [Implementation request](prompts/035-personal-ai.md), [local checks](SESSION_LOG.md#s035), [Render observations and commits](SESSION_LOG.md#s036), and [connector guide](../docs/CONNECTIONS.md#optional-personal-connections)
- [Evidence update request](prompts/036-update-ai-evidence.md)

## S037 · Repository analysis

- [Request](prompts/037-repository-analysis.md), [findings and verification](SESSION_LOG.md#s037), and [model record](MODEL_SELECTION.md#s037)

## S038 · Repository fixes

- [Request](prompts/038-repository-fixes.md), [changes and verification](SESSION_LOG.md#s038), and [model record](MODEL_SELECTION.md#s038)

## S039 · Account access

- [Request](prompts/039-account-access.md), [decision](../docs/DECISIONS.md#d033--self-service-account-pages-approved), [session](SESSION_LOG.md#s039), and [model record](MODEL_SELECTION.md#s039)

## S041 · Documentation reconciliation

- [Request](prompts/041-documentation-reconciliation.md), [changes and verification](SESSION_LOG.md#s041), and [model record](MODEL_SELECTION.md#s041)

## S042 · T13 preflight and local release verification

- [Request](prompts/042-next-task.md), [verification and remaining gates](SESSION_LOG.md#s042), and [model record](MODEL_SELECTION.md#s042)

## S043 · First-time user and judge audit

- [Request](prompts/043-first-time-user-audit.md), [route inventory and verification](FIRST_TIME_AUDIT.md), [session](SESSION_LOG.md#s043), and [model record](MODEL_SELECTION.md#s043)

## S044 · Judge demo fixes

- [Request](prompts/044-judge-demo-fixes.md), [changes and checks](SESSION_LOG.md#s044), and [model record](MODEL_SELECTION.md#s044)

## S045 · Commit current work

- [Request](prompts/045-commit-current-work.md), [commit verification](SESSION_LOG.md#s045), and [model record](MODEL_SELECTION.md#s045)

## S046 · Account-free workflow proposal

- [Request](prompts/046-account-free-plan.md), [tracker](../new_docs/progress.md), [session](SESSION_LOG.md#s046), and [model record](MODEL_SELECTION.md#s046)

## S047 · Commit the new planning documents

- [Request](prompts/047-commit-new-docs.md), [session](SESSION_LOG.md#s047), and [model record](MODEL_SELECTION.md#s047)
