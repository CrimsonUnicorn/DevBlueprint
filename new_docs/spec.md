# DevBlueprint · Account-free project planning

[Architecture](architecture.md) · [Implementation plan](plan_implementation.md) · [Progress and decisions](progress.md)

## Product goal

A solo developer opens DevBlueprint, describes a new project or a change to an existing one, reviews the plan with a short conversation, and downloads a handoff for a fresh coding session. A judge can try either journey without creating an account.

The user selected this direction for the next workflow. Browser storage, supported inputs and the editing boundaries below are proposed first-release defaults. The [decision register](progress.md#decisions) tracks their status.

## Start at the home page

| Choice | First action | Result |
|---|---|---|
| **New project** | Describe the idea in plain language. | An editable project title and goal, followed by refinement. |
| **Existing project** | Paste or upload a README and a plain-text folder tree. | A reviewable overview of the current project, followed by “What would you like to change?” |

Show **Recent projects on this browser** below the choices when local drafts exist. Selecting a recent project resumes its last saved step. Keep the example ZIP available to visitors. Explain where drafts are saved and that clearing site data removes them.

## Two paths into one workflow

### New project

1. **Idea.** Reject a blank idea. Suggest a title from the first line and let the user confirm or edit the goal.
2. **Refine.** Ask up to five focused questions. Let the user answer or defer each one. Review editable requirements with stable IDs. Accept or reject each draft.
3. **Plan.** Review the proposed stack and reasons, modules, folder structure and data flow. Approve architecture before generating linked tasks. Review task order, prerequisites and checks. Track progress manually.
4. **Download.** Preview the seven documents, resolve any review blockers, and download individual files or the ZIP.

### Existing project

1. Accept either input independently when only partial context is available. Show the selected text before analysis. Explain which parts are missing. Reject empty input and offer a sample.
2. Show **Current architecture** first. Summarize purpose, stack, major folders, responsibilities and known data flow. Attach a source excerpt or path to each observation. Mark inferences and unknowns explicitly. A folder name alone cannot establish runtime behavior.
3. Let the user correct and confirm the overview before entering the change idea. Keep the confirmed current state visible alongside the proposed changes.
4. Use the shared refinement, planning and download steps. Focus tasks on the requested change. Identify existing modules to reuse, proposed additions, and assumptions that still need verification. Preserve confirmed constraints unless the user explicitly revises them.

## Conversational edits

Provide **Ask for a change** alongside the current step and document preview. Users can edit the prompt, submit a follow-up, or edit the structured fields directly. Show the current proposal and the latest instruction so “keep the first change but drop the second” has a clear reference.

For example, a user asks, “Allow invited editors to add books. Guests should still have read-only access.” Show the changed requirement and the proposed task checks, including a rejected guest edit. Identify affected Markdown previews before applying anything.

- **Apply** saves the proposed changes as reviewable drafts. **Revise** updates the pending proposal. **Discard** keeps the saved blueprint. Require explicit approval before draft text becomes part of the final handoff.
- Preserve stable IDs, unrelated approvals and task progress. Changing an accepted requirement reopens architecture and task review in that order. A proposal based on an older revision must be reviewed again against current inputs.
- Explain the recipient and exact project text before each AI request. Keep the prompt and manual editing available after failures. Label fixture output clearly in demo mode.
- Editing an existing Markdown document means revising the blueprint behind its preview. Download a new copy after approval. Arbitrary Markdown round-tripping, repository writes and changes to previously downloaded files are outside this first release.

## Handoff contract

| File | What the next coding session needs |
|---|---|
| `AGENTS.md` | Working constraints, review rules and links to companion documents |
| `PRD.md` | Goal, accepted requirements and deferred questions |
| `ARCHITECTURE.md` | Confirmed current state for existing projects, approved design and proposed changes |
| `PLAN.md` | Dependency-ordered work |
| `TASKS.md` | IDs, requirement links, prerequisites and observable checks |
| `PROGRESS.md` | Self-reported task status |
| `DECISIONS.md` | Approved choices and rationale, with unknown reasons marked |

## Acceptance criteria

| ID | Observable pass condition |
|---|---|
| A1 | A clean browser reaches both paths from `/` without login. Each local project survives reload and stays separate from other drafts. |
| A2 | A new idea reaches a reviewed plan. Deferred answers stay open. Rejected drafts never appear in final output. |
| A3 | An existing project shows an editable, evidence-based overview before the change prompt. A partial README leaves unsupported details unknown. Corrections survive reload. |
| A4 | A follow-up changes the proposed edits. Discard leaves the saved revision intact. Apply creates drafts, and approval updates the relevant previews without losing completed work. |
| A5 | Downloads require a confirmed goal, at least one accepted requirement, approved architecture and reviewed tasks with full coverage, valid links, checks and acyclic prerequisites. Provide a link to each unresolved step. |
| A6 | Seven root-level ZIP entries match individual downloads and previews for one saved revision. Item freshness shows Never exported, Current or Outdated. A status change makes a previously current progress file and ZIP outdated. |
| A7 | When AI is unavailable, users can enter the overview, requirements, architecture and tasks manually and export them. Failed requests preserve work and offer Retry. |
| A8 | Both journeys work by keyboard at 375px and 1280px. Loading, empty, validation, storage failure and recovery states are readable with no page-wide horizontal overflow. |
