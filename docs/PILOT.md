# Pilot operating decisions · recommended for approval

One developer, five invited testers, one hosted environment and a 30-day pilot starting on first invitation. Check prices and service terms again before provisioning. All figures are USD estimates before taxes. No account, spending or deployment has been authorized.

## Hosting

Run one [Next.js Node web service on Render](https://render.com/docs/deploy-nextjs-app) using its included domain and HTTPS. Start on [Free](https://render.com/docs/free). After 15 minutes idle the service can spin down. Open the workspace and check sign-in, database and a test export before each presentation. Keep a sanitized example ZIP locally as a demo fallback. Keep no persistent files on the web host.

Use one nearby [Supabase Free](https://supabase.com/pricing) project for PostgreSQL and Auth. The 500 MB database allowance is ample for this trial with small documents. Check usage weekly. Free projects can pause after one inactive week. Restore before rehearsals. Use the [Prisma connection guide](https://supabase.com/docs/guides/database/prisma) with a small shared connection pool on the long-running server. Keep the migration role separate from the runtime role. Disable the [Data API](https://supabase.com/docs/guides/database/hardening-data-api) because Prisma is the sole project data path.

Use free hosting for testing. If cold starts disrupt rehearsals, request approval for the [Render $7/month instance](https://render.com/pricing) for the demo month. This improves availability, not RAM. Check build and runtime memory before committing. Vercel is convenient for Next.js, but its [Hobby terms](https://vercel.com/legal/terms) include use restrictions and content processing considerations. Render keeps the same Node process model locally and remotely. Avoid a second hosted database or paid deployment until needed.

## Access and data handling

- Use a dedicated pilot project with [public signup disabled](https://supabase.com/docs/guides/auth/general-configuration). Disable anonymous access and unused providers. Pre-create one account per tester and one for the developer using administrative controls. Use confirmed email/password accounts, verify participant identity privately and provide unique initial credentials through a secure channel. Have users change credentials before entering data. Handle resets manually after verifying identity. No shared login, custom SMTP, public demo account, teams or invite interface.
- Use [Supabase SSR authentication](https://supabase.com/docs/guides/auth/server-side/nextjs) with HTTPS cookies and server-side getUser for current identity once per private request. Pass that subject through the owner checks. Deny access on authentication failure. Never ship database credentials or administrative keys to the browser. Remove access on withdrawal. Judges get a guided demo unless event rules require another arrangement.
- Before onboarding, disclose hosting, AI submission, export limitations, the end date and the developer contact for removal. Use fictional data only. Prohibit credentials, proprietary code and personal information in project text. Authentication identifiers remain with Supabase and the owner ID is stored with projects. Keep prompt bodies, model output, user identifiers and tokens out of application logs. No analytics or external log service.
- A verified removal request triggers manual deletion of that subject's projects, embedded receipts, individual usage records and Auth account within 48 hours. Retain the anonymous global call count until shutdown. Verify absence by ID. Preserve only anonymized test results in hackathon evidence.
- Remind participants to download before the end date. Close access on day 30, disable generation, revoke the provider key and remove remaining active project data, receipts, usage and identities within 48 hours. Verify empty tables and remove pilot resources. Record only date, counts and outcome. No scheduled cleanup service. No recovery guarantee. Local downloads, provider logs and backups have separate lifecycles.

## Hosted generation · one P0 provider

Prefer Gemini with a dedicated developer-managed free-tier key. Keep generation disabled until all checks pass.

1. Verify the official hackathon rules or get organizer confirmation that Gemini is allowed for runtime generation. Record the source and date. Codex development evidence is separate from runtime provider eligibility.
2. Verify [Google terms](https://ai.google.dev/gemini-api/terms) for the developer and participants, including age, professional use and regional restrictions. Limit the pilot to eligible adults. Disclose possible human review and product improvement use of unpaid inputs and responses. Send only disclosed fictional project fields, including for token counting.
3. Confirm a [free-tier text model](https://ai.google.dev/gemini-api/docs/pricing) with [structured output](https://ai.google.dev/gemini-api/docs/structured-output), check [actual project quotas](https://ai.google.dev/gemini-api/docs/rate-limits) and verify all four stages with sanitized examples. Record the model and results before release.

Target $0 in AI charges. Do not enable paid usage. If Gemini is ineligible, unavailable or insufficient, request approval for a compliant substitute and any required budget before live use. D022's OpenAI estimate is historical. The second integration and provider choice are P1.

## Usage limits

Apply the stricter of actual provider limits and internal safeguards. Allow 12 attempts per user per UTC day, 160 overall and no tester attempts after 140. Identify the developer by server-configured Auth subject. Reserve counts atomically before dispatch, including failures. No automatic retries or resets on deployment. Fail closed on counter errors. Limit input to 8,000 tokens including instructions and schema and output to 4,000 tokens, subject to model support. Verify counting and output controls before activation.

The [44-attempt baseline](PLAN.md) is a planning estimate. Token counting may consume additional provider requests. Check per-minute and daily headroom before demonstrations. When blocked, explain the limit and keep manual editing and export available. Never silently switch services. Review anonymized usage daily during testing.
