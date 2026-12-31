# Internal HTTP contracts · proposal

Same-origin Next.js Route Handlers under /api. Supabase Auth handles sign-in, password changes and sign-out. Each deployment controls public registration through Supabase Auth settings, and the private pilot keeps registration disabled. [D033](DECISIONS.md#d033--self-service-account-pages-approved) records that policy. All project operations require an authenticated owner. Use JSON except binary download responses. Shapes refer to [Blueprint v1](DATA.md). Reject unknown fields. Limit JSON requests to 256 KiB. Dates are ISO UTC strings.

ProjectSummary = {id, name, revision, updatedAt}. Snapshot = {project: ProjectSummary, blueprint, blockers: [{code, path, message}], exports: [{item, digest, freshness, exportedAt}]}. Include all eight items, with nullable exportedAt. Item is an exact [document filename](REQUIREMENTS.md) or ZIP. Freshness is never, current or outdated.

## Routes

| Method and path | Request | Success |
|---|---|---|
| GET /projects | None | 200 {projects: ProjectSummary[]} newest first |
| POST /projects | {name, idea} | 201 Snapshot |
| GET /projects/{id} | None | 200 Snapshot |
| PATCH /projects/{id} | {revision, action, payload} per table below | 200 Snapshot |
| POST /projects/{id}/generate | {revision, expectedProvider: disclosed provider ID, stage: questions / requirements / architecture / tasks} | 200 Snapshot with saved proposals |
| GET /projects/{id}/exports | None | 200 {revision, items: [{item, digest, freshness, exportedAt}], blockers} |
| GET /projects/{id}/preview?item=filename | One file | 200 {revision, item, text, digest, incomplete, blockers} |
| POST /projects/{id}/download | {revision, item, digest} from preview or exports list | 200 attachment text/markdown UTF-8 or application/zip named DevBlueprint.zip |
| POST /projects/{id}/confirm-export | {revision, item, digest} from the completed download | 200 {exports: Snapshot exports} |

POST and PATCH require origin checks. Include the configured provider ID and availability in Snapshot. Before counting tokens or sending content, reject a stale disclosure (409) or unavailable provider (503). expectedProvider confirms the displayed recipient and cannot select a different provider. Defer [selection endpoints](CONNECTIONS.md) to P1. Only the server selects credentials and model. Never fall back automatically. Validate the [generation inputs](ARCHITECTURE.md) from saved state. Do not accept model names, prompts, owner IDs or computed flags from clients. GET preview is read-only. Download returns its validated item, revision and digest in response headers. Confirmation is a user report, not proof of download. Recompute the requested digest and check ownership, readiness and revision under a project row lock before updating the receipt map. Never accept arbitrary hashes into storage. Repeating a confirmation at the same revision and digest is safe.

## PATCH actions

| Action | Payload and semantics |
|---|---|
| brief | Any nonempty subset of {name, idea, goal, confirmGoal}. Confirm the goal explicitly in the same save as any goal change. Reject unconfirmed replacements. |
| answer | {id, state: answered / deferred, answer: string or null} |
| draft | {kind: requirement / architecture / task, id: UUID or null, value: Behavior / Architecture / Work}. Null creates a requirement or task or targets singleton architecture. |
| discard | {kind, id}. Remove only the corresponding draft. Null ID for architecture. |
| acceptRequirement | {id}. Promote one draft. |
| retire | {kind: requirement / task, id}. Check incoming links and require subsequent review. |
| approveArchitecture | {useDraft: boolean}. Promote the draft or reconfirm the existing approval. |
| approveTasks | Empty object. Approve all pending task changes as one valid list or reconfirm unchanged list. |
| status | {id, status: todo / in_progress / done}. Manual and reversible. |

## Failures

Return {error: {code, message, requestId, issues: [{path, message}]}} without raw exception details. Use 400 malformed request, 401 no session, 403 origin rejected, 404 unavailable project, 409 revision or digest conflict, 413 oversized input, 422 validation, missing reviews or model refusal, 429 daily quota with Retry-After until UTC midnight or PILOT_LIMIT without automatic retry, 502 invalid provider response, 503 provider or database unavailable, 504 timeout and 500 unexpected failure.

Use stable codes such as STALE_REVISION, REVIEW_REQUIRED, INVALID_GRAPH and MODEL_REFUSAL to distinguish recovery paths. Show actionable text, preserve local input and offer sign-in, correction, reload or manual retry as appropriate. On ambiguous network failure fetch the snapshot before repeating a mutation. Never silently repeat a paid request.

## Implemented through T12

POST /api/session accepts email and password. DELETE /api/session accepts an empty JSON object. Both require the configured origin and return only a signedIn boolean on success. GET /api/session verifies the active sign-in session for the Connections screen and returns HTTP 401 without one. Server-only Supabase cookies are HttpOnly. Private project data is fetched through uncached handlers that verify identity with getUser on every request. Page shells contain no private data.

GET and POST /projects and GET and PATCH /projects/{id} support project, blueprint, brief and answer operations. The temporary sampleQuestions action accepts an empty payload after goal confirmation and only for an empty question list. It never calls a provider. The current snapshot includes project, blueprint and nullable generationProvider metadata. Export metadata is available through the export manifest.

Requirement review uses draft and discard with kind requirement, plus acceptRequirement. The sampleRequirements fixture requires a confirmed goal, no pending questions and an empty requirement list. It adds reading-list examples only. Rejecting an edit preserves the accepted version and ID. Only accepted IDs and behaviors enter architecture inputs.

Architecture review uses draft and discard with kind architecture and a null ID. The sampleArchitecture action accepts an empty payload and adds a reading list example when both architecture slots are empty. Architecture actions require a confirmed goal and an accepted requirement. approveArchitecture with useDraft true promotes a complete draft. With useDraft false it reconfirms the approved version and preserves any draft. Rejecting a draft keeps approved content and review flags intact. Approval clears the architecture review flag. A changed approval requires task review.

Task review uses draft, discard and retire with kind task. Drafts can be incomplete. Discarding an approved task's draft retains its approved work and status. Removing a draft-only task or retiring an approved task requires unlinking any inbound references from saved approvals and drafts. approveTasks validates the proposed list against accepted requirements and current architecture before saving the batch. status changes apply only to approved tasks. The task page renders an approved-only TASKS.md preview from the saved project snapshot. The task preview and exports page share the TASKS.md renderer.

Accepting a changed requirement marks architecture and tasks for review while preserving approved content and manual status. Reconfirm the approved architecture first, then approve or reconfirm the task list. The task preview shows export blockers from the saved snapshot until all required reviews are current.

The export manifest lists exact filenames, ZIP and their current digests. Preview returns plain Markdown plus revision, digest and any review blockers. Download checks ownership, the exact item, revision, digest and readiness before returning an attachment. Successful downloads include X-Export-Item, X-Export-Revision and X-Export-Digest. After the browser initiates a download, confirm-export validates the same revision, readiness and digest under a project row lock. A single-file confirmation writes only that file's receipt. ZIP confirmation writes all eight receipts together. Confirmation leaves the blueprint revision and project modification time intact. Repeating an identical confirmation retains the recorded receipt. The manifest and confirmation response report freshness by comparing rendered content with recorded receipts.

POST /projects/{id}/generate implements all four stages with an opt-in local reading-list stub. Set DEVBLUEPRINT_GENERATION_STUB=1 only for local fixture work. The generation page displays the exact saved input and configured recipient. The handler checks project ownership, revision, recipient and stage prerequisites before reserving quota. The pilot and daily reservations commit together. Failed dispatches still count, and a project edit during generation prevents the draft from being saved. The stub uses fixture output and makes no external requests. Live provider terms, token limits and activation are gated by T13.
