# Engineering backlog · Phase 3

T01 verified locally in [S013](../evidence/SESSION_LOG.md#s013). T02 verified in [S014](../evidence/SESSION_LOG.md#s014). T03 and T04 verified locally in [S015](../evidence/SESSION_LOG.md#s015) with simulated Supabase Auth and sample questions. T05 verified locally in [S018](../evidence/SESSION_LOG.md#s018). T06 verified locally in [S019](../evidence/SESSION_LOG.md#s019). T07 verified locally in [S020](../evidence/SESSION_LOG.md#s020). T08 verified locally in [S021](../evidence/SESSION_LOG.md#s021). T09 verified locally in [S022](../evidence/SESSION_LOG.md#s022). T10 verified locally in [S023](../evidence/SESSION_LOG.md#s023). T12 verified locally with a stub in [S024](../evidence/SESSION_LOG.md#s024). T13 eligibility review started in [S025](../evidence/SESSION_LOG.md#s025). The Gemini adapter is implemented. The user confirmed runtime permission. Free-tier access and live verification remain pending. The [release checklist](RELEASE.md) records local verification and the approvals or inputs still needed for T13–T21. The 19 P0 rows include a contingency block. Original task IDs remain stable. Follow the [plan](PLAN.md) in order. Dependencies are minimum prerequisites. Each estimate includes its focused tests and evidence. Use [requirements](REQUIREMENTS.md) for behavior, [technical tests](TESTING.md) for failure cases and [validation](VALIDATION.md) for pilot and demo scenarios.

| ID | Days | Needs | Work and observable acceptance |
|---|---:|---|---|
| T01 | 1 | — | Verify deadline, available days, service eligibility, budget and judge access or log blockers. After implementation approval, set up the Next.js app and test runner. Type check, lint, test and production build pass with sanitized configuration. |
| T02 | 1 | T01 | F1. Define versioned blueprint, receipt and quota storage per [data rules](DATA.md). Apply migrations to an empty disposable database. Round-trip a fixture and reject unsupported versions without data loss. |
| T03 | 2 | T02 | F1. Wire private sessions, owner-scoped project list, creation and explicit saves. Reject blank ideas, foreign IDs and stale writes. Preserve unsaved input after failure. |
| T04 | 1 | T03 | F2. Add brief, goal confirmation and question cards with fixture data. Reopen answers and deferred questions. Verify disclosure and exclusion of unanswered assumptions. |
| T05 | 1 | T04 | F3. Review requirement drafts with stable IDs. Edit, accept and reject. Only accepted rules reach the next stage. |
| T06 | 1 | T05 | F8. Edit and approve all architecture fields. Reject a replacement and confirm prior choices survive reopening. |
| T07 | 3 | T06 | F4, F5, F6. Add task editing, batch approval, reversible status and TASKS.md preview. Check coverage, duplicate and dangling edges, cycles and deterministic ordering. Reopen the reading-list journey end to end. |
| T08 | 1 | T07 | F7. Revise an accepted rule. Retain task text and progress, require architecture and task reconfirmation, then restore download readiness. |
| T09 | 2 | T08 | F6. Render seven files from one approved snapshot. Compare previews, individual downloads and extracted ZIP bytes. Reject invalid filenames, blocked states and stale preview requests. |
| T10 | 2 | T09 | F9. Confirm receipt updates atomically. Exercise individual and ZIP refresh, failed confirmation, status-only edit, persistence and identical-content revert. |
| T12 | 1 | T07 | Implement the shared generation boundary with a stub client. Verify all four stage contracts. Verify disclosure, session ownership, atomic quota reservation, refusal, timeout, invalid output and concurrent project edits. |
| T13 | 2 | T12 | F2, F3, F8, F4. Integrate one approved hosted provider, preferably Gemini after verifying event rules, participant eligibility, free model support and quota. Exercise all four stages using sanitized inputs. Compare saved drafts against schema and graph rules. Record live outcome, latency and usage. |
| T15 | 1 | T10, T13 | Verify [API](API.md) access controls, validation errors, recovery, keyboard navigation and quota concurrency. Run the full automated suite and production build. |
| T16 | 1 | T15 | With provisioning approval deploy privately. Rehearse sign-in, cold start, generation and export. Verify disabled signup, removal and cleanup with disposable accounts. Confirm five eligible participants before invitations. |
| T17 | 5 | T16 | Contingency. Use earlier if needed and record time spent once. Recheck release blockers and freeze the candidate by day 25. |
| T18 | 1 | T17 | Complete all five scripted scenarios and compare exported files with accepted content. Verify recovery and fresh-session handoff. Record actual failures. |
| T19 | 1 | T18 | With outreach approval run five prearranged pilot sessions. Record unaided completions, corrections, abandonment and median time. Target at least four unaided. Five minutes is a stretch goal. |
| T20 | 1 | T19 | Fix highest-impact defects, rerun affected tests and review all nine P0 checks. Record any unmet targets and defer cosmetic improvements. |
| T21 | 2 | T20 | Rehearse three consecutive successful demos, audit evidence, prepare sanitized fallback and submission materials. Verify judge instructions and document unresolved blockers before seeking submission approval. |

External access is required for live verification only. Local fixtures may support development while approvals are pending. Keep live checks open until observed. Approval to implement does not itself authorize paid use, invitations or publication.

## P1 backlog · excluded from the 30-day allocation

| ID | Needs | Acceptance |
|---|---|---|
| T14 | T13 | Add a second hosted client, expected to be OpenAI, after approval. Run all four stages against the same validation fixtures and verify live results separately. |
| T11 | T14, T03 | F12. Add [Connections](CONNECTIONS.md) and account preferences. Verify isolated choices, stale tabs, no automatic fallback and unchanged exports after switching. |

Keep dependency visualization and direct impact flags in the [P1 scope](SCOPE.md). BYOK stays outside the hackathon.
