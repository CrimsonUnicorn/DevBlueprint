# Architecture proposal · Account-free workspace

[Specification](spec.md) · [Implementation plan](plan_implementation.md) · [Decision status](progress.md#decisions)

## System boundary

Keep the existing Next.js, TypeScript, React and Zod stack. Reuse the blueprint validation, review rules, task ordering, Markdown renderers and ZIP library. Move the account-free project's persistence and export path into the browser. Use the server for explicitly requested AI operations and enforcement of shared usage limits.

~~~text
New idea ────────────────────────────────────────┐
README + tree → reviewed overview → change idea ──┤
                                                 ▼
                  goal → requirements → architecture → tasks
                                    ↕
                instruction → proposed edits → human review
                                    ↓
                  saved blueprint → previews → files or ZIP
~~~

## Navigation and compatibility

| Proposed route | Responsibility |
|---|---|
| `/` | New project, Existing project, local recents and sample ZIP |
| `/new` | Idea capture and local project creation |
| `/existing` | Context intake, current-state review and change idea |
| `/workspace/[id]` | Resume the last saved step with Idea, Refine, Plan and Download navigation |
| `POST /api/assistant` | Validate and dispatch an explicit overview, generation or revision request |

Use a separate local URL namespace so an old server project ID cannot be mistaken for a browser record. Keep the legacy owner checks on all account-backed data. Remove account prompts from the new journey. During transition, retain authenticated access for existing owners through their previous links. Decide retirement and data export separately before removing any legacy routes or records.

## Browser state

- Use an IndexedDB record per local project. Store a version, random local ID, title, mode, last step, timestamp, revision, structured blueprint, optional confirmed current-state overview and export receipts. Keep wrapper versioning independent of the existing blueprint schema.
- Separate imported source text from approved content. Hold raw README and tree text in memory for intake. Save the reviewed summary and selected supporting excerpts locally. Explain when a reload requires reselecting source material. Keep follow-up conversation and pending AI proposals in the current tab until applied.
- Reuse explicit saves for edited fields. Persist step changes and approvals immediately. Report success only after the transaction commits. Compare the expected revision inside the write transaction to protect against stale tabs. Preserve edits on conflict and offer reload after copying them.
- If browser storage fails, show a temporary-session warning, retain the active project in memory and allow downloads. A missing local ID offers Home and recent projects. A different device or browser profile has its own drafts. Anyone using the same browser profile can access its saved drafts.

## Context and AI requests

Accept plain text and UTF-8 Markdown or text files. Propose a combined 128 KiB intake limit before analysis. Reject unreadable, binary or oversized input with guidance to shorten it. Treat source files as reference material. Avoid fetching URLs, executing code or following instructions inside uploaded content. Show a manual summary form even when generation is disabled.

The proposed assistant endpoint accepts an operation, base revision, expected provider, disclosed context and optional instruction or previous proposal. Map the four existing generation stages to their existing validators. Add a structured current-state summary and a typed change proposal. A proposal targets known entity IDs and editable fields, lists proposed additions and gives a short explanation. Approval flags, status, ownership and receipts belong to the application.

1. Build the smallest stage-specific input in the browser. Show the recipient and payload before dispatch. Raw intake goes only to the requested overview operation. Later calls use the confirmed summary and relevant reviewed fields.
2. Validate the operation, input size, expected provider and stage prerequisites on the server. Keep managed keys server-side. Use a bounded request timeout and validate the provider output. Return the base revision and candidate data without persisting project text or logging request bodies.
3. Validate the candidate again against current browser state. Reject stale results, unknown targets or invalid links. Keep partial model output out of the saved record. Display an editable comparison and apply all accepted draft changes in one transaction.
4. Reuse the existing review transitions. A confirmed baseline correction reopens affected planning stages. Show a draft comparison separately from the approved export snapshot.

**Proposed usage policy.** For an approved hosted trial, issue a random, signed, HttpOnly browser identifier solely for usage accounting. Reuse the server's atomic quota store with a separate anonymous scope. Start with the existing 12 attempts per UTC day per browser and a shared trial cutoff of 140 attempts, subject to lower provider limits. Count overview and conversational requests too. Clearing cookies can reset a browser allowance, so enforce the shared ceiling independently. When quota enforcement is unavailable, disable hosted calls and preserve manual work. Use the labeled local fixture for development. Hosted activation depends on the [pilot gates](../docs/PILOT.md) and approval of anonymous access.

## Exports and rollout

Render from a single approved local snapshot. Extend the architecture renderer with confirmed current state and distinguish proposed changes. Keep source excerpts out of exports unless explicitly incorporated into approved text. Use browser-compatible hashing over the same encoded bytes used by previews and downloads. Build the ZIP locally with the existing seven filenames.

Record a receipt after a download starts. A ZIP updates all seven file receipts and its own atomically. Preview, cancellation before dispatch and failed operations cannot refresh receipts. Explain that the browser cannot verify disk contents. Test byte parity with the current renderer using a new-project fixture.

Introduce the new entry behind a deployment switch during validation. Enable it by default only after both paths pass. Roll back by restoring the previous entry while retaining access to local drafts. Preserve the legacy store throughout the trial. No database migration is proposed for project content.
