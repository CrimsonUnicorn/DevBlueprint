# DevBlueprint · Account-free workflow tracker

**Updated 2026-12-31 · IMPLEMENT**

Start with the [product specification](spec.md), then read the [architecture proposal](architecture.md) and [implementation sequence](plan_implementation.md).

## Current position

The user selected the account-free, two-path direction and requested these planning documents. The new workflow is at the documentation stage. The current application still uses account-backed projects. The last committed baseline is `ec1cade`, including the application changes in `601ab30`. See [previous progress](../docs/PROGRESS.md) and [prior verification](../evidence/SESSION_LOG.md#s044).

Existing features available for reuse include reviewed requirements, editable architecture, linked tasks, manual progress, seven Markdown exports, ZIP downloads and freshness checks. The existing demo uses fixtures. Its test results cover the previous workflow.

## Decisions

| ID | Direction or proposed default | State |
|---|---|---|
| R1 | Open directly to New project and Existing project. Remove the login and signup requirement from both paths. | User-selected direction |
| R2 | Review current architecture before a change idea. Allow conversational revisions and finish with individual Markdown downloads and a ZIP. | User-selected direction |
| R3 | Save in IndexedDB for the current browser profile. Provide temporary in-memory use if persistence fails. | Proposed, needs confirmation |
| R4 | Begin with pasted or uploaded README and folder tree, supporting partial context. Defer GitHub fetching and repository archives. | Proposed, needs confirmation |
| R5 | Apply conversational edits as structured drafts and regenerate approved Markdown. Direct editing of arbitrary uploaded Markdown is deferred. | Proposed, needs confirmation |
| R6 | Keep legacy owner-only access during transition. Use a separate local workspace, an explicit rollout switch and server-enforced guest AI limits. | Proposed architecture, needs approval |

Record dated decisions here and in the [decision log](../docs/DECISIONS.md) before committing to the new architecture. Resolve the changes to [approved scope](../docs/SCOPE.md) and account-based pilot assumptions at N0. Keep the project in IMPLEMENT.

## Work queue

| Task | Status | Evidence needed to close |
|---|---|---|
| Planning documents | Written | Four linked documents and session record |
| N0 · Confirm defaults and baseline | Open | Decisions R3–R6, time remaining and baseline results |
| N1 · Local persistence | Pending | Reload, isolation, conflict and storage failure tests |
| N2 · Entry and refinement | Pending | Fresh browser from home to accepted requirements |
| N3 · Architecture and tasks | Pending | Review, coverage and progress preservation |
| N4 · Local downloads | Pending | Seven previews, ZIP parity and freshness transitions |
| N5 · AI boundary | Pending | Fixture stages, disclosure, usage limits and manual fallback |
| N6 · Existing project | Pending | Partial input, corrections and change-focused plan |
| N7 · Conversational revision | Pending | Follow-up, discard, apply and stale revision checks |
| N8 · Release verification | Pending | A1–A8, responsive checks, handoff and demo evidence |

## Next session

Begin with N0. Confirm the proposed defaults and available days, then record the approved decisions and any revised acceptance criteria. For each task, append the date, work completed, checks run, outcomes, gaps and next action. Link evidence and include a commit reference only after a commit exists.

The [live Gemini prerequisites](../docs/PILOT.md) remain open, including written runtime permission, participant eligibility, free-tier project access and active quota. The local manual journey and fixture checks can proceed independently once the design decisions are approved.
