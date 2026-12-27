# Product validation and demo

Local fixture results are recorded below. Hosted acceptance, participant sessions and live demos remain pending.

## Acceptance scenarios

Use these fictional inputs for future checks against the [requirements](REQUIREMENTS.md). Run the full save, reopen and ZIP download journey for each. Compare each preview with its individual download and ZIP entry. Verify exactly the seven specified filenames at the archive root.

| Idea | Deliberate challenge | Expected result |
|---|---|---|
| Shared reading list | Defer ordering and reject public editing | Ordering remains open and public editing is absent (F2–F3) |
| Study planner | Give two tasks mutual prerequisites | Export waits until the cycle is resolved (F4) |
| Habit tracker | Mark a task done, reopen the project and undo the change | Both status changes persist when saved and carry no verification claim (F1, F5) |
| Recipe organizer | Switch projects before downloading | Only recipe data appears in the preview and download (F1, F6) |
| Club calendar | Change who can cancel events | Manual architecture and task review is required again and corrected checks appear in the new file (F7) |

For every case, require full coverage of accepted requirements, an observable check per task and no lost edits. Also try blank input, a broken task link, an uncovered requirement, a failed save and interrupted generation. Confirm recovery without losing work. Repeat the core journey by keyboard and inspect the disclosure before generation.

## Local fixture results

The browser harness passed all five cases with disposable PostgreSQL, simulated authentication and the local generation stub. The cases compare the seven Markdown files across previews, individual download responses and ZIP entries. The reading-list journey also verifies the downloaded fallback from the browser. [S027](../evidence/SESSION_LOG.md#s027)

| Scenario | Observed result |
|---|---|
| Shared reading list | Answered permissions, deferred ordering, corrected the requirement and task check, approved the work and verified the browser ZIP. |
| Study planner | Missing and circular prerequisites blocked approval and export. Removing the cycle restored download and prerequisite order. |
| Habit tracker | Done and To do persisted on reopen. Only PROGRESS.md changed, and its status remained self-reported. |
| Recipe organizer | Switching from the habit tracker showed only the recipe project's content in the preview and archive. |
| Club calendar | The updated cancellation rule required architecture and task review. The revised check appeared in the new archive, and completed progress persisted. |

## Additional checks
- Deferred P1 · F12 · Choose different providers for two accounts and reopen each. Verify recipient disclosure before submission. Simulate an outage and ensure no content goes to the other provider.

- F8 · Reject an architecture draft and check download is blocked. Edit and accept all five elements, reopen and verify the changes in architecture and related tasks.
- F9 · Start at Never exported. Download a ZIP, change only task status and reopen. Expect PROGRESS.md and ZIP outdated, other files current. Preview and fail a download without refreshing either. Download PROGRESS.md alone, then the ZIP. Only the latter restores bundle freshness. Check draft edits leave freshness unchanged.
- Deferred P1 · F10 and F11. Link two tasks to a changed rule, one already done. Add an indirectly dependent task and an isolated task. Only the first two receive flags. Acknowledge one and verify the other remains flagged. Check arrow direction, isolated task visibility and unchanged content and progress.

## Pilot

Recruit five eligible adults who use coding agents and meet the approved provider and pilot requirements. Give each a fictional idea and ask them to approve an architecture and download a ZIP unaided. Time from idea entry through reviewed download, including generation and retries. Record assistance, errors, corrections and abandonment. Require at least four unaided completions. Track a median below five minutes across unaided completions as a stretch goal. Report failures separately.

Compare with each participant's usual process on a comparable idea, alternating which workflow comes first. Give a fresh agent only the extracted files and ask for the next eligible task, its governing rule and one acceptance check. Compare against the reviewed blueprint and record omissions or invented constraints. Use the findings to revisit scope before adding features.

## Hackathon demonstration

1. Start the reading list, clarify permissions and leave ordering open.
2. Correct a draft, edit a module responsibility, approve the architecture and show the accepted rule linked to a task checking that guests cannot save edits.
3. Save and reopen. Preview and download TASKS.md, then download the ZIP and extract it for a fresh session. Ask the agent to explain the next task without writing code.
4. Change the rule to allow invited editors, show stale exports, review architecture and tasks, reconcile the checks and refresh the ZIP. Show that guests still cannot edit.

Require three consecutive runs without repair, with the agent respecting the accepted rule and open question. Log each run's input, elapsed time, outcome, failures and sanitized evidence in the [session log](../evidence/SESSION_LOG.md). Check official event requirements separately before submission.
