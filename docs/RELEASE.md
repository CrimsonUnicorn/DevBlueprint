# Release preparation

The supplied challenge rules allow a runnable release in place of hosting. The [local demo](../README.md#runnable-local-demo) and [draft evidence pack](../evidence/CHALLENGE_PACK.md) prepare that option. This checklist also records the remaining work for the approved single-provider MVP. The [backlog](TASKS.md) remains the source for dependencies and acceptance. Local fixture checks prepare the release candidate. Hosted checks and participant outcomes require direct observation.

| Task | Remaining work | Input or approval |
|---|---|---|
| T13 · hosted generation | The Gemini adapter is implemented and has mocked coverage. Verify all four stages with fictional input on the live service and record latency, token use and results. | Confirmation of participant eligibility, a free-tier test project with active limits and secure credential configuration. The user confirmed Gemini runtime permission. An alternate provider or any spending needs separate approval. |
| T15 · release verification | Repeat the access, quota, recovery and keyboard checks against the live integration. Check logs exclude credentials and request content. | T13 must pass. |
| T16 · private deploy | If pursuing the hosted pilot or a live URL, provision or use an approved host and Supabase project. Rehearse sign-in, cold start, generation, downloads, disabled signup, withdrawal and cleanup with disposable accounts. | Explicit provisioning and deployment approval. Secure access to the chosen host and Supabase. Approval for any paid resources. |
| T17 · reserve | Record time spent on release blockers once and decide when to freeze the hosted candidate. | A verified hosted candidate, confirmed submission deadline and available workdays. |
| T18 · acceptance | Repeat all five scripted scenarios on the hosted candidate and give the downloaded files to a fresh agent session. | Frozen candidate and authorized hosted test access. |
| T19 · pilot | Run five sessions, record completion, assistance, elapsed time, errors and withdrawals. | Approval to contact and invite five eligible participants, a schedule, and a named data-removal contact. |
| T20 · fixes and review | Prioritize failures observed during the pilot and rerun affected checks. Review all nine P0 requirements. | Actual pilot findings. |
| T21 · demo and submission | Complete three consecutive full demos, capture actual evidence, and review the final materials. | Workshop date, exact cutoff with time zone, judge instructions, and explicit approval to publish or submit. |

T11 and T14 are P1 and require a scope decision after the P0 release. The separately approved [personal AI connector](CONNECTIONS.md#optional-personal-connections) is feature-flagged. Hosted browser pairing and live personal generation remain unverified.

## P0 review before pilot findings

| Requirement | Verified locally | Still to observe |
|---|---|---|
| F1 · project workspace | Saves, reopen, stale-write recovery and owner isolation | Hosted sign-in, refresh and account cleanup |
| F2 · clarification | Saved input disclosure, answers and deferral | Eligible provider, live question output and disclosure |
| F3 · requirements | Draft edit, rejection, approval and accepted-only inputs | Review quality of live drafts |
| F4 · tasks | Coverage, missing references, cycle recovery and stable order | Live task drafts across the fixture set |
| F5 · progress | Reversible self-reported status survives reopen | Participant comprehension and recovery |
| F6 · downloads | Preview, individual response and ZIP entry comparisons | Hosted download and fresh-agent handoff |
| F7 · revisions | Review gates, retained progress and revised checks | Hosted revision with participant feedback |
| F8 · architecture | Local generation, editing, rejection and approval | Review quality of live architecture drafts |
| F9 · freshness | Individual and ZIP receipts, retry, revert and reload | Hosted confirmation through real authentication |

Draft submission description for review: DevBlueprint helps solo developers turn a project idea into reviewed requirements, architecture and tasks. It exports seven Markdown files for a fresh coding session and preserves manual progress through requirement revisions. The local build includes a generation stub for regression tests. Live provider and pilot results will be added once observed.

## Private deployment checks

1. Confirm the environment, owner and spending limit. Keep generation disabled until provider permission and project quota are confirmed. Use a separate disposable project or test records for destructive cleanup checks.
2. Apply migrations to the approved database and configure runtime secrets through the host's environment settings. Use the exact HTTPS application origin and keep provider credentials server-side.
3. Verify two sign-ins with different test identities, renewal after a cold start, absence of public signup, and denied access to the other identity's project. Rehearse generation and both download formats with fictional project text.
4. Practice withdrawal using one disposable account. Verify the account, projects, receipts and per-user usage records are removed. Check that the aggregate pilot counter still exists. Follow the [pilot retention procedure](PILOT.md#access-and-data-handling).
5. Before freezing, check available provider quota, the export fallback, and open issues from the live run. Record the build reference and the release decision.

## Pilot run sheet

Give each of five eligible participants one fictional scenario. Start timing when the participant enters the idea. Stop when they download the reviewed ZIP or abandon the flow. Record the scenario, finish state, any help, elapsed time, corrections and errors using an anonymous session ID. After the workflow, ask what would be missing for their next coding session.

A pass requires four of five participants to finish unaided. Report the median among unaided completions and record abandonment separately. Five minutes is a stretch goal. Follow the disclosure and withdrawal process in the [pilot plan](PILOT.md).

## Demo and submission materials

Use the [sanitized reading-list ZIP](../evidence/demo/reading-list.zip) as the local fallback. It contains a fictional owner-edit and guest-read rule, deferred book ordering, approved architecture and one ready-to-start task. Its task acceptance check covers a successful owner edit and a rejected guest edit. Ask a fresh session given only the extracted files to identify that task, its requirement and the check without writing code. Compare its answer with TASKS.md and PRD.md. A fallback display does not count as a successful live rehearsal.

For the full demo, follow the [reading-list script](VALIDATION.md#hackathon-demonstration). Record one row per run with date, build, provider, latency, whether the journey finished without repair and any recovery used. Keep evidence indexed and remove participant identifiers from submission materials. Before submission, verify repository visibility, judge access and the actual deadline. The participant supplied the required artifact list and a one-month deadline measured from their workshop day. The exact workshop date, cutoff time and time zone remain open. [Event FAQ](https://www.geeksforgeeks.org/build-with-codex#faq) · [Organizer activation guide](https://media.geeksforgeeks.org/auth-dashboard-uploads/main.pdf#page=5)
