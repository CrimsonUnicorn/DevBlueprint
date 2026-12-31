# Documentation reconciliation

> Read docs/PROGRESS.md, docs/SCOPE.md, docs/DECISIONS.md, docs/API.md, docs/REQUIREMENTS.md, docs/PILOT.md, and evidence/README.md. Stay within the current approved IMPLEMENT phase, edit documentation/evidence only (no app code changes), and do not stage, commit, or push.
>
> Reconcile these documentation discrepancies:
> 1. docs/SCOPE.md (Feasibility estimate): State clearly that the current plan superseded the earlier two-provider D029 schedule (per D030), not a single-provider estimate.
> 2. docs/API.md (Introduction): Clarify that public registration is deployment-controlled via Supabase settings (per D033), while the private pilot keeps registration disabled.
> 3. docs/REQUIREMENTS.md (Account access acceptance & F1/sign-out): Add post-sign-out redirect/session-invalidation checks, expired/invalid confirmation-link handling, and record that project deletion/archiving is an open decision pending human approval.
> 4. docs/PROGRESS.md & docs/PILOT.md (Gemini permission gate): Clearly separate the recorded user runtime confirmation from official written organizer/rule verification, keeping live quota and free-tier checks pending.
>
> After editing:
> - Verify all relative Markdown links and heading anchors in docs/ and AGENTS.md.
> - Run git diff --check.
> - Report changed files, remaining unresolved decisions (especially project deletion), and evidence updates.
