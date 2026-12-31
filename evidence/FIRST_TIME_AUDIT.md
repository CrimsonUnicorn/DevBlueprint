# First-time user and judge audit

2026-12-31 · IMPLEMENT · [Scope](../docs/SCOPE.md) · [Acceptance criteria](../docs/REQUIREMENTS.md) · [Pilot](../docs/PILOT.md) · [Session](SESSION_LOG.md#s043)

This report records the application before the [judge demo fixes](SESSION_LOG.md#s044).

Ran the production Next.js build in new Chromium browser contexts without prior cookies. The browser and integration suites used disposable PostgreSQL 17. Account and email flows used simulated Supabase Auth and an in-memory mailbox. Managed generation used the local stub. The personal AI smoke test intercepted the connector responses. The audit did not modify application or tracked test files.

## Page routes

| Page | First-time user or judge verdict |
|---|---|
| `/` | Loads publicly with HTTP 200. Open workspace reaches sign-in in a fresh browser. Copy describes working features in the future tense. Add a clear demo entry or example handoff. |
| `/sign-in` | Usable locally. Wrong credentials show an inline error. Links reach sign-up and recovery. Successful sign-in always opens `/projects`, including after a private deep link. |
| `/sign-up` | Usable with simulated registration. Weak or mismatched passwords, duplicate signup, confirmation, resend through `?resend=1`, and invalid or superseded links were exercised. Closed registration is explained after submit. Hosted delivery and expiry are open. |
| `/forgot-password` | Usable locally. Known and unknown addresses get the same success copy. A simulated mail failure shows an error and permits resubmission. Hosted delivery is open. |
| `/reset-password` | Usable locally. Missing, invalid and superseded links offer a new request. A valid link opens a separate recovery session and a successful update returns the user to sign-in via the provided link. |
| `/projects` | Locally usable. Anonymous HTML returns a loading shell with HTTP 200. The API returns HTTP 401 and the browser redirects to sign-in. Create, reopen, empty state and Retry pass. Owner-facing delete and archive await approval. |
| `/projects/[id]/brief` | Locally usable. Goal confirmation, sample and generated questions, answer, defer and reload work. Initial request errors lack an inline Retry. |
| `/projects/[id]/requirements` | Locally usable. Create or generate drafts, edit, accept, reject and reopen. Initial request errors lack an inline Retry. |
| `/projects/[id]/architecture` | Locally usable. Editable architecture, approval and reconfirmation work. A long accepted requirement wraps at both test widths. Initial request errors lack an inline Retry. |
| `/projects/[id]/tasks` | Locally usable. Task checks, prerequisites, approval, rejection and reversible self-reported status work. Initial request errors lack an inline Retry. |
| `/projects/[id]/generate` | Usable with the fixture. Shows the recipient, exact saved inputs and stage gates. All four stub stages passed. Hosted Gemini is pending. Initial request errors lack an inline Retry. |
| `/projects/[id]/exports` | Locally usable. Blocked previews, all seven downloads, ZIP, freshness, receipt retry and reload passed. Preview failure can use Refresh exports. The initial manifest error lacks inline Retry. |
| `/projects/settings/connections` | Optional. Shows disabled copy with the flag off and a pairing form with the flag on, even while signed out. Simulated pairing, failure, model selection, draft save and disconnect passed. Real connector permissions and hosted pairing remain open. Add an explicit page guard if this route is exposed to judges. |

The production build also lists Next.js's framework-generated `/_not-found`. There is no authored project index or custom not-found page in `src/app`.

## API routes

| Endpoint | First-time user or judge verdict |
|---|---|
| `POST /api/auth` | Account actions pass against simulated Supabase Auth. Hosted signup settings, delivery and actual token lifetime are open. |
| `POST, DELETE /api/session` | Sign-in and sign-out work locally. After sign-out, `GET /api/projects` returns 401 and revisiting a private brief redirects to sign-in. Hosted session refresh is open. |
| `GET, POST /api/projects` | List and create pass. Anonymous reads return 401 and the suite rejects blank or oversized input. |
| `GET, PATCH /api/projects/[id]` | Owner read and edit pass. Anonymous access returns 401, foreign access returns 404, and stale writes return 409. No project delete or archive handler. |
| `POST /api/projects/[id]/generate` | All four stub stages pass. Gemini has mocked persistence coverage. Live provider acceptance remains open. |
| `POST /api/projects/[id]/generate/personal` | Prepare and complete passed with a simulated connector. Optional for judges. Real provider path is open. |
| `POST /api/connections/verify` | Missing permit returns 403. The app-issued permit verified in the simulated connector flow. A browser form is unnecessary for this connector endpoint. |
| `GET /api/projects/[id]/exports` | Manifest, freshness and ownership worked locally. |
| `GET /api/projects/[id]/preview` | Document previews and ownership worked locally. Downloads were compared with preview content. |
| `POST /api/projects/[id]/download` | Individual and ZIP downloads pass. Blocked, invalid and stale requests are rejected. |
| `POST /api/projects/[id]/confirm-export` | Receipt writes, stale or invalid confirmation and retry pass. ZIP confirmation updates the seven files together. |

## Scope parity and gaps

| Scope and acceptance | Observed locally | Remaining gap |
|---|---|---|
| F1 and D033 · Workspace and account access | Create, edit, reopen, private API, sign-in, sign-up, resend, recovery and sign-out. Old password rejected after reset. | **Gaps:** Hosted Auth and email delivery. Direct project index returns 404. Delete or archive needs approval. |
| F2, F3, F4, F8 · Clarification and review | Four generation stages, input disclosure, draft review, task graph checks and accepted-only handoff inputs. | **T13 blocker:** Gemini authorization, eligibility, free access, quota and live four-stage run. The local stub is a fixture. |
| F5, F7 · Progress and revisions | Reopen work, retain progress and reconfirm in order. | Hosted acceptance remains open. |
| F6, F9 · Export and freshness | Preview and download parity, seven ZIP entries, stale and current states, failed-confirmation recovery. | Hosted downloads remain open. |
| D032 · Personal AI | Disabled and enabled UI, simulated pairing, permit verification, model selection and saved generation output. | **Gaps:** Signed-out settings shell, actual browser-to-connector behavior and provider calls. |
| F10–F12 · P1 | No direct-impact flags, graph view or hosted account-wide selector in the audited build. | Deferred P1 scope. The feature-flagged personal connector implements a separate flow. |

## Browser and integration results

- Fresh browser contexts at 1280px and 375px showed a public home, client redirect from the project shell and private API HTTP 401. Signing out from the workspace redirected to sign-in. The same context received HTTP 401 on the project list API and was redirected again on direct brief revisit.
- Open signup passed. Short input returned 422, a simulated provider weak-password rejection reached the form, and mismatched passwords showed inline validation. Duplicate signup matched the generic success response and left the current session signed out. Resend replaced the fixture link. Invalid and superseded confirmation links displayed the error and resend action without granting access.
- Recovery requests for known and unknown addresses showed the same success copy. Simulated mail failure showed a retryable error. Invalid and superseded reset links exposed the new-link action. A regular session could not reset a password. A recovery-only browser received HTTP 401 on the private project API, a fresh context could not inherit recovery, the password update cleared recovery access and a replayed link returned 400. Old credentials failed and new credentials worked.
- The full workspace suite passed five fictional scenarios with create, brief, requirements, architecture, tasks, four stub stages, revision, exports, freshness and reload. It also covered keyboard actions, cross-owner access, rejected input and quota checks across the browser and integration suites.
- At 1280px and 375px the observed public pages, account forms, empty or blocked project screens and selected populated and error states had no horizontal document overflow. All 64 route-probe measurements fit. A 392-character accepted requirement wrapped at both widths. Two injected list failures produced loading and error states and recovered through Retry, by keyboard and click. Six project screens displayed their own loading and failed-read messages but lacked the list's inline Retry.
- AI connector checks at both widths verified flag-off copy, anonymous reachability of the enabled settings shell, a missing-connector error, simulated pairing, a verified permit, a saved questions draft and disconnect.

## Exact commands

The additional audit harnesses ran from temporary paths. The two variables below use the existing temporary Chromium and its shared libraries.

```bash
npm run check
npm run test:db
export PLAYWRIGHT_BROWSERS_PATH=/tmp/devblueprint-playwright
export LD_LIBRARY_PATH=/tmp/devblueprint-playwright/libs/usr/lib/x86_64-linux-gnu
npm run test:browser
bash /tmp/devblueprint-first-user/run-fixture.sh /tmp/devblueprint-first-user/account-audit.mjs > /tmp/devblueprint-first-user/account-results.txt 2>&1
bash /tmp/devblueprint-first-user/run-fixture.sh /tmp/devblueprint-first-user/route-audit.mjs > /tmp/devblueprint-first-user/route-results.txt
bash /tmp/devblueprint-first-user/run-fixture.sh /tmp/devblueprint-first-user/connections-audit.mjs
bash /tmp/devblueprint-ui-fixes/run-browser.sh
git diff --check
```

- `npm run check` passed type checking, lint, 32 unit tests and the production build. It skipped six database-dependent tests, which passed in `npm run test:db` after applying the migration.
- `npm run test:browser` passed all five end-to-end scenarios. The supplemental route, account, connector and Retry checks passed after correcting temporary harness timing and selector issues.
- Docker, PostgreSQL and Chromium worked for local verification. Hosted database connectivity, session refresh and actual Supabase email delivery were not exercised. The shell had no hosted Auth, database or Gemini configuration. No real email or AI provider requests were sent.

## Add or change before judge demo

1. **Choose and verify judge access.** For hosted self-service, verify registration settings, exact email template destinations and actual delivery to an external disposable address, then confirm, reset, sign out and reopen a private URL in a clean browser. For an invite-only demo, make that policy clear on `/` and `/sign-in` and offer the approved guided or runnable path. The home page should describe today's workflow and expose a sample handoff.
2. **Resolve the live Gemini gate or label the local demo.** Run the approved fictional workflow against the configured free-tier project once the permission and quota gates are met. Identify the fixture on the judge path whenever it is the available mode.
3. **Add `/projects/[id]` as a project entry and improve session navigation.** The bare path returns 404. Route it to the brief with ownership gating. Apply consistent page guards, including Connections. Preserve an approved internal return path after sign-in. Keep `DELETE /api/session` and the tested sign-out redirect. A standalone `/sign-out` page returned 404 and has no current caller.
4. **Keep email-link handling aligned with the deployed templates.** The existing fragment links land on `/sign-up` and `/reset-password`. Keep those paths if real delivery verifies them. Add `/auth/callback` only if the approved email flow needs a code-exchange landing. The path currently returns 404. No existing route needs a rename.
5. **Add inline Retry to project reads.** Use the working list pattern on the brief, requirements, architecture, tasks, generation and export manifest. Preserve user input on recovery. Keep receipt Retry as a separate action.
6. **Keep optional features out of the critical path.** Gate Connect AI and keep it out of the judge walkthrough until hosted pairing passes. Seek approval before adding a project archive or delete control and API. The current pilot provides administrative data removal.
