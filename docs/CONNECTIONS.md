# AI connections

## Hosted provider preferences · P1 proposal

P0 uses one server-configured provider. This proposal covers account-wide selection among developer-managed providers. The deployed feature flag controls the separately approved [temporary personal connections](#optional-personal-connections).

Each account selects an enabled provider for all projects. The developer supplies server-side credentials and covers usage. No local setup, key entry or shared user accounts.

## Page layout

| Area | Content and action |
|---|---|
| Current provider | Provider, model, who pays and a link to usage terms. Show “Choose a provider” when nothing is selected. |
| Provider list | One card per supported provider. Show availability and a selection action. Never imply a successful test from configuration alone. |
| Data disclosure | Show the recipient, free-tier data handling where applicable and a warning against sensitive inputs. Display the exact fields again before generation. |
| Connection feedback | Distinguish missing configuration, invalid credentials, quota exhausted and temporary failure. Offer manual retry or an explicit switch. |

## Interaction rules

1. Open /settings/connections from project navigation or the generation screen. Return to the same project and stage after selection.
2. Show configured availability without making paid test requests. The developer tests both integrations before enabling them.
3. Save the selection for the signed-in account across all projects, tabs and devices. Require an explicit first selection. Other accounts retain their own choices. Show the choice on every generation confirmation. Changing the choice never changes saved drafts, approvals, task statuses or export freshness.
4. If generation fails, keep input available. Never retry through another provider without explicit user action. Editing and exports remain available offline from AI services.

## Pilot boundary

Use a fixed list of supported AI providers and one model per provider. Enable each provider only after testing the four existing stages against the same Zod schemas and approval rules. Avoid arbitrary endpoints, provider-specific project formats and automated failover.

Before enabling Gemini, confirm hackathon eligibility, participant age and region, [data terms](https://ai.google.dev/gemini-api/terms) and [available quota](https://ai.google.dev/gemini-api/docs/rate-limits). Recheck OpenAI pricing and obtain budget approval before enabling it.

## Credential boundary

Keep developer-managed keys in server secrets. Keep keys out of preferences, browser responses, prompts, exports and logs. Rotate or revoke separately.

## Account preference

- Store one provider ID per authenticated subject in a separate preference record. Absence means no selection. Delete it during account cleanup. Keep credentials, project revisions and exports out of this record.
- GET /api/connections returns the caller’s selection and eligible provider metadata. PUT /api/connections accepts only a provider ID and returns the updated selection. Derive the owner from the verified session.
- Apply the account choice to all four generation stages. Send the provider shown at confirmation as expectedProvider. Before dispatch, compare it with the saved choice and recheck availability. On mismatch stop and ask for fresh confirmation. If unavailable, block generation and offer selection. Never route to a default. In-flight requests remain with the confirmed provider.
- Clear cached preferences at sign-out. Test two accounts in the same browser choosing different services, persistence after sign-in, stale tabs, a disabled provider and unchanged project revisions and export digests.

## Optional personal connections

The user approved the implementation of temporary personal keys with app-managed Gemini as the initial default. The optional connector is distinct from the original server-managed provider preference proposal above.

Set `DEVBLUEPRINT_PERSONAL_AI=1` and a private random `DEVBLUEPRINT_PERSONAL_SIGNING_SECRET` of at least 32 characters on the host to enable personal generation. The existing Gemini environment settings continue to configure app-managed generation.

Run `npm run ai:connect` to connect to the hosted DevBlueprint workspace, or pass the exact workspace origin after `--` for a different deployment. Enter the key at the loopback URL printed by the connector, then paste its pairing code in **Connect AI**. Select a connected model in **Generate drafts**. Use a browser that supports loopback permission prompts. API keys stay in connector memory and are cleared on disconnect or shutdown. The hosted browser tab keeps the pairing code and model preference for that tab. It never receives the API key. OpenAI availability and charges depend on the user's own API account.

Personal drafts use the same revision and output validation as app-managed drafts. A personal request never automatically retries against the app-managed key.
