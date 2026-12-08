# Agent Working Rules

These rules apply to every coding agent and human contributor.

1. Read the target task, its dependencies, the signed ADRs and relevant approved baseline sections before editing.
2. Product/security invariants in `docs/reference/APPROVED_BASELINE.md` remain authoritative. Signed ADRs control implementation technology.
3. Never accept or sign an ADR on behalf of a human.
4. Work on one focused task and one short-lived branch. Do not expand into successor tasks.
5. Do not call real providers from automated tests. Use deterministic fakes.
6. Never commit secrets, `.env` files, prompt content, user artifacts or credentials.
7. Validate all external input at boundaries. Normalize provider-specific failures before they enter orchestration.
8. No agent may approve its own work order, merge its own pull request or claim QA success without runner evidence tied to the exact candidate.
9. Run formatting, lint, typecheck, unit/integration tests, build and relevant E2E checks before handoff.
10. Report exact commands, changed files, failures, risks and reviewer decisions. Never invent passing evidence.

Owner pre-authorization and working modes are defined in `docs/GOVERNANCE.md`. They never relax rules 3 and 8.

If requirements conflict, stop and document the conflict rather than weakening a security or completion gate.
