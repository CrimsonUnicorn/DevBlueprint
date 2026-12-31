# Implementation plan · Account-free DevBlueprint

[Specification](spec.md) · [Architecture](architecture.md) · [Progress tracker](progress.md)

## Delivery strategy

Ship a working manual new-project path first. Add the current-project overview next, then the conversational review loop. The estimates below are a fresh solo-developer forecast from the start of this change. Compare them with actual remaining days before accepting a deadline. The original [backlog](../docs/TASKS.md) records the earlier account-based release.

| ID | Focused days | Depends on | Deliverable and exit check |
|---|---:|---|---|
| N0 | 1 | Product direction | Record the [pending decisions](progress.md#decisions), available days and approved release boundary. Capture the current tests and sample ZIP as a baseline. |
| N1 | 3 | N0 | Implement local storage, validation, revision checks and temporary-session fallback. Reopen two independent projects, simulate a failed write and reject a stale tab save. |
| N2 | 3 | N1 | Build the two-choice entry, recents and new-project workspace. Wire idea, goal, answers and requirement review to local saves. Verify A1 and A2 through requirements. Keep the entry behind the rollout switch during construction. |
| N3 | 3 | N2 | Connect architecture, task editing, dependency checks and manual status. Verify linked tasks, cycle rejection, reconfirmation and retained progress under A2 and A5. |
| N4 | 2 | N3 | Render the seven files and ZIP locally. Compare preview, individual and extracted bytes. Test receipt persistence, status-only changes and exact-content reversion under A6. |
| N5 | 3 | N4 | Add the bounded assistant endpoint, explicit input disclosure, fixture outputs and manual fallback. Apply quota accounting to all AI operations. Run the four existing stages with fixture responses and exercise A7. |
| N6 | 3 | N5 | Wire Existing project to text and file intake, source-backed current architecture, manual corrections and a change idea. Carry the confirmed baseline through planning and exports. Verify A3. |
| N7 | 4 | N6 | Add the prompt panel, proposal preview, follow-up, discard and atomic draft application. Verify A4 with a cross-document change, a stale proposal and existing completed tasks. |
| N8 | 3 | N7 | Run both workflows at desktop and mobile widths, test legacy isolation, compare all exports and rehearse the judge demo. Record A1–A8 results and open live gates. |
| Reserve | 5 | As needed | Use for observed defects, provider compatibility and regression fixes. Record time once. |

**Total estimate** is 25 focused workdays plus five reserve days. Approval delays, provider access and external pilot recruitment have separate calendar dependencies. Re-estimate after N4 using actual time spent.

## Milestone demonstrations

### After N4 · New project without AI

Start with an empty browser. Enter “Build a shared reading list.” Confirm owner-only edits and defer ordering. Accept a requirement, approve a small architecture and create a task with owner-success and guest-rejection checks. Download the ZIP, reload, mark the task done and verify the progress file and ZIP become outdated.

### After N6 · Existing project

Provide a fictional README describing a reading list and a tree containing a UI folder and a service folder. Omit the database. Verify the overview marks storage unknown. Correct a module responsibility, confirm the overview and request invited editors. Ensure the plan distinguishes current behavior from the proposed change. Repeat with only the README and with AI disabled.

### After N7 · Conversation

Ask “Allow invited editors to add books.” Follow with “Keep deleting books owner-only.” Compare proposed requirement and task edits. Discard once and verify the approved files are byte-identical. Apply a second proposal, approve the revised rule, and verify download remains blocked until architecture and task review finish. Reopen and check that task IDs and progress survived.

## Release checks

- Run `npm run check`, `npm run test:db` and `npm run test:browser` for the existing paths. Extend browser coverage with clean-profile runs for the local workspace, including a manual run without Supabase, PostgreSQL or provider credentials.
- Exercise missing local IDs, two-tab edits, unavailable storage, malformed imports, unsupported assumptions, provider refusal, timeout, quota exhaustion, stale output and failed downloads. Check that no error silently loses the saved project or claims a successful operation.
- At 375px and 1280px verify keyboard focus, long content, empty and loading states, errors, Retry, readable proposal comparisons and download controls. Check every visible link and each implemented route.
- Before any hosted AI trial, confirm the [operating requirements](../docs/PILOT.md), anonymous quota policy and provider access. Record sanitized latency, usage and outcomes separately from fixture runs.
- Give the extracted ZIP to a fresh coding session. It should identify the next task, its dependencies, requirement and acceptance check. Rehearse three consecutive demos without repair. Update [progress](progress.md) with commands, results, parity gaps and pending decisions before release review.
