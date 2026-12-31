# DevBlueprint

Turn a rough project idea into a reviewed blueprint that a fresh coding session can use. DevBlueprint keeps accepted requirements, architecture decisions, task prerequisites, and acceptance checks together.

<a name="runnable-local-demo"></a>

## Installation

You’ll need **Node.js 24**, **npm**, **Bash**, and a running **Docker** engine. From the repository root, run:

```bash
npm ci
npm run demo:local
```

Open the local URL printed in your terminal and sign in with the temporary credentials shown there. The demo starts a disposable PostgreSQL 17 container and runs with local authentication and generation fixtures. Docker runs the database. Next.js runs directly on your machine. Press **Ctrl+C** to stop the demo and discard its data.

## How to use it

1. **Start a project.** Try “Create a shared reading list. The owner can edit it, and guests can view it.” Save and confirm the goal.
2. **Generate and review drafts.** Open **Generate drafts**. Answer or defer the clarification questions, then review the requirements and the proposed architecture. Edit drafts before approving them.
3. **Approve the task list.** Link tasks to accepted requirements, add observable checks, and review prerequisites. You can record progress as work moves forward.
4. **Export the blueprint.** Open **View exports** to preview and download a Markdown file or the ZIP containing all seven. Share the files with your next coding session. If a requirement changes, review the architecture and tasks again. Existing task progress is preserved.

[Download an example reading-list blueprint](evidence/demo/reading-list.zip)

## Architecture

| Layer | What it does |
|---|---|
| **Next.js and TypeScript** | Serve the project workspace, review screens, and API routes. |
| **Supabase Auth** | Handles account sign-in in a configured workspace. The local demo uses a test fixture. |
| **PostgreSQL and Prisma** | Store private projects, blueprint revisions, generation quotas, and export receipts. |
| **Generation workflow** | Shows the provider and exact stage inputs before a request, validates returned drafts, and saves them for human review. The runnable demo uses a local stub. |
| **Markdown and ZIP export** | Render documents from one approved snapshot and track export freshness per file and bundle. |

[Architecture notes](docs/ARCHITECTURE.md) · [Data model](docs/DATA.md) · [API](docs/API.md)

## Development and testing

```bash
npm run dev         # Start Next.js in development mode
npm run check       # Type-check, lint, run unit tests, and build
npm run test:db     # Run integration tests against disposable PostgreSQL
```

For the browser suite, run `npm run build`, install Chromium with `npx playwright install chromium --only-shell`, then run `npm run test:browser` with Docker running. Set `CHROMIUM_PATH` if you use a compatible local Chromium executable. All five fictional acceptance scenarios passed locally. [Test strategy](docs/TESTING.md) · [Scenario results](docs/VALIDATION.md#local-fixture-results)

## Deployment status

The runnable local release is verified. Earlier checks on **Render** reached the public home and sign-in pages and confirmed that the projects API required authentication. The hosted setup uses **Supabase** for PostgreSQL and sign-in. Hosted sign-in and live Gemini generation remain pending verification. [Hosted check record](evidence/SESSION_LOG.md#s036)

To configure an authorized workspace, use [.env.example](.env.example) as a template for `APP_ORIGIN`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `DATABASE_URL`. Keep credentials outside Git and run `npx prisma migrate deploy` only against the intended database. [Release checklist](docs/RELEASE.md)

## Build Challenge evidence

- [Download the Codex Evidence Pack](evidence/DevBlueprint-Codex-Evidence-Pack.zip)
- [Lifecycle and judging criteria](evidence/CHALLENGE_PACK.md)
- [Evidence index and session records](evidence/EVIDENCE_INDEX.md)
- [Project instructions](AGENTS.md) · [Requirements](docs/REQUIREMENTS.md) · [Delivery plan](docs/PLAN.md)
