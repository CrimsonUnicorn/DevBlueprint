# DevBlueprint

**IMPLEMENT · Phase 4** — Next.js foundation. The landing page describes the project. Blueprint workflows are still planned.

DevBlueprint aims to turn raw ideas and, eventually, existing codebases into engineering blueprints that developers can review and reuse across AI coding sessions.

When requirements live in chat, developers may need to repeat decisions, reconcile stale notes and check whether completed work meets the original goal.

The approved MVP would use one hosted AI provider to clarify requirements, suggest an editable high-level architecture and connect tasks to accepted requirements. Developers could preview seven Markdown documents, download them individually or together as a ZIP, and see when exports need refreshing.

The primary audience is solo developers using coding agents, including students building complex projects. Professional engineers and small teams are potential later audiences.

## Project guide
- [Delivery plan](docs/PLAN.md) and [engineering tasks](docs/TASKS.md)
- [Planned P1 AI connections](docs/CONNECTIONS.md)
- [Pilot hosting, access, budget and retention](docs/PILOT.md)
- [Proposed architecture](docs/ARCHITECTURE.md), [data model](docs/DATA.md), [internal API](docs/API.md) and [tests](docs/TESTING.md)

- [MVP requirements](docs/REQUIREMENTS.md) and [validation plan](docs/VALIDATION.md)
- [Problem and personas](docs/PROBLEM.md) and [research](docs/RESEARCH.md)
- [Approved scope](docs/SCOPE.md), [decisions](docs/DECISIONS.md) and [progress](docs/PROGRESS.md)
- [Agent instructions](AGENTS.md) and [Codex evidence](evidence/README.md)

## Local development

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`, then open `http://localhost:3000`. No database or provider credentials are required for T01. Keep local overrides in .env.local and secrets out of source control.

Run `npm run check` for route types, strict TypeScript, ESLint, Vitest and a production build. After a successful build, `npm start` serves the production app.

## Persistence checks

Install development dependencies with `npm ci` to generate the Prisma client. After schema edits run `npm run db:generate`. The normal test suite runs without a database and skips integration cases.

Run `npm run test:db` with Bash and Docker for the integration suite. It starts a fresh PostgreSQL 17 container on a random loopback port, overrides DATABASE_URL for that process, applies the migration, checks migration status and runs the persistence cases. The container is removed on exit. No Supabase account is required.
