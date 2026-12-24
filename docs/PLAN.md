# Phase 3 · Solo delivery plan

Build one complete journey from idea to a reviewed, reusable blueprint. [P0](SCOPE.md) requires one eligible hosted provider. The [task list](TASKS.md) sequences one developer's work. Implementation progress is tracked in [progress](PROGRESS.md).

## Capacity and milestones

Assume 30 focused workdays from implementation approval. Day numbers are effort estimates, not confirmed calendar dates. The actual deadline and hours available remain unverified. This schedule allocates 20 days for development and integration, five for overruns and five for validation and delivery. If fewer days remain, review capacity before committing to the deadline.

| Days | Tasks | Demonstrable outcome |
|---|---|---|
| 1–4 | T01–T03 | Authenticated owner saves and reopens a project. A different owner cannot access it. |
| 5–10 | T04–T07 | One reading-list example goes from saved brief through human approvals to a Markdown preview using fixtures. |
| 11–15 | T08–T10 | Users can correct requirements, preserve progress and download seven consistent documents separately or together. |
| 16–18 | T12–T13 | Protected generation and all four stages working through one eligible hosted integration. |
| 19–20 | T15–T16 | Hosted candidate passes privacy, quota, recovery and pilot readiness checks. Freeze features. |
| 21–25 | T17 | Resolve overruns and regressions. Keep unused capacity free. Do not start P1. |
| 26–30 | T18–T21 | Complete validation, five pilot sessions, repairs, three demos and submission review. |

## Why this order

- Exercise the full review journey with fixed examples before live generation. One real example must survive saving, editing and rendering by day 10. Fixture output is never evidence of live AI.
- Use the same editor patterns and validation rules across stages. Keep provider-specific calls inside the generation module. T11 and T14 are P1 and do not block P0 release.
- Verify eligibility, model availability and tester availability at the start. Seek outreach approval and reserve pilot slots early, then send access only after readiness checks. Resolve provider eligibility before T13 on day 17. Never send a request to a different provider without user confirmation.
- Keep manual editing, owner isolation, approval gates and freshness checks intact. Defer P1, custom styling, BYOK, graph tooling and automatic failover.

## Live capacity check

Follow [pilot controls](PILOT.md) for all live calls. On separate UTC dates, allow four calls for the approved provider and four for a hosted smoke test. Each run covers questions, requirements, architecture and tasks. Run the five acceptance examples with fixtures. Budget four calls per tester for one live journey each. Reserve 12 developer calls for three complete demo runs and four on a separate date for the final presentation. This baseline uses 44 of 160 internal slots before failures. Count failed requests. Do not reset counters. Verify available quota immediately before each session. Schedule demo runs across UTC days if necessary.

The five-person usability exercise starts during delivery. The separate 30-day data retention window starts with the first invitation and can extend beyond submission. Record the close date and assign the developer to perform [cleanup](PILOT.md).

## If the schedule slips

| Trigger | Response |
|---|---|
| No verified event deadline, provider rules or judge access by day 1 | Record the gap. Continue local work. Resolve eligibility before enabling providers or publishing. |
| Day 10 journey fails | Fix the first broken transition before adding more screens. Reuse plain controls and the same preview layout. |
| Gemini blocked or unconfirmed before T13 | Continue fixture checks. Request approval for a compliant replacement such as OpenAI and any budget. No automatic switch. Live P0 verification stays open until one provider passes. |
| Deployment or test failure by day 20 | Spend the five reserve days first. If still blocked, revise scope or deadline with the user. Protect the final five days. |
| Demo outage | Show a previously verified sanitized ZIP and explain the outage. Record the failed live attempt. Do not count it toward the three successful runs. |

## Evidence and release

For each [Codex session](../evidence/README.md), link the prompt, task IDs, observed model and effort if known, artifacts, commands, outcomes and corrections. Leave missing details pending. Update [progress](PROGRESS.md) at each milestone with passed checks, remaining failures and evidence links. Mark tasks complete only after their acceptance checks pass.

Before submission verify the event rules, deadline and time zone, access instructions, public file contents, evidence links and demo from a fresh browser. Report actual pilot completion, timings, failed cases, known limitations and the primary provider outcome. Block release on broken isolation, lost work, inconsistent downloads or failed P0 checks. Obtain explicit permission before publishing or submitting.
