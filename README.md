# DevBlueprint

**IMPLEMENT · Phase 4** — Private projects and brief editing are available with configured services. Clarification uses sample questions. AI generation and exports are still planned.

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

Use Node.js 24 and npm. Run `npm ci` and `npm run dev`, then open `http://localhost:3000`. The landing page works without credentials. Keep local overrides in .env.local and secrets out of source control.

Run `npm run check` for route types, strict TypeScript, ESLint, Vitest and a production build. After a successful build, `npm start` serves the production app.

## Persistence checks

Install development dependencies with `npm ci` to generate the Prisma client. After schema edits run `npm run db:generate`. The normal test suite runs without a database and skips integration cases.

Run `npm run test:db` with Bash and Docker for the integration suite. It starts a fresh PostgreSQL 17 container on a random loopback port, overrides DATABASE_URL for that process, applies the migration, checks migration status and runs the persistence cases. The container is removed on exit. No Supabase account is required.

## Private workspace

For an authorized development environment, copy .env.example to .env.local and set APP_ORIGIN, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and DATABASE_URL. Use an existing pilot account and disable public signups in Supabase. Apply the reviewed migration with `npx prisma migrate deploy` only on an approved database, with DATABASE_URL exported in the shell. Never commit credentials.

Open /projects, sign in and create a project. Confirm its goal to add sample questions. Save answers individually or defer questions. Expand the input preview to inspect the saved information eligible for future generation. No AI service is contacted.

For isolated browser checks, build first, install Playwright Chromium with `npx playwright install chromium --only-shell` and run `npm run test:browser` with Docker available. CHROMIUM_PATH can point to a compatible local executable. The test starts the built Next.js app with a local Supabase Auth test double and disposable PostgreSQL. A hosted authentication smoke test is still required before pilot use.

From a confirmed brief, open **Review requirements**. Add a draft manually or try the reading-list examples after answering or deferring questions. Save edits before accepting them. Rejecting a replacement keeps the earlier approved requirement.

After accepting a requirement, open **Review architecture**. Create a draft or load the reading list example, then edit the stack, module responsibilities, folder tree and ordered data flow. Save and approve the draft to make it the current architecture. Rejecting a replacement keeps the approved design.
