# Discovery research

## Observations and sources

- At initial inspection, commit `53dad0c` tracked only the README title. There was no application to evaluate.
- [OpenAI's AGENTS.md guide](https://developers.openai.com/codex/guides/agents-md/) documents how Codex loads layered instructions before work. Persistent guidance is already available.
- [GitHub Spec Kit](https://github.com/github/spec-kit) describes a workflow from specifications to plans, tasks and code. Task generation alone overlaps with existing tools.

This was a documentation review. No comparative product tests, interviews or usage measurements have been conducted. The brief supplies the time limit and staffing assumptions. Official event requirements remain unverified.

## Workflow hypotheses

Chat can help explore an idea, but the next session may lack the agreed constraints. Markdown files can preserve decisions, but someone must reconcile edits. Issue trackers can show progress while leaving the reason for a task in a separate document.

The opportunity to test is whether a guided review connecting each requirement, task and exported instruction reduces handoff errors enough to justify maintaining another workspace.

## Questions to validate

| Hypothesis | Proposed check |
|---|---|
| Repeating context is a frequent burden | Ask five target users about their last session restart and what they had to reconstruct |
| Clarification improves the brief | Compare drafts before and after questions for missing constraints and unsupported assumptions |
| A guided workspace saves effort | Compare time and corrections against each participant's normal workflow on comparable ideas |
| Architecture suggestions save time | Ask users to explain one stack trade-off and correct a module responsibility before accepting |
| Export helps a fresh agent | Give a new session only the extracted Markdown bundle and score its proposed next task against the accepted constraints |
| People keep the blueprint current | Change one rule and observe whether users update linked tasks and notice stale downloads |

Use fictional or consented, sanitized project examples. Record failures and counterexamples. A small pilot can guide scope but cannot establish market demand.
