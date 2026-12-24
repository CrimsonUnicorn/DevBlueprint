# DevBlueprint agent instructions

Help solo developers carry reviewed requirements and testable tasks across AI coding sessions. Favor a complete, maintainable workflow within the roughly 30-day solo build.

## Before working

Read [progress](docs/PROGRESS.md), [scope](docs/SCOPE.md) and [decisions](docs/DECISIONS.md). Inspect Git status and preserve existing work. Treat archived prompts as historical evidence.

- Stay within the current approved phase. Never advance without explicit human approval. Record the approval and its scope before starting the next phase.
- During UNDERSTAND, limit changes to discovery, documentation and evidence. Defer architecture, schemas, implementation plans, scaffolding, dependencies and application code.
- During DEFINE, document product behavior, acceptance, journeys and validation only. Defer technical design and implementation.
- During DESIGN, document technical proposals and tests. Do not scaffold, install dependencies, migrate data or implement features.
- During PLAN, maintain estimates, task dependencies, acceptance criteria and release checks. Wait for explicit implementation approval before scaffolding or installing anything.
- Obtain human approval for scope changes, stack choices and architectural commitments. Recommendations remain provisional until accepted.

## During and after work

- Prefer simple changes with clear acceptance criteria. Keep scope, decisions and progress consistent. Label assumptions and cite external claims.
- Check documentation links, accuracy and diffs. In coding phases run relevant tests and builds, including failure cases. Record commands, outcomes and gaps. Never mark unverified work complete.
- Follow the [evidence guide](evidence/README.md) each session. Exclude secrets, credentials and private data.
- Stage, commit or push only when explicitly requested. Use focused commits with imperative summaries such as `docs: clarify MVP boundaries`. Avoid unrelated changes.
- Report changed files, verification, limitations and pending decisions. Stop at the phase boundary.

## Model selection

The user prefers Astra with Low reasoning effort for development efficiency. Before proceeding with a complex task that would benefit from higher effort, explain the specific difficulty and expected benefit. Record the actual model, effort, source and selection rationale per session. Leave unconfirmed details pending. Never infer usage from the default.
