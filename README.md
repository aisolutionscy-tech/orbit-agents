# Orbit Agents

Orbit Agents is a local-first, provider-neutral workspace for planning, routing, reviewing, testing and safely orchestrating specialized AI agents.

The system is designed around explicit work orders, role-based permissions, versioned artifacts, evidence-backed quality gates and human-controlled releases. Its long-term goal is dependency-aware parallel execution across cloud providers and local models—not simply sending the same prompt to several models.

## Current status

**Foundation / pre-alpha.** A reversible TypeScript demo scaffold is available alongside the approved behavioral baseline, architecture decision package, UI prototype and implementation backlog. The owner accepted [ADR-001–008](docs/adr/README.md), the local deployment selection and OpenAI API as the first M1 provider. ARCH-01 becomes complete, and BE-01 may begin, only after the provider-selection record is independently reviewed and merged; provider credentials and implementation verification remain outstanding. This scaffold is not a working multi-agent platform.

Nothing in this repository should be represented as a working multi-agent platform until the corresponding acceptance tests pass.

## Selected stack

The owner accepted a single-language TypeScript stack, superseding the original Python proposal:

- Node.js 24 and TypeScript strict mode
- Fastify API
- React, TypeScript and Vite frontend
- SQLite with WAL and foreign keys
- Drizzle ORM and Drizzle Kit
- Zod contracts
- Vitest and Playwright
- Local browser application and API on the same IPv4 loopback origin

Windows 11 and Ubuntu 24.04 LTS are the M1 development/test targets; macOS packaging is deferred until the sequential MVP is stable. Persistence, authentication and encryption implementation verification remains outstanding. Container service identities must be authenticated when containers are introduced.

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

The scaffold adds `apps/api`, `apps/web`, `packages/contracts`, `packages/providers` and `tests/e2e`.

## Local development

Use Node.js 24 and Corepack (or pnpm 12.23.0). From the repository root:

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://127.0.0.1:5173`. The development UI proxies API requests to `127.0.0.1:3000`. To verify the scaffold:

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install --with-deps chromium
pnpm test:e2e
```

The smoke test requires the preceding build and runs the production web bundle
through Vite's loopback preview, with desktop and mobile Chromium projects. It
captures a successful principal-flow screenshot and trace for each project;
failures retain screenshots, traces and videos. `playwright-report/` and
`test-results/` contain the local evidence. The capabilities shown in that
flow are intercepted test data, not a production session or provider.

CI uploads `web-build`, `principal-flow-screenshots`, and
`playwright-evidence` artifacts, retained for seven days. To inspect the
downloaded and extracted `web-build` without a checkout, run:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory /absolute/path/to/extracted/web-build
```

Open `http://127.0.0.1:4173`. This static-only preview has no API proxy, so
system status is unavailable and capabilities remain unavailable. For the
API-backed production preview from a checkout, run these commands in separate
terminals after `pnpm build`:

```sh
pnpm --filter @orbit/api start
pnpm --filter @orbit/web exec vite preview --host 127.0.0.1 --port 5173 --strictPort
```

The API also runs with `pnpm --filter @orbit/api start`; `PORT` can select its port, but the development proxy uses port 3000. Binding is fixed to IPv4 loopback, and the API accepts only the exact `127.0.0.1:<port>` Host (or `127.0.0.1` for the HTTP default port 80). `/health` is unauthenticated and returns only liveness and version. `/api/v1/capabilities` returns a typed 401 by default: production has no authentication implementation or bypass. Tests inject an in-memory principal into the app factory or mock the browser response; neither is exposed by startup. The fake provider makes no network requests and all provider connections are demo/unavailable. Do not deploy this scaffold as a production service; local sessions, CSRF and the remaining security controls are future work.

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
