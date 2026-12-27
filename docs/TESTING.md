# Test strategy and release checks

Local verification is recorded in the [session log](../evidence/SESSION_LOG.md). Hosted and participant checks remain release gates.

Use Vitest for domain and route tests, disposable PostgreSQL for persistence and Playwright for a few end-to-end journeys. Stub identity and provider responses at the server boundary in automated tests. Keep live authentication and model smoke checks separate with test accounts, sanitized inputs and a spending limit.

| P0 | Design path | Required pass cases |
|---|---|---|
| F1 | Project creation, brief and revision writes | Reject whitespace ideas. Reopen drafts, answers and approvals. Two tabs saving the same revision yield one success and one conflict. Verify isolation with two owners. |
| F2 | Questions and answer actions | Show outgoing fields. Save answers, defer one, verify it appears only as an open question and never as an inferred answer. |
| F3 | Behavior draft and acceptance | Edit, reject and accept independently. Verify stable IDs. Unaccepted instructions never enter approved outputs or downstream AI inputs. |
| F4 | Work approval and graph rules | Cover many-to-many links, dangling IDs, duplicate edges, self-reference, long cycles, disconnected tasks, shared prerequisites, deterministic ordering and missing coverage. |
| F5 | Status action | Toggle all states and reopen a done task. Assert only progress content changes and no automated verification claim appears. |
| F6 | Preview, download and confirmation | Check all seven approved text fixtures. Extract ZIP and compare filenames and bytes against previews and individual downloads. Reject unknown filenames and block downloads while reviews are incomplete. |
| F7 | Review flags | Accept a rule edit. Preserve task text and progress, block export, confirm architecture then tasks without edits and restore eligibility. |
| F8 | Architecture generation and approval | Edit each section, reject replacement and retain prior approval. Ensure accepted changes feed task generation and exported decisions. |
| F9 | Receipts | Check first export, ZIP refresh, status-only edit, file-only refresh, revert, stale preview, lost confirmation and failed ZIP transaction. Verify no partial receipt updates. |

P0 requires one live provider across F2, F3, F8 and F4. Verify recipient disclosure, disabled generation and unchanged saved work on outage.

Deferred P1 (F12) tests cover both provider fixtures, account isolation, stale selections and unchanged exports after switching.

## Cross-cutting checks

- Exercise every private route without a session and with another owner's ID. Reject forged owners, invalid origins, large bodies and unknown properties. Verify private cache headers and sanitized logs.
- Mock refusal, truncated output, wrong schema, valid shape with bad links, quota exhaustion, provider timeout and an edit during generation. Assert no unapproved overwrite or automatic paid retry.
- Simulate HTML and Markdown injection, code fences and path-like titles. No executable preview, invented paths or secret disclosure. Review exported agent instructions manually for unwanted directives.
- Run the [five product scenarios](VALIDATION.md), keyboard-only journey, save recovery, pilot and three uninterrupted demo runs. Record actual outcomes separately. Hold release on broken owner isolation, data loss, inconsistent exports or failed P0 checks.

## Local release verification

The production build, unit suite, disposable PostgreSQL suite and five fictional browser scenarios passed. The browser exercised keyboard sign-in, generation and ZIP download, plus session loss and another owner's project ID across private project routes. Live provider behavior, hosted authentication, a full keyboard-only rehearsal and release-candidate checks remain pending. [S027](../evidence/SESSION_LOG.md#s027)

## Pilot readiness checks

Before invitations, exercise the [pilot rules](PILOT.md) with disposable accounts. Test disabled signup, password change, withdrawal, isolation and cleanup. Simulate concurrent requests at daily and pilot limits, UTC rollover, deployment restart, count failure, tester cutoff at 140 and developer cutoff at 160. Ensure over-limit requests never reach generation. Confirm manual work and file downloads still function. Check cold startup, paused database recovery and a full live generation within the agreed budget.
