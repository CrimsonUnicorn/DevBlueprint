# Approved MVP requirements

A solo developer should be able to give a fresh coding session a reviewed set of Markdown documents and identify the next task, its constraints and how to check it. See [priorities](SCOPE.md).

## User journeys

1. **Start from an idea.** A student enters “Build a shared reading list.” When asked who may edit it, they choose owner-only editing and defer the question of ordering. They correct a draft requirement, accept it, edit the proposed architecture and review the tasks before downloading the handoff.
2. **Resume work.** The developer reopens the project, marks the first task done, sees the ZIP is outdated and downloads a new bundle. A new agent can identify the next task and see that completion was reported manually.
3. **Revise a rule.** The owner now allows invited editors. The developer edits the rule, reviews the task list for obsolete owner-only checks, updates those checks and downloads the revised ZIP. Earlier downloads remain unchanged.

## P0 functional acceptance

| ID | User action | Observable pass condition |
|---|---|---|
| F1 | Create and reopen a project | Blank ideas are rejected. A saved project retains its idea, answers, drafts, accepted content and statuses after reopening. Switching projects shows only the selected project's content. Reopening a private project after sign-out requires signing in again. See [account access acceptance](#account-access-acceptance). |
| F2 | Clarify the idea | Questions address missing decisions. Users can answer or defer each one. Deferred items remain open questions and never become accepted rules automatically. |
| F3 | Review requirements | Each draft has an identifier and a concrete behavior. Users can edit, reject or accept it. Use only accepted requirements and approved architecture for task generation. Require at least one accepted requirement. |
| F4 | Review tasks | Users can edit and approve tasks, each with a requirement link, observable acceptance check and optional prerequisites. Missing references, circular dependencies and uncovered requirements are identified before export. |
| F5 | Record progress | Users can change a task between To do, In progress and Done, including reopening it. Done is labeled as self-reported. No status implies tests passed. |

**Open F1 decision.** Owner-facing deletion or archiving of an individual project is pending human approval. The [pilot withdrawal procedure](PILOT.md#access-and-data-handling) covers administrative cleanup.

## Quality requirements

- **Recovery.** Failed generation or save displays a clear error and retry action. Keep current input available, retain the last saved version and never claim success after failure.
- **Control.** Explain what text will be sent for generation before submission. Use sanitized examples. Export only the selected project and never write directly into a repository.
- **Usability.** Make the core journey operable by keyboard with labeled controls and visible focus. Show progress and validation errors in text.
- **Reliability and speed.** Apply the [pilot and demo checks](VALIDATION.md). Record generation duration and cost where measurable. Use the [pilot limits](PILOT.md) and verify actual quota before enabling generation.

## P0 architecture, revisions and exports

- **F6 · Export.** Preview each document and download it separately or download all seven at the ZIP root. Individual files and ZIP entries must match their previews for the same saved state. Allow draft previews marked incomplete. Before download require accepted requirements, approved architecture and reviewed tasks with valid coverage and prerequisites. Explain any blockers. Exclude rejected suggestions and unapproved instructions.
- **F7 · Revise.** Changing an accepted requirement prompts a manual review of architecture and tasks before another download. Preserve task text, approvals for unrelated content and all progress. Allow confirmation without edits. P0 makes no inference about specific affected tasks.
- **F8 · Architecture.** From accepted requirements suggest a stack with reasons, major modules with responsibilities, a folder tree and a basic flow from input to outcome. Users can edit each part, reject the draft or accept it. Save accepted edits across reopening and use them in task generation and exports. A new draft cannot overwrite approved choices silently.
- **F9 · Freshness.** Show Never exported, Current or Outdated for each file and the ZIP, persisting across sessions. Compare current exportable content with the latest successful export for that item. A changed file makes the ZIP stale if previously exported. A ZIP refreshes all seven file records. An individual download refreshes only that file. Preview, failed exports and unaccepted draft edits do not refresh records. Explain that the workspace cannot inspect local copies or detect local edits.

## Blueprint document set

| File | Reviewed content |
|---|---|
| AGENTS.md | Agent guidance, constraints and links to companion files |
| PRD.md | Product goal, accepted requirements with IDs and separated open questions |
| ARCHITECTURE.md | Approved overview from F8 |
| PLAN.md | Suggested task order derived from prerequisites |
| TASKS.md | Task IDs, requirement links, prerequisites and acceptance checks |
| PROGRESS.md | Self-reported statuses by task ID |
| DECISIONS.md | Accepted choices and recorded reasons, with unknown rationale left explicit |

## P0 generation across F2, F3, F8 and F4

The app-managed P0 workflow uses Gemini for all four stages and discloses the recipient before sending. When generation is unavailable, preserve saved work and allow manual editing and exports. [Temporary personal connections](CONNECTIONS.md#optional-personal-connections) are a separately approved, opt-in workflow. Both paths require an explicit provider choice before any retry through a different provider.

## Account access acceptance

- Enable self-service registration when the deployment allows it. Users can confirm their email or request a replacement confirmation, then sign in. Show a clear message when registration is closed.
- Open an invalid or expired confirmation link while signed out. Show an error, keep the visitor signed out and offer an action to request a new confirmation email.
- Accept a forgotten-password request without revealing whether the address belongs to an account. A valid email link allows the user to set a matching new password. An invalid or expired link offers a replacement request. A regular sign-in session alone cannot reset a password through this flow.
- Sign out from a private project. Verify that the browser returns to `/sign-in` and that the current browser session can no longer access private data. Revisit the project URL in the same browser and verify that it returns to sign-in. A project API request from that browser returns HTTP 401.
- Keep the account forms keyboard operable and show validation, request progress and success in text.

## P1 acceptance · outside MVP

**F12 · Hosted AI connections**

Select an eligible provider per account, persist across sessions, show the recipient before generation and never silently switch. No personal credentials or connector installation. Switching preserves project state and exports. See [connections](CONNECTIONS.md).

- **F10 · Direct impact.** Editing an accepted requirement flags only tasks explicitly linked to it, including completed tasks. List the changed requirement and allow review acknowledgment. Never rewrite tasks, reset status or flag downstream tasks by inference.
- **F11 · Dependency view.** Show every task including isolated tasks and one directed connection per prerequisite, from prerequisite to dependent. Keep the list usable without the visualization. Viewing the graph cannot change task data.
