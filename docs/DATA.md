# Persistence and blueprint rules · T02 storage implemented, workflow rules planned

Use PostgreSQL through Prisma. A small project is read and reviewed as a unit. A [JSON field](https://www.prisma.io/docs/orm/prisma-client/special-fields-and-types/working-with-json-fields) keeps one atomic snapshot. Relational task tables would improve cross-project reporting and foreign key enforcement at the cost of more complex draft and approval writes. Revisit if collaborative editing or large projects become necessary.

## Logical schema

| Table | Columns and constraints |
|---|---|
| Project | id UUID primary key, ownerId text (verified identity subject), name text, revision positive integer starting at 1, blueprint JSONB, receipts JSONB (default empty object), createdAt and updatedAt UTC timestamps. Index ownerId and updatedAt. |
| GenerationUsage | scope text (pilot total or prefixed user subject), period text (fixed pilot ID or UTC calendar date), calls nonnegative integer. Primary key (scope, period). Apply [pilot limits](PILOT.md). |

Defer account provider preferences to [P1](CONNECTIONS.md). All columns required. One external identity owns many projects. Project.receipts holds at most eight keys (seven exact filenames and ZIP), each with digest, sourceRevision and exportedAt in UTC. Keep receipts outside the blueprint. Deleting a project removes its receipts. Update this map under a row lock without changing the blueprint revision. Content writes must leave receipts untouched. Usage counts are independent of projects. Use reviewed Prisma migrations for table changes. Include schemaVersion 1 in blueprint JSON. Validate reads and writes, reject unsupported versions without overwriting data and migrate older documents explicitly before changing shapes.

## Blueprint v1

All IDs are immutable server-issued UUIDs scoped to the project. Arrays retain saved order. Text is trimmed and nonblank unless nullable. Objects below describe persisted data and response fields.

| Field | Shape |
|---|---|
| idea, goal | Strings. Idea is generation context. Goal is user-confirmed export text, initially copied from the idea for editing before confirmation. |
| goalConfirmed | Boolean. Only confirmed goals enter exports. |
| questions | Array of {id, text, state: pending / answered / deferred, answer: string or null}. Only answered items carry answers. |
| requirements | Array of {id, approved: Behavior or null, draft: Behavior or null}. Behavior contains text and nullable reason. |
| architecture | {approved: Architecture or null, draft: Architecture or null}. Architecture contains stack[{technology, reason}], modules[{name, responsibility}], folders (multiline text), flow (ordered string list). |
| tasks | Array of {id, approved: Work or null, draft: Work or null, status: todo / in_progress / done}. Work contains title, requirementIds[], checks[] and prerequisiteIds[]. |
| review | {architectureRequired, tasksRequired} booleans controlled by the server. |

New projects start with empty arrays, null architecture values, unconfirmed goal and both reviews required. Editing an approved item creates a draft under its original ID. Accept promotes it atomically. Reject discards the draft and removes draft-only shells. To remove an approved requirement or task, explicitly retire its ID after unlinking references. Never cascade removal through tasks. Confirm removal separately and warn about losing that item's progress. No history in P0. Retiring a task sets tasksRequired. Retiring a requirement sets both flags.

## Invariants and transitions

1. Enforce at most five questions, 25 requirements, 50 tasks and a 256 KiB serialized blueprint. Require nonempty architecture sections, at least one requirement per task and one nonblank observable check. Drafts may have incomplete fields within their declared shapes. Enforce completeness on approval. Check observability in human review.
2. Validate references inside the same project. Each task can link many accepted requirements and each requirement can have many tasks. Reject duplicate edges, self-links and missing targets. For pending batch edits validate the proposed final set before approval. Build edges prerequisite → dependent. Remove zero-indegree nodes in stable ID order. If any remain, block approval and report a cycle path. Use the same order for PLAN.md.
3. Accept requirements individually. On accepted requirement addition, change or removal set both review flags. Preserve approved architecture, tasks and manual statuses. Changing a confirmed goal also requires both reviews. A changed idea or answer alone never silently changes accepted rules. Show a reminder to revisit requirements.
4. Approve or reconfirm architecture against current requirements to clear its flag. Changed approved architecture requires task review. Approve the complete proposed task list together, retaining unchanged items and their statuses. Require current architecture, a valid graph and coverage of every accepted requirement. Clear tasksRequired. Allow unchanged confirmation. Status changes apply only to approved tasks and never change approvals.
5. Require confirmed goal, resolved or deferred questions, nonempty accepted requirements, approved architecture, approved valid tasks and both review flags clear for download. Pending edits remain excluded. Distinguish blocked review from stale content. A fresh file can still be blocked.
6. Every project mutation checks owner and expected revision in the write, increments revision once and returns the saved snapshot. A zero-row conditional update after an authorized read means conflict. Reopen from server state. Keep provider calls outside transactions. Receipts and usage never increment project revision.

## Rendering and freshness

Render a single saved snapshot into the [seven named files](REQUIREMENTS.md) using stable UTF-8, LF, a final newline and fixed headings. No timestamps, revision strings or separate AI-generated prose. Use approved values only. Missing content in previews gets an incomplete indicator outside the text.

- AGENTS.md uses fixed review instructions, accepted requirement IDs and constraints, and companion filenames. PRD.md adds confirmed goal and deferred questions. Keep open questions separate from rules.
- ARCHITECTURE.md uses approved stack, modules, folders and flow. DECISIONS.md derives choices and reasons from accepted stack and requirements. Label unavailable reasons explicitly.
- PLAN.md uses ordered task IDs and titles. TASKS.md adds checks and links. Only PROGRESS.md includes manual statuses, keyed by ID with a self-report disclaimer.

Compute a SHA-256 content digest for each rendered file. The ZIP digest covers a stable ordered list of filename and digest pairs, independent of archive metadata. Compare each current digest to its own receipt. Absent means Never exported, equal means Current, different means Outdated. Reverting to identical output restores Current. Compare on read, including after template updates.

Preview and download use the same renderer. Require the preview digest and revision before sending bytes. Build the entire response in memory with fixed ZIP root filenames. Confirm only after the browser receives the full response and initiates download. The [API](API.md) rechecks the snapshot and updates one receipt or all eight transactionally. A failed confirmation leaves prior records unchanged. Prompt retry or a new export after conflict. Explain that this records browser handoff, not disk persistence, local edits or user cancellation in the OS dialog.
