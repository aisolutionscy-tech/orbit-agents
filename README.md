# Orbit Agents

Orbit Agents is a local-first, provider-neutral workspace for planning, routing, reviewing, testing and safely orchestrating specialized AI agents.

The system is designed around explicit work orders, role-based permissions, versioned artifacts, evidence-backed quality gates and human-controlled releases. Its long-term goal is dependency-aware parallel execution across cloud providers and local models—not simply sending the same prompt to several models.

## Current status

**Foundation / pre-alpha.** Product research, the approved behavioral baseline, architecture decision package, UI prototype and implementation backlog are present. Production implementation has not started, and ADR-001 through ADR-008 remain pending human approval.

Nothing in this repository should be represented as a working multi-agent platform until the corresponding acceptance tests pass.

## Planned stack

The owners are proposing a single-language TypeScript stack:

- Node.js Active LTS and TypeScript strict mode
- Fastify API
- React, TypeScript and Vite frontend
- SQLite with WAL and foreign keys
- Drizzle ORM and Drizzle Kit
- Zod contracts
- Vitest and Playwright
- Docker Compose for local deployment

This replaces the provisional Python/FastAPI proposal in the original handoff only after ADR-001 is explicitly accepted by the maintainers.

## Delivery sequence

1. **Foundation:** repository rules, ADR review, monorepo scaffold and deterministic fake provider.
2. **M1 — Specification slice:** local authentication, protected credentials, one real provider, Coordinator, Product Owner, Reviewer, work-order approval and versioned specification artifacts.
3. **M2 — Sequential software-delivery MVP:** project import, isolated development, integration, trusted QA evidence, persistent defects and release gates.
4. **V1 — Parallel and multi-provider:** dependency-aware parallel scheduling, deterministic integration, a second provider, model matching, budgets and cancellation.

Parallel execution is deliberately deferred until the sequential workflow, isolation, idempotency, cancellation and QA evidence are proven.

## Repository map

```text
docs/
  adr/          Human-owned architecture decisions
  design/       Navigable UI prototype and design notes
  reference/    Approved behavioral baseline and decision package
  tasks/        Dependency-ordered M1, M2 and V1 work packages
```

The implementation monorepo will add `apps/`, `packages/` and `tests/` through the BOOT-001 pull request.

## Important API note

Consumer subscriptions such as ChatGPT Plus/Pro, Claude Pro, Gemini consumer plans and GitHub Copilot Pro do not automatically provide API credentials or usage credits. Orbit Agents treats every connection explicitly as a provider API key, compatible endpoint, local runtime or confirmed free tier.

## Security position

- Never commit credentials, tokens, cookies, user prompts or private artifacts.
- Treat imported repositories, model output and generated patches as untrusted.
- Workers cannot access credential or session APIs.
- Host-facing services bind to loopback by default.
- Models cannot approve their own work orders, declare their own QA success or merge their own patches.
- Tests must not call paid providers unless a human explicitly opts into a separate integration run.

See [SECURITY.md](SECURITY.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/GOVERNANCE.md](docs/GOVERNANCE.md).

## License

No open-source license has been selected yet. The code is publicly visible but remains under default copyright until both maintainers approve a license decision.
