# Role

Act as a senior product engineer, software architect,
and technical project manager.

We are beginning a solo project for the GeeksforGeeks
x OpenAI Build with Codex hackathon.

# Project Name

DevBlueprint

# Project Vision

DevBlueprint is an AI-powered software engineering
workspace that transforms raw project ideas and existing
codebases into structured, actionable, and verifiable
engineering blueprints.

The application helps developers maintain consistent
project context when working with AI coding agents.

# Problem Statement

Developers using AI coding agents frequently face:

- Context loss across development sessions.
- Repeatedly explaining project requirements.
- Inconsistent architecture and implementation.
- Outdated planning and documentation files.
- Poorly defined development tasks.
- Difficulty identifying the impact of requirement changes.
- Tasks marked complete without sufficient verification.

# Proposed Product Capabilities

1. Convert raw ideas into structured requirements.
2. Ask intelligent requirement clarification questions.
3. Generate software architecture and database designs.
4. Generate API contracts.
5. Create development tasks with dependencies.
6. Import and understand existing GitHub repositories.
7. Analyze the impact of requirement changes.
8. Generate context files for AI coding agents.
9. Track implementation progress.
10. Verify implementation using code and test evidence.

These are proposed capabilities, not finalized MVP
requirements. Evaluate their feasibility before
including them in the final scope.

# Target Users

- Solo developers.
- Software engineers.
- Developers using AI coding agents.
- Students building complex software projects.
- Small development teams.

# Project Constraints

- Solo developer.
- Approximately 30-day development window.
- Prefer a simple, maintainable architecture.
- Prioritize a complete working product over feature count.
- Avoid unnecessary infrastructure and overengineering.
- Maintain evidence of Codex usage throughout development.
- Proposed stack: Next.js, TypeScript, Tailwind CSS,
  PostgreSQL, Prisma, Zod, React Flow, and OpenAI API.
- Technology choices are provisional until approved.

# Current Development Stage

UNDERSTAND — Phase 0.

Do not proceed to architecture design or implementation.

# Your Tasks

1. Inspect the current repository.
2. Identify the problem and its root causes.
3. Define target user personas and pain points.
4. Analyze existing development workflow limitations.
5. Identify assumptions requiring validation.
6. Evaluate the proposed product capabilities.
7. Recommend a realistic MVP for a solo developer.
8. Categorize features into P0, P1, P2 and out of scope.
9. Define measurable product success criteria.
10. Identify risks, limitations and unresolved decisions.

# Required Repository Structure

Create the following files:

AGENTS.md
README.md

docs/
  PROBLEM.md
  RESEARCH.md
  SCOPE.md
  PROGRESS.md
  DECISIONS.md

evidence/
  README.md
  SESSION_LOG.md
  MODEL_SELECTION.md
  EVIDENCE_INDEX.md
  prompts/
    001-problem-discovery.md

# File Responsibilities

## AGENTS.md

Define persistent instructions for future coding agents:

- Project context and objectives.
- Development principles.
- Scope boundaries.
- Documentation requirements.
- Testing and verification expectations.
- Git and commit conventions.
- Phase-based development rules.
- Human approval requirements.

Agents must not advance to the next development phase
without explicit approval.

## README.md

Create an initial project overview containing:

- Project name and vision.
- Problem statement.
- Proposed solution.
- Target users.
- Current development status.

Do not claim that unimplemented features are working.

## docs/PROBLEM.md

Document the problem, root causes, user personas,
pain points, and proposed solution.

## docs/RESEARCH.md

Document existing workflow limitations, alternatives,
opportunities, differentiators, and assumptions.

Do not fabricate competitor research, statistics,
citations, or user interviews.

Clearly distinguish verified facts from hypotheses.

## docs/SCOPE.md

Recommend a realistic MVP.

Include P0 mandatory features, P1 enhancements,
P2 stretch goals, excluded features, constraints,
and measurable success criteria.

## docs/PROGRESS.md

Track:

- Current phase.
- Completed tasks.
- Pending tasks.
- Blockers.
- Next recommended action.

Do not mark unverified work as complete.

## docs/DECISIONS.md

Create an architectural and product decision log.

Record provisional decisions, rationale, alternatives,
trade-offs, and approval status.

## evidence/README.md

Explain how development evidence will be collected,
organized, and reviewed throughout the hackathon.

## evidence/SESSION_LOG.md

Create a session tracking template containing:

- Session ID and date.
- Lifecycle stage.
- Objective.
- Actual model used.
- Actual reasoning effort.
- Codex capabilities used.
- Prompt reference.
- Files modified.
- Human review.
- Verification results.
- Corrections made.
- Git commit reference.

Leave unavailable information pending.

## evidence/MODEL_SELECTION.md

Create a template for documenting model selection,
reasoning effort, task complexity, and rationale.

## evidence/EVIDENCE_INDEX.md

Create an index that connects development sessions,
prompts, lifecycle stages, artifacts, and verification
evidence.

## evidence/prompts/001-problem-discovery.md

Save this original prompt for traceability.

# Strict Rules

- Do not write application code.
- Do not install packages or dependencies.
- Do not initialize Next.js.
- Do not create database schemas yet.
- Do not generate the complete architecture yet.
- Do not generate the complete implementation plan yet.
- Do not fabricate hackathon evidence.
- Do not invent model names or reasoning settings.
- Do not expose API keys, credentials, or private data.
- Do not automatically commit or push changes.
- Preserve existing useful repository content.
- Keep documentation concise and actionable.
- Stop after completing the Understand stage.

# Expected Final Output

After completing the tasks, provide:

1. Executive summary.
2. Files created or modified.
3. Recommended MVP features.
4. Features excluded from the MVP.
5. Important decisions requiring my approval.
6. Major risks and unresolved questions.
7. Recommended next development phase.

Wait for my approval before proceeding.
