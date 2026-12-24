# What must survive a new coding session?

A developer returning to a project needs to know what was agreed, what remains open and how to tell whether the next change works. The following diagnosis comes from the brief and awaits user validation.

## Likely causes

| Symptom | Possible cause | Consequence |
|---|---|---|
| Repeated explanations and inconsistent technical choices | Constraints and rationale are buried in separate conversations | A new agent may reopen settled decisions |
| Stale documents and unclear change impact | Requirements and tasks are copied between tools without explicit links | A changed rule can leave contradictory instructions |
| Vague tasks and premature completion | Tasks omit observable outcomes and evidence | A status update can hide missing behavior |

## Working personas

- **Solo developer using agents** switches sessions frequently and needs a short, trustworthy handoff without replaying chat history.
- **Student building a first complex project** needs help turning a broad idea into small tasks and recognizing missing requirements.
- **Professional engineer joining existing work** needs prior constraints and code context to avoid conflicting changes.
- **Small team maintainer** needs reviewers to agree on which decisions and completion claims are current.

## Proposed intervention

Start with solo developers and students on new projects. Ask about missing constraints, let the developer accept or revise requirements, review an editable architecture suggestion, link tasks to requirements and export the reviewed documents. Show when later changes make exports outdated.

For example, if a developer specifies that a guest can only read a document, the related task should include a check that a guest cannot save edits. A future session should see both the rule and the check. Actual enforcement still requires implementation evidence.
