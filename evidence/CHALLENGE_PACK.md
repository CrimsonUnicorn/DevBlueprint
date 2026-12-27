# Build Challenge evidence pack · draft

DevBlueprint helps a solo developer hand reviewed requirements and testable tasks to a fresh coding session without reconstructing earlier decisions from chat. See the [problem and personas](../docs/PROBLEM.md) and [scope decisions](../docs/DECISIONS.md).

The [challenge excerpt supplied by the participant](prompts/028-build-challenge-requirements.md) requires a public repository with history and AGENTS.md, a Codex Evidence Pack, and either a live URL or a runnable release. The deadline is one month from the participant's workshop day. The workshop date, submission cutoff time and time zone remain open.

## Lifecycle evidence

The stage names below describe repository work. The supplied excerpt identifies Understand and Automate as the endpoints. Check the organizer's full stage names before submission.

| Repository activity | Evidence | Observed status |
|---|---|---|
| Understand | [Problem](../docs/PROBLEM.md), [research](../docs/RESEARCH.md), [S001](SESSION_LOG.md#s001) | Initial discovery and scope trade-offs recorded. |
| Define | [Requirements](../docs/REQUIREMENTS.md), [scope](../docs/SCOPE.md), [S003](SESSION_LOG.md#s003) | Acceptance scenarios drafted and revised after human feedback. |
| Design | [Architecture](../docs/ARCHITECTURE.md), [data model](../docs/DATA.md), [S005](SESSION_LOG.md#s005) | Technical design documented, with pilot and stack decisions tracked separately. |
| Plan | [Delivery plan](../docs/PLAN.md), [backlog](../docs/TASKS.md), [S011](SESSION_LOG.md#s011) | Dependencies, estimates and acceptance criteria recorded. |
| Implement | [Progress](../docs/PROGRESS.md), [S022](SESSION_LOG.md#s022), [S024](SESSION_LOG.md#s024) | Review workflow, exports and local generation stub implemented. Hosted provider eligibility remains open. |
| Validate | [Scenario results](../docs/VALIDATION.md#local-fixture-results), [S027](SESSION_LOG.md#s027) | Five fictional cases passed locally. Hosted acceptance and participant results remain pending. |
| Release preparation | [Runnable demo](../README.md#runnable-local-demo), [release checklist](../docs/RELEASE.md), [sanitized ZIP](demo/reading-list.zip) | Local runnable option prepared. Repository visibility and submission need approval. |
| Automate | [Automated checks](../package.json), [database runner](../tests/postgres.sh), [acceptance browser suite](../tests/workspace.mjs) | Reproducible local verification exists. Formal advancement to a later phase and any additional automation remain pending. |

## Judging criteria from the supplied excerpt

| Criterion | Points | Evidence and gap |
|---|---:|---|
| Lifecycle Coverage and Depth | 30 | The activity map links stage artifacts, decisions and observed checks. Finish remaining live and participant work and verify official stage labels. |
| Codex Capability Use and Fit | 25 | The [session index](EVIDENCE_INDEX.md) shows how Codex contributed to research, editing, review and test execution, with human phase and scope approvals. |
| Model and Reasoning-Effort Discipline | 20 | The [model record](MODEL_SELECTION.md) separates the user's preference from observed metadata. Exact model variants, effective reasoning effort or selection rationale are pending wherever the session did not expose them. Confirm from retained session metadata if available. |
| Working Result and Engineering Craft | 15 | The [local browser evidence](SESSION_LOG.md#s027) covers private workspace behavior, reversible progress and preview-to-download consistency. The runnable fixture uses simulated authentication and stub generation. |
| Problem Worth Solving and Originality | 10 | The workflow links approved requirements to task checks, keeps progress through revisions and exports a handoff. Demand and fresh-agent handoff quality still need participant evidence. |

## Submission checklist

- Review repository history and evidence for private content, then obtain approval to make the repository public and publish the final commit.
- Include [AGENTS.md](../AGENTS.md), this pack, the [session index](EVIDENCE_INDEX.md) and the [model record](MODEL_SELECTION.md).
- Point judges to the [runnable local demo](../README.md#runnable-local-demo) if submitting without a live URL. Disclose the fixture limitations and attach the [sanitized reading-list ZIP](demo/reading-list.zip).
- Confirm the workshop date, exact submission cutoff and organizer instructions. Obtain the organizer's runtime provider guidance before activating hosted generation. Get approval before submitting.
