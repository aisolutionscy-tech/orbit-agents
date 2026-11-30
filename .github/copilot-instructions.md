# Orbit Agents Copilot Instructions

- Start from the assigned issue/task. Read `AGENTS.md`, signed `docs/adr/` decisions, named dependencies and relevant approved-baseline sections.
- Use TypeScript strict mode. The proposed stack is Node.js, Fastify, React/Vite, SQLite/Drizzle, Zod, Vitest and Playwright, subject to ADR-001 approval.
- Keep changes small, typed and deterministic. Avoid `any` unless isolated and justified.
- Do not modify the approved baseline to make implementation easier.
- Never add real API keys, paid provider calls, secrets or sensitive fixtures.
- Every behavior change needs positive, negative and regression coverage appropriate to its risk.
- Provider SDK types must not leak into orchestration or UI contracts.
- Do not self-approve ADRs, work orders, QA gates, pull requests or releases.
- Finish with exact commands/results, changed files, remaining risks and a reviewer handoff.
