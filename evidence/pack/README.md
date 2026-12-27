# DevBlueprint Codex Evidence Pack

Start with the [challenge rubric and lifecycle map](../CHALLENGE_PACK.md), [session evidence](../SESSION_LOG.md), [original prompts](../prompts/), and [model notes](../MODEL_SELECTION.md).

| Export | Coverage |
|---|---|
| [Visible transcript](TRANSCRIPT.md) and [message CSV](messages.csv) | 47 visible user and Codex messages in the available main-thread rollout. Includes progress updates and final responses when recorded. |
| [Turns](turns.csv) | 38 turn records across the main thread and approval review, with observed UTC times, durations and context settings. |
| [Response tokens](response-tokens.csv) | 177 unique response usage records. Recorded totals at capture were 20,184,023 main-thread tokens and 1,567,706 approval-review tokens. |
| [Capabilities](capabilities.csv) | 276 top-level tool, shell or extension observations. Some shell rows correspond to a tool row. |
| [Commit timeline](commits.csv) | Repository commits with author and committer timestamps. |

## Coverage and interpretation

The two project-scoped rollout files are dated 2026-12-27. Earlier work is represented by archived prompts, contemporaneous session and model notes, and Git history. The earlier full responses, precise message timestamps and token counts were unavailable in this workspace. The export captures the logs as read during pack creation, so its own final response and later activity are outside the capture.

An empty field means the source did not record that value. Token totals sum per-response usage once, excluding duplicate cumulative counters. Input includes the cached subset, and output includes the reasoning-token subset when recorded. These are Codex usage counters, not billing figures or DevBlueprint provider usage. Effort is either the setting at turn context or the latest setting logged before a response, as labeled.

The transcript uses user-visible message events only. Automatic approval-review telemetry is listed separately. The export excludes hidden reasoning, review inputs, raw commands and tool outputs, attachments, account identifiers and credentials. Automated redaction applied 0 replacements to visible text. Review archived prompts and the transcript before public submission.
