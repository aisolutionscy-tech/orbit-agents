# Orbit Agents / Multi-Agent Workspace

## The prompt to give GitHub Copilot

Use this as the description of the first GitHub issue, then assign that issue to Copilot. Before doing so, extract `tasks_v1.zip` into the repository and add the supplied HTML prototype under `docs/design/`.

Replace `[OWNER_GITHUB_USERNAME]` and `[FRIEND_GITHUB_USERNAME]` before using it.

---

You are the coding agent for a new public repository provisionally named **Orbit Agents**. The product is also described in the reference material as **Multi-Agent Workspace**.

The repository is jointly maintained by:

- `[OWNER_GITHUB_USERNAME]`
- `[FRIEND_GITHUB_USERNAME]`

Your job in this first task is to create a professional, secure, testable repository foundation and one minimal working vertical slice. Do not attempt to build the complete platform in one pull request.

### Product vision

Build a friendly, local-first workspace in which a user connects AI providers using their own API credentials or local model runtimes. A Coordinator converts the user's goal into an explicit, versioned work order. Specialized agents receive roles, capabilities, permissions, and bounded tasks. The backend decides which work can run in parallel, collects structured outputs, enforces review and QA gates, and produces an auditable result.

The long-term value is not merely sending the same prompt to many models. It is:

1. decomposing work into a dependency graph;
2. matching each task to a suitable role/model using capability, cost, latency, context-window, privacy, and availability metadata;
3. running only dependency-independent work concurrently;
4. validating outputs with schemas, reviewers, tests, and deterministic completion gates;
5. learning transparent, reversible user preferences from feedback and outcomes.

“Learns from user experience” means an opt-in preference and routing system that records signals such as accepted or rejected suggestions, task quality, cost, latency, retries, and preferred providers. It must be inspectable, resettable, exportable, and auditable. It must not secretly train on user content, modify its own source code, weaken permissions, merge its own pull requests, or perform hidden autonomous actions.

### Important commercial/API reality

Do not assume consumer subscriptions provide API access. ChatGPT Plus/Pro, Claude Pro, Gemini consumer plans, GitHub Copilot Pro, and similar subscriptions do not automatically include provider API credits or keys. Model connections must be represented as separate capabilities:

- provider API key;
- compatible API endpoint;
- local runtime such as Ollama;
- explicitly supported free tier, if the provider actually offers one.

Never claim that every displayed provider is implemented. The UI may show a catalog, but the backend must expose whether an adapter exists, whether credentials are valid, which models are available, and what the expected cost/privacy boundary is.

### Authoritative material and precedence

Read these files before changing code:

1. signed ADRs under `docs/adr/`;
2. `docs/reference/APPROVED_BASELINE.md`;
3. `docs/reference/ARCH-01_DECISION_PACK.md`;
4. the target task under `docs/tasks/`;
5. the design prototype/specification under `docs/design/`;
6. this issue.

Product behavior and security invariants in the approved baseline remain authoritative. However, the old handoff contains a provisional Python/FastAPI stack that conflicts with the final project direction. Prepare ADR-001 with the following replacement proposal:

- Node.js Active LTS, pinned in the repository;
- TypeScript with strict mode;
- Fastify API;
- React + TypeScript + Vite frontend;
- SQLite with WAL and foreign keys enabled;
- Drizzle ORM and Drizzle Kit migrations;
- Zod schemas shared at API boundaries;
- Vitest for unit/integration tests;
- Playwright for browser E2E tests;
- Docker Compose for the supported local deployment.

Translate Python-specific implementation references such as FastAPI, Pydantic, SQLAlchemy, Alembic, and pytest to the TypeScript equivalents above. Do not alter the approved product requirements, state machines, authorization boundaries, artifact provenance, QA evidence rules, or completion gates.

ADR-001 through ADR-008 require explicit human acceptance. An AI agent may draft or update them but must never sign, accept, or imply owner approval. Do not begin later architecture-dependent implementation unless the repository already contains an unambiguous human sign-off. For this first pull request, architecture-dependent code must be limited to a reversible scaffold and fake/local test adapters.

### Target repository architecture

Use a pnpm workspace monorepo with a simple structure similar to:

```text
apps/
  web/                 React/Vite user interface
  api/                 Fastify control plane
packages/
  contracts/           Zod schemas and shared TypeScript types
  db/                  Drizzle schema, migrations, repositories
  orchestrator/        Work-order state machine and DAG contracts
  providers/           Provider interface and fake adapter
  ui/                  Shared accessible UI components
tests/
  e2e/                 Playwright tests
docs/
  adr/
  design/
  reference/
  tasks/
  architecture/
.github/
  ISSUE_TEMPLATE/
  workflows/
```

Keep boundaries explicit. Provider SDK types must not leak into orchestration or UI contracts. Every provider adapter must normalize capabilities, usage, cost metadata, finish reasons, and typed errors. No credential may be returned to the frontend, written to logs, committed to Git, placed in test fixtures, or stored in browser storage.

### Delivery roadmap

Preserve this order:

- **Phase 0 — Repository foundation:** documentation, signed-decision workflow, monorepo scaffold, contribution rules, CI, fake provider, and minimal UI/API health flow.
- **M1 — Specification slice:** authenticated local owner, credential protection, one real provider chosen by the owners, Coordinator, Product Owner, Reviewer, explicit work-order approval, versioned artifacts, deterministic specification-review gate, backup/restore, and evidence-backed tests.
- **M2 — Sequential software-delivery MVP:** project import, isolated developer workspace, UI/UX artifacts, developer, integration, trusted QA runner, persistent defects, retest loop, and complete sequential Coordinator-to-QA release gate.
- **V1 — The parallel/multi-provider release:** dependency-aware parallel task scheduler, non-overlapping file ownership, deterministic join/integration, second provider, model capability matching, budgets, cancellation, and graceful degradation.

Do not implement V1 parallel execution before M2 release acceptance. You may define interfaces and document the roadmap, but do not pretend concurrency is safe before isolation, leases, idempotency, cancellation, integration, and QA evidence are working sequentially.

### First pull request: exact scope

Create only the following:

1. A clear `README.md` explaining the problem, architecture, phased roadmap, local development, security position, and current status without marketing unsupported functionality.
2. `AGENTS.md` containing cross-agent engineering rules.
3. `.github/copilot-instructions.md` containing concise repository-wide Copilot instructions.
4. `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, and `docs/GOVERNANCE.md` for two-maintainer collaboration.
5. An ADR template plus draft ADR-001 through ADR-008. Keep every decision `Proposed` unless a human-authored repository record already accepts it.
6. A pnpm TypeScript monorepo scaffold using the target structure above.
7. A minimal Fastify API with:
   - `/health`;
   - a versioned `/api/v1/capabilities` response;
   - a consistent typed error envelope;
   - safe defaults that bind only to loopback in local mode.
8. A minimal React UI derived from the supplied prototype, with working navigation for Workspace, Agents, Projects, and Settings. Clearly label unimplemented provider connections as unavailable/demo rather than connected.
9. A fake provider adapter used only by tests and local demo mode. It must support deterministic responses, typed failures, timeout simulation, usage metadata, and cancellation without making network calls.
10. Shared Zod contracts for health, capabilities, provider metadata, and API errors.
11. CI for install, formatting check, lint, typecheck, unit tests, build, and a small Playwright smoke test. Use pinned action versions and least privilege.
12. `.gitignore`, `.editorconfig`, `.env.example` containing names only, and scripts for `dev`, `build`, `lint`, `typecheck`, `test`, and `test:e2e`.
13. Pull-request and issue templates for feature, bug, security-sensitive change, ADR, and implementation task.
14. `docs/BACKLOG.md` mapping the supplied task files to the TypeScript stack without weakening their acceptance criteria. Do not rewrite the approved baseline.
15. A release plan for `v0.1.0-alpha.1`; do not publish or tag the release in this task.

### Collaboration and merge rules

Document these rules; do not claim GitHub settings were configured unless a human actually configured them:

- `main` is protected and receives changes only through pull requests.
- At least one human approval is required.
- Security, authentication, provider credentials, orchestration, migrations, and release changes should be reviewed by the other maintainer.
- Required checks: formatting, lint, typecheck, unit/integration tests, build, and E2E smoke test.
- Resolve review conversations before merge.
- No force pushes or branch deletion on `main`.
- No agent may approve or merge its own work.
- Use short-lived branches and small issues; one Copilot task should produce one focused pull request.
- Use semantic versioning and keep release notes evidence-based.

Do not invent GitHub usernames in `CODEOWNERS`. If the two valid usernames are available, add both; otherwise document the exact manual step in `docs/PROJECT_SETUP.md`.

### Security and safety requirements

- Public repository: never commit API keys, tokens, cookies, user prompts, private artifacts, production data, or `.env` files.
- Treat imported repositories, prompts, model output, generated patches, and downloaded files as untrusted input.
- Never execute model-generated shell commands without an explicit allowlisted tool contract and isolated workspace.
- Never allow a worker to read credential/session APIs or arbitrary host files.
- Never expose internal container ports to the host/LAN. Host-facing services bind to `127.0.0.1` by default.
- Do not use real paid provider calls in automated tests.
- Do not log secrets or full sensitive prompts. Add redaction tests for any logging path introduced.
- No model or Coordinator can approve its own work order, declare its own QA success, or merge a generated patch.
- Behavioral completion requires evidence tied to the exact candidate hash; an AI statement that tests passed is not evidence.
- Provider retries must distinguish safe-to-retry failures from uncertain outcomes that could duplicate cost.

### Quality bar

- TypeScript strict mode; avoid `any` unless isolated and justified.
- Favor small modules, dependency inversion, and deterministic tests.
- Validate all external input at boundaries.
- Accessibility: keyboard navigation, visible focus, semantic labels, dialog focus management, reduced-motion support, and asynchronous status announcements.
- Tests must include positive, negative, authorization, error, and regression paths appropriate to the touched code.
- No placeholder tests that always pass.
- No large generated lockfile-independent changes unrelated to this task.

### Required working method

Before implementation:

1. Inspect the repository and reference files.
2. Summarize your understanding.
3. List conflicts or missing files.
4. Propose a file-level plan for this pull request.
5. Continue only within the first-pull-request scope above.

During implementation, keep commits logically separated. Do not modify the approved baseline merely to remove conflicts. Record stack translations in ADRs and `docs/BACKLOG.md`.

Before finishing:

1. run every relevant formatter, lint, typecheck, unit test, build, and E2E smoke test;
2. report exact commands and results;
3. list changed files;
4. list remaining risks and decisions requiring both maintainers;
5. provide a proposed pull-request title and description;
6. stop for human review—do not merge, release, call real providers, or mark ADRs approved.

If the approved baseline, decision pack, task package, or UI prototype is missing, do not invent their contents. Complete only the generic repository foundation that does not depend on them, list exactly what is missing, and stop before architecture-dependent implementation.

---

## Human setup after Copilot opens the pull request

1. Review the PR together; do not merge just because checks are green.
2. Add both GitHub accounts as collaborators with write access.
3. Protect `main`: PR required, one human approval, required CI checks, resolved conversations, no force push, no deletion.
4. Replace any username placeholders and add both maintainers to `CODEOWNERS`.
5. Decide the license before the first public release. Apache-2.0 is a practical permissive default with an explicit patent grant; AGPL-3.0 is stronger if you want hosted modifications to remain open. Do not let Copilot choose the legal policy silently.
6. Jointly sign ADR-001 through ADR-008 in a human-reviewed PR.
7. Create the first implementation issue from `ARCH-01A`; assign only that focused issue to Copilot.
8. Target the first honest release as `v0.1.0-alpha.1`, not `v1.0.0`.

## Recommended repository description

> Local-first, provider-neutral AI workspace that plans, routes, reviews, tests, and safely orchestrates specialized agents—with auditable work orders and human-controlled releases.

## Suggested repository topics

`multi-agent` · `ai-orchestration` · `typescript` · `fastify` · `react` · `local-first` · `llm` · `developer-tools` · `playwright` · `sqlite`
