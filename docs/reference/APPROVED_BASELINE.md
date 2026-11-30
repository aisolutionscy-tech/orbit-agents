# Multi-Agent Workspace — Combined Product Specification & Milestone 1 Architecture

**Bundle version:** 1.0  
**Product baseline:** Approved Epic V2.1 (preserved verbatim below)  
**Technical architecture:** Milestone 1 technical design (proposed; pending ADR approval; preserved verbatim below)

> **Reading and authority guide for implementation agents:** Part A contains the approved, normative product requirements. Part B contains proposed technical implementation choices and work packages. When Part B proposes a choice not yet approved, treat it as a proposal, not a modification of Part A. If a genuine conflict is found, follow Part A and surface the conflict for architecture review. The two original documents are embedded without textual changes; their references to separate files and change-management rules still apply. This combined file is a distribution convenience, not an approval of outstanding ADRs.

## Contents

- [Part A — Approved V2.1 Product Epic, UX & Runtime Contracts](#part-a--approved-v21-product-epic-ux--runtime-contracts)
- [Part B — Milestone 1 Technical Architecture & Implementation Plan](#part-b--milestone-1-technical-architecture--implementation-plan)

---

# Part A — Approved V2.1 Product Epic, UX & Runtime Contracts

# Multi-Agent Workspace
## Product Epic, UX Specification, Workflow Model, and Agent-Ready Build Specification

**Document status:** Revision 2.1 — technical-design baseline; four remaining review contracts reconciled  
**Audience:** Product, UX/UI, frontend, backend, AI orchestration, QA, implementation agents  
**Working title:** Multi-Agent Workspace  
**Architecture baseline:** Authenticated local single-user MVP with loopback-bound API, origin/host/CSRF and DNS-rebinding protection; hosted multi-tenant deployment deferred.  
**Primary concept:** Bring-your-own-model-key workspace where a user creates constrained AI workers and delegates a software/product task through a managed multi-agent delivery pipeline.

---

# 0. Runtime Semantics & Trust Boundaries — Normative Revision 2.1

**Authority:** All sections in this revision are reconciled. Section 6 and Section 48 define MVP scope; Section 50 defines milestones. Multi-developer examples elsewhere describe V1 unless specifically identified as MVP. The deterministic backend policies and gate evaluator are authoritative over model output.

## 0.1 Local deployment, authenticated API and ownership (normative)

**Chosen MVP mode:** local, single-user, self-hosted. Backend listeners default to `127.0.0.1` only; enabling `::1` must use an explicit validated dual-stack configuration. Binding to loopback reduces exposure but **is not an authentication mechanism**. Every application API, stream, WebSocket upgrade, artifact download and admin/credential endpoint requires an authenticated local session, except the minimal one-time bootstrap endpoints.

**Bootstrap:** On first launch the local backend generates a cryptographically random, single-use bootstrap secret with at least 128 bits of entropy and displays it **only in the launching terminal or OS-protected installer flow**, never in an unauthenticated browser API response. It expires after 10 minutes and is invalidated immediately after one successful session bootstrap. The user enters it through the local setup page, which exchanges it for a session; subsequent restarts require a fresh login with an owner-controlled local unlock secret stored as a salted memory-hard password hash (or an OS-backed secure authentication mechanism). No remote registration or hosted login exists in MVP. The bootstrap endpoint has an explicit minimal route allowlist, rate limits and an atomic one-time consume operation.

**Session and browser security:** Use an opaque random session ID in a `Secure` (when HTTPS), `HttpOnly`, `SameSite=Strict` cookie, with explicit server-side expiry, revocation, and rotation on authentication. For HTTP loopback mode use `HttpOnly; SameSite=Strict` and document the absence of `Secure`; never weaken to non-loopback HTTP. Every state-changing browser request also carries a synchronizer CSRF token or properly bound double-submit token; the server verifies the token and a same-origin `Origin` header. Block missing or `null` origins for browser mutations. Read-only HTTP endpoints still require authentication. Do not use wildcard CORS. Prevent WebSocket cross-site hijacking by validating session, `Origin` and CSRF-equivalent handshake proof before upgrading. SSE/streaming endpoints also require authenticated session. Never persist session/bootstrap secrets in provider logs, artifacts or browser localStorage.

**Origin, Host and DNS rebinding:** Maintain a fixed allowlist of exact trusted loopback `Host` authority values including the configured port (e.g., `127.0.0.1:<port>`); compare normalized host/authority and reject arbitrary hostname aliases, forwarded hosts and unexpected ports. Require browser `Origin` to match the configured app origin for state-changing calls and WebSocket upgrades. Ignore untrusted `X-Forwarded-*` headers. Do not enable cross-origin requests from arbitrary web pages. Explicitly reject DNS names resolving to loopback unless deliberately trusted by a future authenticated reverse-proxy deployment; apply DNS-rebinding regression tests. Security headers should include a restrictive CSP, `frame-ancestors 'none'`, and `X-Content-Type-Options: nosniff`.

**Container boundary:** The host-facing port may be published only to `127.0.0.1` (not `0.0.0.0`). Inside Docker Compose, private backend/internal-service ports stay on private networks and are **never exposed to the host or LAN** by default. Other containers require a dedicated mutually authenticated service identity (e.g., scoped rotating service token over private network); neither shared network membership nor localhost inside a container grants access. Worker sandboxes cannot directly access credential/session APIs or internal control-plane services. Remote Docker hosts, bridged LAN access, public reverse proxies and multi-user tenancy are unsupported in MVP and must fail closed.

**Resource ownership:** A single local owner identity is provisioned during setup. All persisted entities have `owner_id`, directly or through checked parent FK relationships. Every user-facing read/write and scheduler operation validates owner consistency; resolve owner only from the authenticated server-side session, never request body or caller-supplied IDs. For hosted deployment, explicit tenant identity and cross-tenant authorization testing are prerequisites, not a toggle.

## 0.2 Isolated task workspaces, dependency candidates and patches (normative)

The project starts with an immutable **root candidate** (source-tree snapshot and cryptographic content hash). Each Developer task receives a fresh isolated copy-on-write workspace, a scoped file allowlist, read-only inputs, narrow tools, execution resource limits and a **task base candidate hash** recorded on its `ExecutionAttempt`. No developer writes to a shared worktree or another task's workspace.

**Task base construction:** Immediately before a task becomes runnable, the deterministic candidate builder constructs its base from the root candidate plus **all approved patches in its transitive dependency closure**, applied in deterministic topological order, breaking independent ties by stable task ID. If the dependency frontier has already been materialized as a validated integration candidate, reuse that exact content-addressed candidate. A dependent task such as frontend DEV-102 must therefore see the validated API output of prerequisite backend DEV-101; it must **not** run against the root alone. An attempt persists `root_candidate_hash`, `task_base_candidate_hash`, ordered `dependency_patch_hashes`, and `dependency_candidate_hashes`. Dependency outputs are eligible only after manifest verification and candidate validation; quarantined/superseded/unapproved patches are excluded.

**Patch contract:** Each task emits a content-addressed patch/file bundle with producer task/attempt IDs, base hash, changed paths and per-file hashes, deletion/rename details, file ownership scope and validation evidence. Enforce normalized paths, no path escape/symlink traversal, no forbidden mounts and no unapproved overlap before promoting the patch. Source artifacts are immutable; replacement generates a new version/hash.

**Integration and differing bases:** Integration builds a fresh candidate from the root, reconstructing the approved DAG in deterministic dependency order. A patch may apply directly only when its declared base hash equals the current integration ancestor expected for its dependency frontier. For independent parallel branches with different bases, attempt a deterministic **three-way rebase/replay** using the patch's recorded task base, the candidate ancestry and the target candidate. A clean replay must generate a *new* patch manifest with `rebased_from_patch_hash`, new base hash and validated output hash; never silently relabel an old patch. Reject overlapping changes, unresolved context/hunk conflicts, hash mismatches or disallowed paths; surface a typed integration conflict and assign a new isolated repair task. A Developer cannot auto-override policy or integration failures. The MVP uses the same protocol for **one sequential Developer**; multi-branch parallel scheduling is V1.

**Candidate promotion:** Verify dependency hash lineage, scope, merge integrity, build checks and relevant contract checks before registering each validated integration candidate. Only a validated candidate can enter execution-backed QA. Persist root hash, ordered patches, rebases, integration events and resulting candidate hash. Git remote branches are not needed in MVP.

**Runtime isolation:** Use isolated containers/process sandboxes with resource/time limits, deny-by-default network for code execution, approved executables only, and no provider credentials or host filesystem mounts beyond explicitly authorized snapshot inputs. Never run generated commands directly on the host.

## 0.3 Task lease and atomic output commit (important resolved)

`ExecutionAttempt` is a persistent first-class entity with: `attempt_id`, `task_id`, `idempotency_key`, `lease_owner`, `lease_expires_at`, `heartbeat_at`, `started_at`, `finished_at`, `status`, `input_hashes`, `output_hashes`, `error_code`.

The scheduler claims a ready task with an atomic compare-and-set transition and a time-bounded lease. Only the current lease owner may heartbeat or commit. The commit transaction checks run is not cancelling/cancelled, task dependency versions still match, and artifact validation succeeded; then it atomically marks the attempt successful, registers immutable artifacts, and transitions the task. Duplicate commits with the same idempotency key return the first result. Expired leases may be requeued, but stale attempts can never commit. External side effects must use idempotency keys where supported; otherwise the run halts for explicit recovery rather than blind replay.

## 0.4 Quarantine semantics (important resolved)

`ExecutionAttempt.status` includes `queued | running | succeeded | failed | quarantined | cancelled`; `Task.status` includes `queued | ready | running | review | completed | failed | blocked | cancelled`. A worker output that violates schema, assigned file scope, role tools, policy transitions, or malware/safety checks is written to a protected **quarantine** store with reason code and audit metadata. It is **not** registered as an approved artifact; dependency resolution and downstream context retrieval explicitly exclude quarantined outputs. User may inspect sanitized diagnostic metadata but cannot directly approve untrusted data into the artifact graph.

## 0.5 Persistent defect lifecycle (blocking resolved)

```yaml
Defect:
  id: string
  owner_id: string
  run_id: string
  source_qa_report_artifact_id: string
  requirement_ids: string[]
  assigned_task_id: string?
  severity: blocker | critical | major | minor
  status: open | fixing | resolved_pending_verification | verified | waived
  created_in_candidate_hash: string
  evidence_ids: string[]
  resolved_in_candidate_hash: string?
  verified_in_candidate_hash: string?
  verification_result: passed | failed | not_run
  reproduction_steps: string[]
  expected: string
  actual: string
  created_at: datetime
  updated_at: datetime
  waiver_reason: string?
  waiver_authority: string?
```

Only QA may mark `verified` after re-testing the recorded candidate. Fixing Dev can mark `resolved_pending_verification` with a specific candidate. Failed verification reopens the defect. Waiver requires a deliberate user decision with recorded reason and is prohibited for blocker/critical defects in implementation completion. QA gate checks **all historical defects for the run**, not just the latest QA report.

## 0.6 Live chat vs scope amendment (important resolved)

Coordinator chat messages are either `informational` (ask status, clarify output without changing approved scope) or `change_request` (alter accepted requirements, stack, files, UX, test expectations, or budget). A change request is persisted as a new `ChangeRequest` artifact with immutable user text, proposed modifications, affected artifact versions, task IDs and candidate hashes. The user approves or rejects the scope change before it alters the execution graph. Upon approval, scheduler pauses affected tasks, allows unaffected tasks to continue, marks invalidated outputs `superseded`, re-enters required PO/Reviewer/UX gates, and regenerates the impacted DAG. In-flight affected tasks are cancelled or allowed to finish only into non-consumable superseded outputs. Never silently rewrite accepted scope from casual chat.

## 0.7 Coordinator credentials and policy provenance (important resolved)

`Project` must include **`coordinator_credential_id`**, referencing an owner-matched active credential; provider/model alone are insufficient. A credential rotation updates explicit references after verification or blocks affected runs. Secrets themselves are never part of worker/task context or artifact exports.

For every attempt persist versions/hashes of: role policy, skill bundle, system prompt template, tool allowlist, provider adapter, output schema, Coordinator policy, runtime/tool image, input artifact hashes, model identifier and provider-returned model snapshot/version when available, plus sampling parameters and usage. Call the guarantee **traceable and replayable where available**, not exactly reproducible: providers may update models and generation may be nondeterministic.

## 0.8 Workflow gate evaluator

A work order persists `request_type`, `workflow_template_version`, and `completion_policy_id`. At run creation the engine resolves typed required gates and writes them as immutable gate definitions; amendments generate a new version of gates and supersede prior ones. A machine-enforced gate evaluator, **not the Coordinator LLM**, decides whether the run may transition to `Completed`. For `research`, require deliverable + Reviewer approval; for `design`, require UX deliverables + Reviewer approval; for any request producing code, require integrated candidate + QA passed and persistent blocker/critical defect checks. See Section 23.

## 0.9 Revised entity additions and API contracts

Add `owner_id` to all root tables; enforce FK consistency and indexes `(owner_id, id)` on all externally addressable records. In addition to Section 26, persist:

```yaml
Project:
  owner_id: string
  coordinator_provider: string
  coordinator_model: string
  coordinator_credential_id: string
WorkOrder:
  owner_id: string
  request_type: feature | bug | refactor | research | design | mixed
  completion_policy_id: string
  workflow_template_version: string
Run:
  owner_id: string
  status: draft | ready | running | review_required | qa | blocked | cancelling | cancelled | completed | failed
  gate_version: integer
Task:
  owner_id: string
  execution_attempt_id: string?
  root_candidate_hash: string?
  task_base_candidate_hash: string?
  dependency_patch_hashes: string[]
  dependency_candidate_hashes: string[]
  file_scope: string[]
Artifact:
  owner_id: string
  content_hash: string
  approval_state: draft | approved | superseded
ChangeRequest:
  id: string
  owner_id: string
  run_id: string
  user_message_id: string
  status: proposed | approved | rejected | applied
  invalidated_task_ids: string[]
  invalidated_artifact_ids: string[]
IntegrationCandidate:
  id: string
  owner_id: string
  run_id: string
  source_base_hash: string
  applied_patch_hashes: string[]
  candidate_hash: string
  validation_status: pending | passed | failed
  parent_candidate_hashes: string[]
  replay_manifest_hashes: string[]
```

Additional API operations (all owner checked): `POST /api/runs/{id}/cancel`, `POST /api/runs/{id}/changes`, `POST /api/change-requests/{id}/approve`, `POST /api/change-requests/{id}/reject`, `GET /api/runs/{id}/defects`, `GET /api/runs/{id}/attempts`, and `GET /api/runs/{id}/candidates`. The cancellation endpoint should return current terminal state if already cancelled.

## 0.10 Required negative acceptance tests

- Fetch a credential/worker/task/artifact using an owner-mismatched ID → denied, with no existence disclosure.
- Start an active run with a removed/invalid Coordinator credential → blocked.
- Two developers modify the same unowned path → second patch rejected, integration conflict recorded.
- Stale worker lease attempts artifact commit → no artifact registered, no state transition.
- Cancel run during provider request → no new tasks scheduled, late result quarantined, cancellation audit retained.
- Inject prompt instructing PO to mark QA passed → transition denied by policy, logged.
- Submit malformed/unauthorized file patch → quarantined, never seen by QA.
- Fail QA in candidate A, mark fixed in B, then retest on B and fail → defect returns to `open`.
- Mark `research` work order complete with approved research report and no integration candidate → succeeds.
- Mark implementation work order complete without QA pass → denied.
- Change database technology mid-run → approval required, affected work invalidated and replanned.
- Unauthenticated localhost call from another local process → 401 with no credential or artifact disclosure.
- Forged browser `Origin`, `Host`, DNS-rebound hostname, missing CSRF token, or cross-site WebSocket upgrade → rejected.
- Replayed/expired bootstrap secret, stolen/expired/revoked session → rejected; no bootstrap token in browser API response.
- Docker private peer without scoped service authentication → rejected; no host/LAN-exposed worker control port.
- DEV-102 depends on DEV-101 → DEV-102 base contains validated DEV-101 changes and records their hashes.
- Two patches produced from different ancestry → deterministic recorded rebase or typed conflict, never silent application.
- QA model asserts pass without trusted executed test evidence → completion denied.
- Test evidence belongs to candidate A but final candidate is B → completion denied until B has required evidence.
- Exit code zero from command with no mapped assertions → behavioral criterion cannot pass.
- Research/design-only runs use non-executable evidence policies and do not require fake code tests.

---

# 1. Product Summary

The Multi-Agent Workspace is an application where a user supplies one or more of their own AI provider API keys, creates specialized AI workers from the models available to those keys, and assigns each worker a controlled role such as:

- Product Owner
- UI/UX Designer
- Developer
- QA Engineer
- Reviewer

The user does **not** directly manage conversations between those workers.

Instead, the application exposes a separate, provider-backed **Coordinator** conversation. The user explains what they want to build or change, and the Coordinator converts that intent into a structured work order and routes it through the configured worker team.

A typical flow is:

```text
User
  ↓
Coordinator
  ↓
Product Owner
  ↓
Reviewer
  ├─ Changes required → Product Owner
  └─ Approved
       ↓
    UI/UX (when required)
       ↓
    Development planning
       ↓
    Dev A / Dev B / Dev C in parallel where possible
       ↓
    Integration Dev
       ↓
    QA
       ├─ Failed → defect(s) routed back to responsible dev(s)
       └─ Passed
            ↓
         Coordinator
            ↓
           User
```

The core differentiator is that workers are **role-constrained, skill-constrained, tool-constrained, and workflow-constrained**. A QA agent should not silently rewrite product requirements. A Product Owner should not directly modify production code. A UI/UX worker should not mark QA as passed.

---

# 2. Product Vision

Create an understandable, auditable AI delivery team that behaves more like a structured software team than a group chat full of autonomous agents.

The application should give users:

1. Control over which AI provider and model powers each worker.
2. Clear boundaries around what each worker is allowed to do.
3. Automatic routing between workers.
4. Review gates and corrective loops.
5. Parallel execution when multiple compatible workers exist.
6. A visible record of who produced, reviewed, changed, integrated, and tested each artifact.
7. A single Coordinator that owns communication with the user.

The user should be able to describe an outcome in natural language and watch the application convert it into a managed delivery pipeline.

---

# 3. Product Principles

## 3.1 One user-facing Coordinator

The Coordinator is the only primary conversational surface for project requests.

It is responsible for:

- understanding the user request;
- creating a work order;
- determining which configured roles are needed;
- assigning work to workers;
- surfacing blockers;
- reporting progress;
- requesting user input only when genuinely required;
- giving the final answer after the workflow reaches a terminal state.

The Coordinator is **not** considered a normal worker.

---

## 3.2 Workers are constrained

Every worker has four independent control layers:

### Role policy
Defines the worker's job.

### Skill bundle
Defines domain instructions, methods, checklists, and output expectations.

### Tool allowlist
Defines which application tools the worker can invoke.

### Workflow permissions
Defines which states the worker can create, approve, reject, or transition.

A prompt alone must never be considered sufficient enforcement.

---

## 3.3 User-owned model access

The application does not provide free model execution.

The user must configure at least one valid provider credential before a task can run.

Example providers:

- OpenAI
- Google Gemini
- Anthropic
- Additional providers through future adapters

The architecture must use a provider adapter layer so orchestration logic is not coupled to any provider-specific API.

---

## 3.4 Visible orchestration

The user should always be able to answer:

- What is happening?
- Which worker is active?
- Why was this worker selected?
- What did it produce?
- What is waiting on what?
- Did a review fail?
- Which task is being retried?
- Has QA passed?
- What is the final output?

---

## 3.5 Parallelize work, not confusion

Multiple compatible workers may run in parallel only when their tasks have no unresolved dependency on one another.

Examples:

- frontend and backend can run in parallel after contracts are agreed;
- database work can run in parallel after the data model is defined;
- two frontend workers should not edit the same component without explicit task separation;
- QA should not run final validation against code that has not yet been integrated.

---

# 4. Primary Epic

## EPIC MA-001 — Configurable Multi-Agent Delivery Workspace

### Goal

Allow a user to configure provider credentials, create role-constrained AI workers, submit a product/software request to a Coordinator, and have the application automatically orchestrate the configured team through planning, review, design, implementation, integration, QA, and final delivery.

### Business value

The application turns user-supplied AI model access into a reusable virtual delivery team rather than isolated chat sessions.

### Success condition

A user can create a valid team, submit a request, and receive a completed, QA-approved implementation package while seeing the complete execution history and without manually copying responses between agents.

---

# 5. Personas

## 5.1 Builder / Indie Developer

Needs a virtual product and engineering team around an idea.

Primary needs:

- speed;
- low setup complexity;
- ability to use existing API subscriptions;
- code/spec/artifact generation;
- review loops;
- transparency.

## 5.2 Technical Product Owner

Wants multiple specialized agents but does not want to micromanage prompt handoffs.

Primary needs:

- structured requirements;
- traceability;
- explicit acceptance criteria;
- review gates;
- reusable workers.

## 5.3 Small Software Team

Uses agents as additional delivery capacity.

Primary needs:

- clear responsibility;
- multi-dev splitting;
- role boundaries;
- reproducible runs;
- artifacts and audit logs.

---

# 6. MVP Scope — Authoritative

## Included in first externally usable MVP (Milestone 2)

- Single-user local application **with authenticated sessions, CSRF, Origin/Host validation, DNS-rebinding protections and private container service access**.
- **One** provider adapter, with validated user-owned credential and supported model discovery/registry; adapter interface allows later providers.
- Worker configuration for PO, Reviewer, UI/UX, one Developer and QA; versioned skill bundles, role/tool permissions and model selection.
- Provider-backed Coordinator chat with work orders, workflow-specific gate definitions and missing-role checks.
- Bounded PO → Reviewer loop; conditional UI/UX stage; **sequential single-Developer** implementation.
- Isolated task workspace, task-specific dependency candidate, manifest-validated patch, deterministic integration candidate and build validation.
- Machine-verifiable execution-backed QA evidence for behavioral acceptance criteria, persistent defects, fix/retest loops and deterministic completion gates.
- Persisted task leases/attempts, cancellation, quarantine, scope amendments, artifact versions and event audit trail.
- Run timeline, worker activity, inspectable artifacts, bounded usage/limits, export and usable responsive Provider/Team/Coordinator/Run/Artifact screens.

## Committed V1 expansion (not MVP acceptance gates)

- Two or more provider adapters and cross-provider worker selection.
- Multiple concurrent Developer workers, specialization-aware decomposition and dependency-DAG scheduling.
- Parallel task workspaces, deterministic multi-branch integration/rebase/conflict handling and worker-capacity recommendations.
- Advanced cost governance, fuller mobile polish and additional operational hardening.

## Explicitly outside MVP and V1 unless separately approved

- Third-party skill marketplace, unrestricted shell execution, unsupervised production deployment, buying provider credits, model training, team billing, open-ended agent social chat, automatic chargeable worker creation, self-editing policies and unlimited recursive delegation.

**Terminology:** General multi-worker or parallel-development diagrams in later sections are **V1 reference designs**, not features required for the first MVP release.

# 7. Provider & Credential Requirements

## 7.1 Provider setup

The **V1 application** shall support multiple AI providers through a common adapter contract. **MVP implements one provider adapter** against this same extensible contract.

Each provider adapter must implement:

```text
ProviderAdapter
├── validateCredential()
├── listAvailableModels()
├── getModelCapabilities()
├── createCompletion()
├── createStreamingCompletion()
├── estimateUsage()
├── normalizeUsageResponse()
└── normalizeProviderError()
```

Provider-specific behavior must not leak into workflow orchestration.

---

## 7.2 Credential requirements

### CR-01
The application shall not execute a worker or Coordinator request when no valid provider credential is available.

### CR-02
The user shall be able to add credentials separately for each supported provider.

### CR-03
Credentials must never be displayed again in full after being saved.

### CR-04
Credentials must never be written to application logs.

### CR-05
Credentials stored server-side must be encrypted at rest using an application-managed encryption mechanism or KMS-equivalent.

### CR-06
Provider calls should be performed through the application backend rather than directly from the browser.

### CR-07
The application should expose credential status:

- Valid
- Invalid
- Rate limited
- Permission issue
- Unknown / needs revalidation

### CR-08
Removing a provider credential must immediately disable workers dependent on that credential.

---

# 8. Model Discovery

The worker creation experience should show models that are both:

1. available to the configured provider credential; and
2. supported by the application's provider adapter and role capability requirements.

Because providers expose model availability differently, model discovery must support two mechanisms:

### Mechanism A — Provider discovery
Use the provider's supported model-listing capability when available.

### Mechanism B — Supported model registry
Maintain a server-managed registry of supported model identifiers and validate them against the user's credential.

The UI must never promise that a visible model is usable until provider validation succeeds.

---

# 9. Worker Model

A worker is a reusable configured AI employee.

## Worker fields

```yaml
worker:
  id: string
  name: string
  role: enum
  specialization_tags: string[]
  provider: string
  model: string
  provider_credential_id: string
  skill_bundle_version: string
  status: active | disabled | credential_error
  context_policy: isolated | project_shared
  execution_limits:
    max_tokens_per_task: integer
    max_retries: integer
    max_cost_optional: decimal
```

---

# 10. Supported Roles

## 10.1 Product Owner

### Responsibilities

- Convert user intent into a structured product or change specification.
- Define scope.
- Define assumptions.
- Define user stories.
- Define functional requirements.
- Define non-functional requirements.
- Define acceptance criteria.
- Identify dependencies.
- Identify risks.
- Recommend missing worker capacity when appropriate.

### Allowed outputs

- Product specification
- User stories
- Acceptance criteria
- Scope decisions
- Task-level requirements

### Forbidden actions

- Marking code as QA passed.
- Approving its own specification.
- Modifying implementation artifacts directly.
- Overriding reviewer rejection.

---

## 10.2 Reviewer

### Responsibilities

- Review PO specifications.
- Review UI/UX output when configured.
- Review development integration package when configured.
- Detect missing requirements, contradictions, ambiguity, security gaps, and incomplete acceptance criteria.

### Output

```yaml
review_result:
  status: approved | changes_required
  findings:
    - severity: blocker | major | minor
      description: string
      related_requirement_ids: string[]
      requested_change: string
```

### Forbidden actions

- Rewriting the entire artifact instead of returning review findings.
- Approving without recording a result.
- Implementing code.

---

## 10.3 UI/UX Designer

### Responsibilities

- Turn approved requirements into interaction design.
- Define screens.
- Define flows.
- Define states.
- Produce low-fidelity or implementation-ready mockups.
- Define UX acceptance criteria.
- Identify responsive behavior.

### Allowed artifacts

- User flows
- Wireframes
- Component requirements
- Design tokens
- Responsive behavior
- UX acceptance criteria

### Forbidden actions

- Changing approved business scope without raising a change request.
- Declaring development complete.
- Declaring QA passed.

---

## 10.4 Developer

### Responsibilities

- Implement assigned development task packages.
- Respect approved requirements and UX artifacts.
- Produce code, tests, technical notes, and implementation metadata.
- Report blockers.
- Avoid editing files outside assigned scope unless approved by the Coordinator.

### Specialization tags

Examples:

- frontend
- backend
- database
- API
- mobile
- infrastructure
- integration
- fullstack

Specialization tags influence assignment but do not create additional base roles.

---

## 10.5 QA Engineer

### Responsibilities

- Build test coverage from acceptance criteria.
- Validate integrated implementation.
- Record pass/fail.
- Create reproducible defects.
- Re-test fixes.
- Produce final QA report.

### Forbidden actions

- Silently fixing production code.
- Changing requirements to make a failing implementation pass.
- Marking failed acceptance criteria as passed without evidence.

---

# 11. Skill Bundle Architecture

Skills are managed by the application backend and versioned.

Example:

```yaml
skill_bundle:
  role: product_owner
  version: "1.3.0"
  skills:
    - requirement_decomposition
    - user_story_writing
    - acceptance_criteria
    - dependency_analysis
    - edge_case_identification
  system_rules:
    - do_not_implement_code
    - do_not_self_approve
  output_schemas:
    - product_spec_v1
```

Every task execution must store:

- worker ID;
- role;
- skill bundle version;
- model;
- provider;
- input artifact versions;
- output artifact version;
- timestamps;
- usage data where available.

Together with the expanded attempt-level hashes and policy provenance in Section 0.7, this makes runs auditable and **traceable/replayable where provider and tool capabilities permit**, not deterministically reproducible.

---

# 12. Enforcement Model

Role boundaries must be enforced through multiple layers.

## Layer 1 — System instruction
Role-specific system prompt and skill bundle.

## Layer 2 — Tool permissions
Example:

```text
PO
✓ read project context
✓ create/update requirement artifacts
✓ create recommendation
✗ write code
✗ approve own spec
✗ mark QA passed

Developer
✓ read approved specs
✓ read approved UX
✓ write assigned code files
✓ run approved development tools
✗ change requirements
✗ mark QA passed

QA
✓ read final integrated build
✓ run test tools
✓ create defect
✓ mark QA pass/fail
✗ modify implementation
```

## Layer 3 — Output schema
Structured response validation.

## Layer 4 — Workflow transition permissions
Only authorized roles can move specific state transitions.

## Layer 5 — Artifact/file scope
Workers are given access only to relevant project artifacts and assigned files.

---

# 13. Coordinator

The Coordinator is the orchestration brain and user-facing conversational layer.

It should have access to:

- project configuration;
- configured workers;
- worker availability;
- role metadata;
- workflow state;
- task dependency graph;
- artifact metadata;
- review findings;
- QA results;
- execution budgets.

It should not impersonate workers.

---

# 14. Work Order

Every user request must be normalized into a Work Order before worker execution.

```yaml
work_order:
  id: string
  project_id: string
  user_request: string
  objective: string
  request_type: feature | bug | refactor | research | design | mixed
  required_capabilities: string[]
  recommended_roles: string[]
  blocking_missing_roles: string[]
  assumptions: string[]
  status: draft | ready | running | blocked | completed | failed | cancelled
```

The original user message must remain attached as immutable source context.

---

# 15. Dynamic Workflow Engine

The application should not hard-code one single pipeline for every request.

The Coordinator creates a task DAG based on the Work Order.

## Default software-feature pipeline

```mermaid
flowchart TD
    U[User Request] --> C[Coordinator]
    C --> PO[Product Owner]
    PO --> R[Reviewer]
    R -->|Changes required| PO
    R -->|Approved| DQ{UI/UX required?}
    DQ -->|Yes| UX[UI/UX]
    DQ -->|No| PLAN[Dev Planning]
    UX --> PLAN
    PLAN --> DA[Dev A]
    PLAN --> DB[Dev B]
    PLAN --> DC[Dev C]
    DA --> INT[Integration Dev]
    DB --> INT
    DC --> INT
    INT --> QA[QA]
    QA -->|Failed| FIX[Defect routing]
    FIX --> DA
    FIX --> DB
    FIX --> DC
    QA -->|Passed| C2[Coordinator Finalization]
    C2 --> U2[User]
```

---

# 16. Review Loop Rules

To avoid infinite cycles:

```yaml
review_policy:
  max_spec_review_rounds: 3
  max_qa_fix_rounds: 5
  on_limit_reached: blocked_requires_user
```

Each rejection must reference concrete findings.

A reviewer must not reject with vague output such as:

> "Needs improvement."

It must identify actionable issues.

---

# 17. UI/UX Stage Rules

The UI/UX stage is required when the Work Order includes any user-facing interaction change.

Examples:

- new page;
- new form;
- navigation change;
- new dashboard;
- responsive behavior;
- new workflow;
- onboarding;
- modal/dialog;
- empty/loading/error states.

It may be skipped for:

- pure backend fix;
- internal refactor;
- database migration with no UI change;
- isolated API bug.

---

# 18. Development Decomposition (Sequential MVP; Parallel V1)

After approved requirements and required UX artifacts exist, the Coordinator creates technical work packages.

Example:

```yaml
development_plan:
  packages:
    - id: DEV-101
      specialization: backend
      title: Implement project orchestration API
      dependencies: []
      file_scope:
        - server/orchestration/**
    - id: DEV-102
      specialization: frontend
      title: Build run timeline UI
      dependencies:
        - API-CONTRACT-01
      file_scope:
        - web/components/run/**
    - id: DEV-103
      specialization: database
      title: Add task and artifact persistence
      dependencies: []
      file_scope:
        - server/db/**
```

---

# 19. Multiple Developer Assignment (V1)

When more than one Developer worker exists, assignment should consider:

1. specialization match;
2. current workload;
3. dependency readiness;
4. model capability;
5. configured execution limit;
6. conflicting file ownership.

The application should prefer parallel execution only when file and dependency conflicts are controlled.

---

# 20. PO Recommendation for Additional Workers (V1)

The PO may emit a recommendation:

```yaml
team_recommendation:
  severity: optional | recommended | strongly_recommended
  role: developer
  specialization: database
  reason: "The feature includes schema migration and persistence work that can run independently from frontend development."
```

The application may surface:

> Recommended: add a Database Developer to parallelize the project.

The application must **not** create a chargeable worker automatically.

The user may:

- create recommended worker;
- ignore recommendation;
- assign existing worker;
- continue sequentially.

---

# 21. Integration Dev

At least one Developer must become the Integration Dev before QA.

## Selection

Preferred order:

1. user-designated Lead Developer;
2. developer with `integration` specialization;
3. developer who owns the largest cross-cutting package;
4. deterministic Coordinator selection.

## Responsibilities

- merge developer outputs;
- resolve integration conflicts;
- ensure contracts align;
- run build/static checks;
- produce an integrated candidate;
- generate integration notes.

The Integration Dev is not QA.

---

# 22. QA Workflow — Evidence-Gated

QA receives approved requirements, acceptance criteria, UX criteria, the **validated integrated candidate hash**, implementation notes and approved execution environment metadata. QA evaluates compliance, but its natural-language conclusions **cannot** fabricate a test result or satisfy a machine gate by themselves.

## 22.1 QA evidence types

- `automated_execution`: server-registered output of an authorized test/build/browser runner executed against an identified candidate. Mandatory for acceptance criteria whose behavior is executable/testable.
- `static_inspection`: reference to immutable source/artifact hash, file location, inspection rubric and reviewer findings. Appropriate for structural or documentary criteria, **not a substitute for executable behavior**.
- `manual_or_model_assessment`: reasoned assessment with traceable references; useful for subjective UX/quality criteria but insufficient on its own for executable acceptance criteria.

## 22.2 Evidence registration

Test runners, not QA text, must register evidence in an append-only store. The runner verifies command allowlist, task scope and sandbox, executes against a specific content-addressed candidate, captures structured test IDs, exit code, stdout/stderr as redacted immutable output blobs, and records their hashes. The QA agent may reference evidence IDs but cannot create or mutate execution results through a model response. For browser tests, capture test case IDs plus trace/screenshot artifact hashes if available. No executable evidence may be inferred from a code review.

```yaml
QaEvidence:
  id: string
  owner_id: string
  run_id: string
  candidate_hash: string
  acceptance_criterion_ids: string[]
  evidence_type: automated_execution | static_inspection | manual_or_model_assessment
  producer: trusted_runner | qa_worker | human
  execution_attempt_id: string?
  runner_id: string?
  test_ids: string[]
  command_id: string?
  exit_code: integer?
  status: passed | failed | blocked
  output_artifact_hash: string?
  trace_artifact_hashes: string[]
  environment_image_hash: string?
  created_at: datetime
```

## 22.3 QA report schema

```yaml
qa_report:
  candidate_hash: string
  status: passed | failed | blocked
  tests:
    - acceptance_criterion_id: AC-001
      result: pass | fail | blocked
      evidence_ids: string[]
      assessment_notes: string?
  defect_ids: string[]
```

## 22.4 Deterministic gate rule

For **each** executable behavioral acceptance criterion, a `pass` requires at least one `automated_execution` evidence record with matching tested candidate hash, criterion/test mapping, trusted runner provenance, successful exit/test assertion and immutable result output hash. A command returning exit code 0 is insufficient if the referenced test case did not run or assertions were absent. Failed or blocked evidence cannot be overridden by QA prose. For non-executable criteria, use the configured completion policy's explicit accepted evidence types and approval rule. Reject `passed` if evidence is missing, stale (wrong candidate hash), unverifiable, or contradicts failed required checks. Unknown/unrunnable cases must be `blocked` or explicitly marked with an approved exception policy; they cannot be silently counted as passed.

When QA fails, defects are persisted and routed to owner tasks. Fixes are integrated into a **new candidate hash**, then QA reruns affected tests **and required regressions** on that exact candidate. Persistent historical blocker/critical defects must be verified against the final candidate. Waiver rules remain in Section 0.5.

# 23. Workflow-Specific Completion Gates

Completion is governed by the validated **workflow type**, not a universal development-only gate. Workflow creation persists a `completion_policy_id` and gate list; the Coordinator cannot override these in conversation.

| Work order type | Mandatory terminal gates |
|---|---|
| Feature / bug / refactor with code changes | Approved requirements (where PO is needed), all required implementation packages integrated, successful trusted build/test runner records, QA report `passed` backed by Section 22 evidence for the exact final candidate, no unverified blocker/critical defects |
| Research-only | Research artifact produced and Reviewer approval |
| Design-only | Design deliverables produced and Reviewer approval of UX deliverables |
| Mixed | Union of all applicable gates; any code-changing branch requires integration and QA |

`Completed` is allowed only when the persisted gate evaluator returns `all_satisfied`; a worker's natural-language assertion is not sufficient. A user may explicitly cancel work but cannot silently waive mandatory implementation QA. If a task is blocked, the Coordinator reports a blocked outcome, never completion.

---

# 24. Failure and Blocked States

A run may enter `blocked` when:

- no valid credential exists;
- required worker role is missing;
- provider access fails repeatedly;
- cost/token budget is exceeded;
- review iteration limit is reached;
- QA retry limit is reached;
- worker output fails schema validation repeatedly;
- dependency cannot be resolved;
- user input is required.

The Coordinator should explain the exact blocking condition and recommended next action.

---

# 25. Runtime State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Ready
    Ready --> Running
    Running --> ReviewRequired
    ReviewRequired --> Running: revise or approve
    Running --> QA: implementation candidate ready
    QA --> Running: defect repair
    QA --> Completed: completion gates satisfied
    Running --> Completed: non-implementation gates satisfied
    Running --> Blocked
    ReviewRequired --> Blocked
    QA --> Blocked
    Blocked --> Running: user resolves blocker
    Ready --> Cancelling
    Running --> Cancelling
    ReviewRequired --> Cancelling
    QA --> Cancelling
    Blocked --> Cancelling
    Cancelling --> Cancelled
    Running --> Failed
    Blocked --> Failed
    Completed --> [*]
    Cancelled --> [*]
    Failed --> [*]
```

Cancellation is **idempotent**. Once the cancellation transaction commits, scheduling of new tasks is prohibited. Running adapter calls receive best-effort abort requests; tool processes are terminated within a bounded grace period. Finished immutable artifacts and event history remain; incomplete outputs are quarantined and not passed downstream. Cancelled runs cannot resume in place; user may clone them as a new run with a new ID.

---

# 26. Core Data Model

## Project

```yaml
project:
  id: string
  name: string
  description: string
  created_at: datetime
  updated_at: datetime
  coordinator_provider: string
  coordinator_model: string
  status: active | archived
```

## ProviderCredential

```yaml
provider_credential:
  id: string
  provider: string
  encrypted_secret: string
  validation_status: string
  last_validated_at: datetime
```

## Worker

Defined above.

## Run

```yaml
run:
  id: string
  project_id: string
  work_order_id: string
  status: string
  started_at: datetime
  completed_at: datetime?
  current_stage: string
  total_usage: object
```

## Task

```yaml
task:
  id: string
  run_id: string
  role_required: string
  specialization_required: string?
  assigned_worker_id: string?
  status: queued | ready | running | review | completed | failed | blocked
  dependencies: string[]
  attempt: integer
  input_artifact_ids: string[]
  output_artifact_ids: string[]
```

## Artifact

```yaml
artifact:
  id: string
  project_id: string
  run_id: string
  task_id: string
  type: spec | review | ux | code | test | integration | qa_report | other
  version: integer
  created_by_worker_id: string?
  content_location: string
  metadata: object
```

---

# 27. Main User Stories

## US-001 — Add provider key

**As a user**, I want to add my own provider key so I can use models from my own account.

### Acceptance criteria

- User can select a supported provider.
- Key input is masked.
- Key is validated before becoming active.
- Full key is never shown after save.
- Invalid key displays actionable error.
- No run can start if no active credential exists.

---

## US-002 — Create worker

**As a user**, I want to create a worker using one of my available models so I can build a specialized team.

### Acceptance criteria

- User selects provider.
- User selects validated credential.
- User sees supported/available models.
- User selects role.
- Developer role supports specialization tags.
- User gives worker a name.
- Saved worker appears in Team view.
- Worker clearly displays provider, model, role, and status.

---

## US-003 — Submit request

**As a user**, I want to explain my desired outcome in one chat so I do not have to manually coordinate workers.

### Acceptance criteria

- Coordinator composer is disabled if no usable provider is configured.
- Request creates a Work Order.
- Original message remains available in run history.
- Coordinator determines required roles.
- Missing blocking role is surfaced before execution.

---

## US-004 — Specification review loop

**As a user**, I want requirements reviewed before implementation so downstream agents do not build against weak specifications.

### Acceptance criteria

- PO creates versioned specification.
- Reviewer receives PO output.
- Reviewer can approve or request changes.
- Requested changes return to PO.
- Every revision creates a new artifact version.
- Maximum review iteration policy is enforced.

---

## US-005 — Parallel development

**As a user**, I want multiple dev workers to work in parallel when appropriate so work completes efficiently.

### Acceptance criteria

- Coordinator decomposes implementation into packages.
- Packages contain dependencies and scope.
- Compatible packages can execute concurrently.
- Conflicting scopes cannot run concurrently unless explicitly allowed.
- User can see which worker owns each package.

---

## US-006 — Worker recommendation

**As a user**, I want the PO to tell me when my configured team is insufficient so I can add capacity deliberately.

### Acceptance criteria

- Recommendation includes role/specialization and reason.
- Recommendation does not automatically create a worker.
- User can ignore or act on recommendation.
- Workflow can continue sequentially when technically possible.

---

## US-007 — Integration stage

**As a user**, I want development outputs combined before QA so QA validates one coherent candidate.

### Acceptance criteria

- One Developer is designated Integration Dev.
- Integration waits for required development dependencies.
- Integration candidate is versioned.
- Build/integration failures route back to relevant development work.

---

## US-008 — QA gate

**As a user**, I want final delivery blocked until acceptance criteria pass.

### Acceptance criteria

- QA maps tests to acceptance criteria.
- Failure creates actionable defects.
- Defects return to responsible developers.
- Fixes are re-integrated.
- QA re-runs required coverage.
- Coordinator cannot declare completion until QA passes.

---

## US-009 — Run visibility

**As a user**, I want to understand what the system is doing while it runs.

### Acceptance criteria

- Current stage is always visible.
- Active worker is visible.
- Completed, queued, blocked, and failed tasks are distinguishable.
- User can open artifact history.
- User can inspect review and QA findings.
- User can cancel a run.

---

# 28. Non-Functional Requirements

## Security

- Never log plaintext API secrets.
- Encrypt stored credentials.
- Use server-side secret access.
- Apply least-privilege worker tools.
- Sanitize user files before exposing them to workers.
- Record security-relevant workflow events.
- Prevent prompt content from granting tools not already allowed by policy.

## Reliability

- All tasks must be idempotently restartable where feasible.
- Provider errors must be normalized.
- Retry policy must use bounded retries.
- Workflow state must persist between requests.
- A page refresh must not lose active run state.

## Observability

Record:

- run duration;
- stage duration;
- provider/model;
- worker;
- attempts;
- token usage;
- cost estimate where possible;
- failure reason;
- review rounds;
- QA rounds.

## Performance

- Coordinator response should stream where provider allows.
- Run timeline must update incrementally.
- Long-running worker operations should not block the main UI thread.

## Accessibility

Target WCAG 2.2 AA for primary interfaces.

---

# 29. UX Information Architecture

```text
App
├── Home / Projects
├── Project
│   ├── Coordinator
│   ├── Runs
│   ├── Artifacts
│   └── Team
├── Team
│   ├── Worker list
│   └── Create/Edit worker
├── Providers
│   └── Credentials
└── Settings
```

---

# 30. UX Principles

1. The application should feel like managing a team, not configuring an AI research framework.
2. Advanced orchestration details should be inspectable but not required for basic use.
3. The user should never wonder whether the run is still active.
4. Review failures should be presented as normal workflow, not catastrophic errors.
5. Each worker should have a human-readable responsibility and clear current assignment.
6. The UI should use role names and task names more prominently than model names.
7. Provider/model information remains visible as secondary metadata for trust and cost awareness.

---

# 31. Primary Screens

## Screen A — Provider Setup

Purpose:

- add credentials;
- validate provider access;
- enable execution.

### Low-fidelity mockup

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Multi-Agent Workspace                            Providers & Models  │
├──────────────────────────────────────────────────────────────────────┤
│ Connect your AI provider                                           │
│                                                                      │
│ Your team cannot run until at least one provider is connected.      │
│                                                                      │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ OpenAI                                               Connected ✓ │ │
│ │ Key: ••••••••••••••••••••••••••••                  [Revalidate]│ │
│ │ Models available: 8                                [Remove]      │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│ ┌──────────────────────────────────────────────────────────────────┐ │
│ │ Google Gemini                                      Not connected │ │
│ │                                                    [Connect]     │ │
│ └──────────────────────────────────────────────────────────────────┘ │
│                                                                      │
│                                          [+ Add provider]            │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Screen B — Team

Purpose:

- see configured workers;
- identify missing roles;
- create new workers.

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Team                                                  [+ New Worker]│
├──────────────────────────────────────────────────────────────────────┤
│ 5 workers                                      Team readiness: Good  │
│                                                                      │
│ ┌──────────────────────┐ ┌──────────────────────┐                    │
│ │ Maya                 │ │ Atlas                │                    │
│ │ PRODUCT OWNER        │ │ REVIEWER             │                    │
│ │ OpenAI • Model X     │ │ Gemini • Model Y     │                    │
│ │ Ready                │ │ Ready                │                    │
│ └──────────────────────┘ └──────────────────────┘                    │
│                                                                      │
│ ┌──────────────────────┐ ┌──────────────────────┐                    │
│ │ Iris                 │ │ Nova                 │                    │
│ │ UI / UX              │ │ DEV • FRONTEND       │                    │
│ │ Gemini • Model Y     │ │ OpenAI • Model X     │                    │
│ │ Ready                │ │ Ready                │                    │
│ └──────────────────────┘ └──────────────────────┘                    │
│                                                                      │
│ ┌──────────────────────┐                                             │
│ │ Vector               │     Missing recommended specialization:    │
│ │ QA                   │     Backend Developer                       │
│ │ OpenAI • Model Z     │                    [Create recommended]     │
│ │ Ready                │                                             │
│ └──────────────────────┘                                             │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Screen C — Create Worker

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Create worker                                                   [×] │
├──────────────────────────────────────────────────────────────────────┤
│ Name                                                               │
│ [ Nova___________________________________________________________ ] │
│                                                                      │
│ Role                                                               │
│ [ Developer                                                   ▾ ]   │
│                                                                      │
│ Specialization                                                     │
│ [✓ Frontend] [ Backend ] [ Database ] [ API ] [ Integration ]       │
│                                                                      │
│ Provider                                                           │
│ [ OpenAI                                                      ▾ ]   │
│                                                                      │
│ Model                                                              │
│ [ Available model                                             ▾ ]   │
│                                                                      │
│ Execution limits                                                   │
│ Max tokens/task [ 40,000 ]     Max retries [ 2 ]                   │
│ Optional max cost [ ______ ]                                        │
│                                                                      │
│ Role permissions preview                                            │
│ ✓ Read approved requirements                                        │
│ ✓ Write assigned code                                               │
│ ✓ Run development tools                                             │
│ ✗ Change requirements                                               │
│ ✗ Mark QA passed                                                    │
│                                                                      │
│                                      [Cancel] [Create worker]       │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Screen D — Project / Coordinator

This is the primary user experience.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Project: Agent Platform                         Team  Runs  Artifacts  ••• │
├──────────────────────┬─────────────────────────────────────────────────────┤
│ CURRENT RUN          │ Coordinator                                         │
│                      │                                                     │
│ ● Requirements       │ You: Build a settings screen where I can create     │
│ ✓ PO draft           │ multiple dev agents and assign specializations.     │
│ ✓ Review             │                                                     │
│ ● UX design          │ Coordinator: I created a work order. Your current   │
│ ○ Dev planning       │ team can complete it, but adding a Backend Dev      │
│ ○ Development        │ would allow frontend/backend work in parallel.      │
│ ○ Integration        │                                                     │
│ ○ QA                 │ [Add recommended worker] [Continue with current]    │
│                      │                                                     │
│ Active               │ ─────────────────────────────────────────────────── │
│ Iris • UI/UX         │                                                     │
│ Designing 6 screens  │ Ask or add context...                               │
│                      │ [________________________________________________]  │
│ Usage                │                                              [Send] │
│ 28k tokens           │                                                     │
│ Est. $—              │                                                     │
├──────────────────────┴─────────────────────────────────────────────────────┤
│ Run is active • UX stage • 3 of 8 stages complete                         │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Screen E — Run Pipeline

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Run #184 — Add worker specializations                    Running ●  │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1 Requirements                                                     │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Maya • Product Owner                              Completed ✓   │  │
│  │ Product Spec v3                                  [Open artifact]│  │
│  └────────────────────────────────────────────────────────────────┘  │
│                     │                                                │
│                     ▼                                                │
│  2 Review                                                           │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Atlas • Reviewer                                  Approved ✓    │  │
│  │ Round 2                                            [View review]│  │
│  └────────────────────────────────────────────────────────────────┘  │
│                     │                                                │
│                     ▼                                                │
│  3 Development                                                      │
│  ┌──────────────────────┐     ┌──────────────────────┐               │
│  │ Nova • Frontend      │     │ Byte • Backend       │               │
│  │ Running ●            │     │ Running ●            │               │
│  │ DEV-102              │     │ DEV-101              │               │
│  └──────────────────────┘     └──────────────────────┘               │
│              \                         /                              │
│               \                       /                               │
│                ▼                     ▼                                │
│             Integration Dev • queued                                 │
│                     │                                                │
│                     ▼                                                │
│                    QA • queued                                       │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Screen F — QA Failure

```text
┌──────────────────────────────────────────────────────────────────────┐
│ QA Result                                              Failed 1/12  │
├──────────────────────────────────────────────────────────────────────┤
│ 11 passed • 1 failed • Candidate v4                                │
│                                                                      │
│ BUG-009 • Major                                                     │
│ Assigned package: DEV-102 • Frontend                                │
│                                                                      │
│ Acceptance criterion: AC-017                                        │
│ "Worker specialization remains visible after saving."               │
│                                                                      │
│ Steps                                                               │
│ 1. Edit Developer worker                                            │
│ 2. Select Backend specialization                                    │
│ 3. Save                                                             │
│ 4. Reopen worker                                                    │
│                                                                      │
│ Expected: Backend remains selected                                  │
│ Actual: No specialization is selected                               │
│                                                                      │
│ Status: Routed to Nova • Frontend Dev                               │
│                                                                      │
│                                          [Open run] [Open artifact]  │
└──────────────────────────────────────────────────────────────────────┘
```

---

# 32. Responsive Behavior

## Desktop

- Left rail may show current run pipeline.
- Main pane is Coordinator.
- Optional right-side artifact inspector.
- Team and run views may use cards/table hybrids.

## Tablet

- Pipeline collapses into a top stage strip.
- Artifact inspector becomes drawer.
- Team cards use two columns.

## Mobile

- Coordinator remains primary.
- Run stage appears as compact progress button.
- Pipeline opens full-screen.
- Worker creation uses stacked form.
- Artifact detail opens as full-screen sheet.
- Parallel tasks display vertically rather than side-by-side.

---

# 33. Recommended Visual Direction

The product should visually sit between:

- developer tooling;
- project management;
- AI assistant.

Avoid making it look like a sci-fi “AI swarm” dashboard.

Recommended style:

- neutral dark/light themes;
- role color accents used sparingly;
- strong status semantics;
- code-friendly typography for artifacts;
- conventional product typography for chat and navigation;
- clear hierarchy;
- low visual noise.

Role identity should be communicated primarily through icon + label, not excessive colors.

---

# 34. Coordinator User Experience

The Coordinator should summarize decisions rather than dump raw worker conversations.

Example:

```text
The requirements review found two missing cases:
1. What happens when a provider credential becomes invalid.
2. Whether specialization can be changed while a worker is active.

The PO has revised the specification and the reviewer approved version 3.

UI/UX is now producing the worker-management flow.
```

The user may open raw worker execution details from the Run page when desired.

---

# 35. Artifact Versioning

Every important output must be immutable by version.

Example:

```text
Product Spec
v1 — PO
v2 — PO after review findings
v3 — PO after final review
Approved: v3

UX Spec
v1 — UI/UX

Integration Candidate
v1
v2
v3

QA Report
v1 — failed
v2 — passed
```

A later artifact may reference earlier versions, but old versions must remain inspectable.

---

# 36. Prompt Context Rules

Workers should not receive the entire project history by default.

Use least-context routing.

Example:

### PO receives

- original user request;
- project summary;
- existing approved relevant requirements;
- explicit user constraints.

### Reviewer receives

- PO artifact;
- original request;
- review rubric.

### Developer receives

- assigned task;
- approved requirements relevant to task;
- relevant UX artifacts;
- technical contracts;
- permitted file context.

### QA receives

- acceptance criteria;
- integrated candidate;
- known environment instructions.

This reduces context pollution and role leakage.

---

# 37. Memory Rules

## Project memory

Persist only structured, project-relevant information such as:

- decisions;
- constraints;
- architecture;
- approved requirements;
- active worker configuration;
- known conventions.

## Worker context

Worker sessions should be isolated per task by default.

A worker must not rely on untracked hidden conversation memory for critical decisions.

Important knowledge should be converted into an artifact or project memory record.

---

# 38. API-Level Orchestration Contract

Suggested internal services:

```text
/api/providers
/api/providers/{id}/validate
/api/providers/{id}/models

/api/workers
/api/workers/{id}

/api/projects
/api/projects/{id}/runs
/api/runs/{id}
/api/runs/{id}/cancel

/api/runs/{id}/tasks
/api/tasks/{id}
/api/tasks/{id}/retry

/api/artifacts
/api/artifacts/{id}

/api/coordinator/message
```

---

# 39. Suggested Backend Modules

```text
backend/
├── providers/
│   ├── base_adapter
│   ├── openai_adapter
│   ├── gemini_adapter
│   └── ...
├── workers/
│   ├── worker_service
│   ├── role_policy
│   └── skill_registry
├── orchestration/
│   ├── coordinator
│   ├── workflow_builder
│   ├── scheduler
│   ├── dependency_graph
│   └── transition_guard
├── tasks/
│   ├── executor
│   └── retry_policy
├── artifacts/
│   ├── artifact_service
│   └── versioning
├── credentials/
│   └── secret_service
└── qa/
    └── qa_router
```

---

# 40. Suggested Frontend Modules

```text
frontend/
├── providers/
├── team/
│   ├── WorkerCard
│   ├── WorkerForm
│   └── RolePermissionsPreview
├── coordinator/
│   ├── CoordinatorChat
│   └── RecommendationCard
├── runs/
│   ├── RunTimeline
│   ├── TaskNode
│   ├── StageProgress
│   └── FailurePanel
├── artifacts/
│   ├── ArtifactViewer
│   ├── VersionHistory
│   └── ArtifactDiff
└── shared/
```

---

# 41. Execution Scheduler Rules

A task becomes `ready` only when:

- all dependencies are completed;
- required worker exists;
- worker is active;
- credential is valid;
- required input artifacts exist;
- execution budget has not been exceeded.

A worker can receive another task only according to configured concurrency limits.

Suggested MVP:

```yaml
worker_concurrency: 1
project_max_parallel_tasks: 1 # MVP; configurable >1 in V1 only
```

These should become configurable later.

---

# 42. Worker Selection

Pseudo scoring:

```text
score(worker, task) =
    role_match * required_weight
  + specialization_match
  + model_capability_score
  - active_workload_penalty
  - estimated_cost_penalty
```

Role mismatch is a hard failure, not merely a lower score.

---

# 43. Required Safety Against Agent Drift

The system must reject or quarantine worker output when:

- output attempts an unauthorized workflow transition;
- output includes tool calls outside the role allowlist;
- output does not match schema after allowed repair attempts;
- worker attempts to modify protected artifacts;
- worker attempts to delegate to an unauthorized worker directly.

Workers do not directly schedule other workers.

They may only emit structured recommendations.

The Coordinator owns scheduling.

---

# 44. Cost Controls

Because users provide their own keys, they need cost visibility.

MVP should support:

- per-worker token limit;
- per-task token limit;
- optional run-level token limit;
- estimated usage before large fan-out when possible;
- provider usage returned after execution;
- warning before exceeding configured thresholds.

The app should never claim exact currency cost unless the pricing data used is current and explicitly supported.

---

# 45. Audit Timeline

Every run records events such as:

```text
20:04:11 Work order created
20:04:12 PO task assigned to Maya
20:05:03 Product Spec v1 created
20:05:04 Review assigned to Atlas
20:05:31 Review requested changes
20:05:32 PO revision task created
20:06:18 Product Spec v2 created
20:06:42 Review approved
20:06:43 UX task assigned to Iris
...
```

This must be user-visible.

---

# 46. Notifications

MVP in-app notifications:

- Worker recommendation.
- Run blocked.
- Credential invalid.
- Review iteration limit reached.
- QA failed.
- QA passed.
- Run completed.

External notifications can be later scope.

---

# 47. Empty / Error / Loading States

Must include:

- no providers;
- provider validation in progress;
- invalid credential;
- no workers;
- missing required role;
- no projects;
- no runs;
- run waiting for dependency;
- provider rate limit;
- worker output invalid;
- run cancelled;
- run blocked;
- artifact unavailable.

---

# 48. Definition of Done — First Externally Usable MVP

The **MVP** is the proven **sequential Milestone 2** pipeline, not the entire V1 scope.

1. Single-user local application with an **authenticated** loopback API, CSRF protection, strict Origin/Host validation, DNS-rebinding defense, private container service authentication and persistent owner checks.
2. One supported provider adapter with at least one validated user-provided API credential.
3. User can create PO, Reviewer, UI/UX, Developer, and QA workers and select supported models.
4. Coordinator creates persisted Work Orders and selects a supported workflow type.
5. PO → Reviewer revision loop is bounded and versioned.
6. Conditional UI/UX stage produces inspectable artifact(s).
7. One Developer executes in an isolated workspace using a content-addressed task base assembled from validated predecessors and emits a scoped patch/bundle.
8. Integration step creates and validates an integration candidate, even with one Developer.
9. QA references immutable runner-produced evidence, with matching final candidate hash and machine-verified assertions for all executable acceptance criteria, and tracks persistent defects through verification.
10. Coordinator reports implementation completed only when gate evaluator confirms QA pass.
11. Research/design-only runs finish via their respective non-code gates.
12. Cancellation, blocking, retry/attempt safety and quarantine semantics are enforced.
13. Credentials are encrypted, never logged, and not exposed by read API responses.
14. Project, worker, task, run and artifact histories survive refreshes/restarts.
15. Desktop-first responsive interface includes Provider, Team, Coordinator, Run and Artifact views, with usable narrow-screen layouts.

**V1 expansion:** second and subsequent providers, dependency-aware parallel multi-dev execution, developer recommendations, automatic integration/rebase of multiple independent patches, advanced cost controls, fuller mobile polish and hardening. Multi-dev remains a key product differentiator and a committed V1 capability, but not the first MVP gate.

---

# 49. Suggested MVP Delivery Epics

## EPIC 1 — Provider Foundation
- Authenticated loopback API, CSRF/Origin/Host protections, private container identity
- Credential management
- Provider adapters
- Model discovery
- Usage normalization

## EPIC 2 — Worker Management
- Roles
- Skill bundles
- Worker creation
- Specializations
- Permissions preview

## EPIC 3 — Project & Coordinator
- Projects
- Coordinator chat
- Work Orders
- Missing-role validation

## EPIC 4 — Workflow Engine
- Task DAG
- Scheduler
- State transitions
- Review loops
- Retries
- blockers

## EPIC 5 — Artifacts
- Versioning
- viewer
- history
- diff
- attribution

## EPIC 6 — Product & Design Stages
- PO execution
- reviewer
- UI/UX stage
- structured schemas

## EPIC 7 — Development Orchestration
- MVP: sequential dev planning, scoped isolated workspaces, dependency candidate hashes, one integration worker
- V1: specialization routing, parallelism, multi-branch rebase/replay and conflicts

## EPIC 8 — QA Gate
- trusted runner evidence registration, exact candidate/test linkage
- test mapping
- QA report
- defects
- fix loop
- final pass

## EPIC 9 — Run UX
- timeline
- progress
- active worker
- notifications
- failures
- usage visibility

---

# 50. Delivery Milestones (Revised)

## Milestone 1 — Technical proof
One provider, constrained PO → Reviewer, artifact versions, policy checks and run event log. Internal only.

## Milestone 2 — First externally usable MVP
Single-provider, sequential Coordinator → PO → Reviewer → conditional UI/UX → Developer → Integration → QA; authenticated local API, isolated dependency-based candidate, trusted QA evidence, persistent defects, cancellation and traceability.

## Milestone 3 — V1 parallel development
Multiple specialized Developers, task DAG scheduling, isolated concurrent workspaces, deterministic integration and conflict handling, team-capacity recommendations.

## Milestone 4 — V1 multi-provider
Provider adapters and model capability registry for at least two provider types.

## Milestone 5 — V1 hardening
Cost controls, observability, richer run UX, responsive polish, extended failure recovery, and audited packaging.

---

# 51. Agent Implementation Rules

An implementation agent reading this file must follow these rules:

1. Do not collapse the Coordinator and workers into one generic agent abstraction at the UX level.
2. Do not rely only on prompts for role security.
3. Do not allow workers to directly assign work to other workers.
4. Do not allow a worker to approve its own review gate.
5. Do not bypass QA for feature completion.
6. Do not treat multiple developers as duplicated copies performing the same task.
7. Do not parallelize tasks with unresolved dependencies or conflicting file scope.
8. Do not let the PO recommendation automatically create workers.
9. Do not expose full stored provider credentials.
10. Do not make provider-specific behavior part of core orchestration logic.
11. Keep important worker outputs as versioned artifacts.
12. Keep the original user request immutable.
13. Coordinator is the final user-facing completion authority.
14. QA pass is required before Coordinator uses the word "completed" for an implementation run; research/design use their own terminal gates.
15. All blocked states must be explainable from persisted workflow data.

---

# 52. Future Extensions

Potential future phases:

- GitHub/GitLab repository connectors.
- Branch-per-run workflow.
- Pull request creation.
- CI integration.
- Browser/device testing workers.
- Security-review role.
- Architecture role.
- DevOps role.
- Data engineer role.
- Skill marketplace.
- Team templates.
- Worker presets.
- User-created role templates.
- Local/self-hosted model providers.
- Organization policies.
- Shared provider credentials.
- Budget governance.
- Human approval gates.
- Deployment agent.
- Production monitoring feedback loop.

---

# 53. Product Opinion / Recommended Direction

The strongest version of this idea is **not** “create several AI personalities and let them talk.”

The strongest version is:

> A controlled AI delivery orchestration system where every worker has a job description, a limited toolset, a limited artifact scope, and explicit authority inside a visible workflow.

That positioning gives the product a clearer reason to exist than ordinary multi-agent chat systems.

The highest-value differentiators should therefore be (some delivered in V1 after MVP):

1. role and skill enforcement;
2. visible workflow state;
3. quality gates;
4. dynamic developer task splitting;
5. integration before QA;
6. model/provider freedom;
7. strong artifact and decision traceability.

---

# 54. Final MVP Flow (Milestone 2 — Sequential)

```text
1. User completes authenticated local setup and connects one provider credential.
2. User configures PO, Reviewer, optional UI/UX, one Developer, and QA workers.
3. User opens a project and describes requested outcome in Coordinator chat.
4. Deterministic backend creates a Work Order and required gate definitions.
5. PO creates a versioned spec; Reviewer approves or sends actionable changes back.
6. UI/UX produces versioned design artifacts when the request needs UI changes.
7. Coordinator proposes one sequential development package; backend authorizes it.
8. Developer receives validated dependency candidate in isolated workspace.
9. Patch manifest is verified; Integration Dev assembles and validates one candidate.
10. Trusted runner executes required behavioral tests against exact candidate hash.
11. QA references registered evidence, files persistent defects on failure.
12. Developer fixes defects in a new isolated attempt; integration and QA repeat.
13. Backend gate evaluator verifies exact-candidate QA pass and defect closure.
14. Coordinator delivers final summary and inspectable versioned artifacts.
```

**V1 extension:** Decompose work into multiple dependency-aware packages, optionally recommend specialized developers, execute independent tasks concurrently, rebase/replay branches deterministically, then integrate and QA the final candidate. Parallel developer tasks are **not** part of the MVP flow.

# 55. Recommended Next Design Deliverables

Before implementation, create:

- clickable high-fidelity prototype for Provider Setup;
- Team / Worker creation flow;
- Coordinator project screen;
- Run timeline;
- Artifact viewer;
- QA failure loop;
- mobile variants;
- design tokens;
- empty/error/loading states.

This document is sufficient to begin architecture and MVP decomposition, but the next UX iteration should convert the low-fidelity mockups above into a coherent visual design system.

---

# Part B — Milestone 1 Technical Architecture & Implementation Plan

**Status reminder:** The architecture review is approved; individual ADRs still require formal sign-off. Product requirements in Part A remain approved and unchanged.

# Multi-Agent Workspace — Milestone 1 Technical Architecture & Implementation Plan

**Status:** Architecture-review approved; ADR-001–ADR-008 pending formal decision records/signatures.  
**Product baseline:** Approved `multi_agent_workspace_epic_v2_1.md` (normative, unchanged).  
**Scope:** Milestone 1 vertical slice: authenticated local setup → one credential/provider → configured PO and Reviewer → Coordinator work order → bounded PO/Reviewer loop → versioned artifacts, policy enforcement and event history.  
**Not Milestone 1:** executable Developer workspace, UI/UX delivery, integration candidate, execution-backed QA, parallel Developers, multi-provider execution. These are Milestone 2/V1 according to the approved product baseline.

## 1. Architecture boundaries

```mermaid
flowchart TD
  B[Browser UI] -->|cookie + CSRF + exact origin| API[Local FastAPI Control Plane]
  API --> Auth[Auth + Authorization]
  API --> Coordinator[Coordinator Service]
  Coordinator --> Policy[Policy and Gate Evaluator]
  Policy --> Scheduler[Persistent Task Scheduler]
  Scheduler --> Executor[Role-scoped Worker Executor]
  Executor --> Adapter[One Provider Adapter]
  Adapter --> Ext[AI Provider API]
  Executor --> Artifacts[Immutable Artifact Service]
  Scheduler --> Events[Event Store]
  Auth --> DB[(SQLite)]
  Coordinator --> DB
  Policy --> DB
  Scheduler --> DB
  Artifacts --> DB
  Artifacts --> Blob[Local Content-addressed Storage]
  Events --> DB
```

All workflow transitions happen in deterministic backend services; language models return **proposals**, not database mutations. Credentials are decrypted only within server-side provider-call machinery. Model output is untrusted even when it uses a system prompt.

## 2. Proposed ADRs (decisions to review before writing code)

### ADR-001: Application stack
**Proposed:** Python 3.12+, FastAPI/Pydantic v2, SQLAlchemy 2 + Alembic; frontend React + TypeScript + Vite; Playwright browser E2E; pytest for services. **Rationale:** Typed backend contracts and an approachable Python integration/testing stack. **Consequence:** SPA and backend must be served from an explicitly trusted same-origin loopback authority. **Status:** Proposed.

### ADR-002: Local persistence
**Proposed:** SQLite, WAL enabled, foreign keys ON, versioned Alembic migrations. One process owns the database writer path; competing scheduler claims use transactional compare-and-set. A future PostgreSQL adapter is deferred. **Status:** Proposed. **Validation:** transaction/lease race tests must pass against actual SQLite concurrency behavior, not only mocks. **Backup:** use the coordinated recovery protocol in Section 14; copying a live `.db` file or a WAL file independently is prohibited.

### ADR-003: Local session authentication
**Proposed:** One-time 128+-bit bootstrap code printed to terminal, atomic consume, owner unlock secret hashed with Argon2id, opaque server sessions stored as hashed tokens, HttpOnly SameSite=Strict cookie, CSRF synchronizer token, exact Host/Origin allowlist, non-wildcard CORS, strong CSP, WebSocket/SSE authentication. Use loopback HTTP cookie without Secure only when served on loopback; configure Secure if HTTPS. All API routes owner-checked. **Status:** Proposed.

### ADR-004: API-key encryption and recovery — approved design follow-up #2
**Proposed:** Generate a random per-installation data-encryption key (DEK); wrap it with a key-encryption key (KEK) derived via Argon2id from owner unlock secret + random salt; use authenticated encryption (e.g. AES-256-GCM) with per-record nonce and key version. Keep unwrapped DEK only in server process memory after authenticated unlock. OS keyring wrapping may be added as an optional convenience in a separate ADR. Never reuse encryption keys as session secrets.

**Rotation:** Owner provides existing secret and new secret, verifies decrypt, atomically rewrites wrapped DEK metadata and invalidates all sessions. DEK rotation re-encrypts all keys transactionally with a resumable journal and integrity checks. **Backup:** encrypted database + encrypted DEK wrapper + artifact store; do not include the plaintext unlock secret. **Lost unlock secret:** credentials are unrecoverable without separately configured, offline recovery material; project metadata/artifacts may remain recoverable, and the owner must re-enter provider keys. State this clearly in onboarding. **Status:** Proposed, requires explicit UX/security review.

### ADR-005: Artifact storage
**Proposed:** Content-addressed UTF-8/JSON files under application data directory, SHA-256 validated on write/read, atomic temp-file + fsync + rename, immutable by hash, metadata/version/approval stored in SQLite. Do not store plaintext credentials or sensitive session data inside artifacts. Deny symlink/path traversal. **Status:** Proposed. **Backup/recovery:** refer to Section 14: a backup is complete only when its SQLite snapshot, referenced content-addressed blobs, and encrypted key-wrapper metadata validate together.

### ADR-006: Orchestration protocol
**Proposed:** Durable database-backed run/tasks/attempts; single scheduler loop for M1; atomic lease claim and output-commit transaction; no model-triggered state transition. Persist model/prompt/role policy/schema provenance per attempt. Explicit owner work-order authorization and typed provider retry outcomes follow Sections 5 and 7. **Status:** Proposed, pending contract sign-off.

### ADR-007: Source imports — approved design follow-up #1
**Decision for M1:** Introduce `ProjectSource` contract and UI for `blank` projects. Defer `local_directory`, `zip_upload`, `git_initialization` functionality to Milestone 2 subject to sandbox risk review. Define schema now to avoid an incompatible migration.

```yaml
ProjectSource:
  id: string
  owner_id: string
  project_id: string
  method: blank | local_directory | zip_upload | git_initialization
  input_reference: string? # server-issued reference, never arbitrary unchecked host path
  root_candidate_hash: string?
  exclude_patterns: string[] # defaults exclude .git, .env, secrets, caches, node_modules
  maximum_uncompressed_bytes: integer
  maximum_file_count: integer
  validation_status: pending | valid | rejected
  validation_error_code: string?
  created_at: datetime
```

**Import gates for M2:** canonicalize paths, reject symlink escapes/absolute and `..` paths, hardlinks, device files, nested archives when disallowed, decompression bombs, secrets by default, file-count and byte limits. Imported source is snapshotted, never worked on in-place. User chooses allowed source location through an explicit safe selection flow. For blank M1 project, `root_candidate_hash` is the digest of the canonical empty tree and remains immutable. **Status:** Proposed.

### ADR-008: QA test adequacy — approved design follow-up #3
Add `RequirementTestMapping` in M1 data design, enforced when Milestone 2 QA launches. Each behavioral acceptance criterion must map to substantive assertions and negative/edge scenarios, not simply test execution; Reviewer (or later QA-review step) approves coverage. For M1, test PO/Reviewer schemas, workflow transitions and security boundaries. **Status:** Proposed.

## 3. Repository layout

```text
multi-agent-workspace/
  backend/
    app/
      api/{auth,providers,workers,projects,coordinator,runs,artifacts}.py
      core/{config,security,authorization,policy,gate_evaluator}.py
      db/{models,session,migrations}.py
      services/{credentials,models,work_orders,artifacts,events}.py
      orchestration/{scheduler,task_runner,review_loop}.py
      providers/{base,first_provider}.py
      skills/{product_owner,reviewer}/
      schemas/
    tests/{unit,integration,security}/
  frontend/
    src/{routes,components,features,api,types}/
    tests/
  e2e/
  docs/{adr,contracts,runbooks}/
  local-data/ # ignored by VCS
```

## 4. Milestone 1 persisted entities

| Entity | Required core fields / constraints |
| --- | --- |
| `owners` | id, auth_hash, auth_salt, created_at; exactly one local owner permitted |
| `sessions` | id, owner_id FK, token_hash unique, csrf_secret_hash, created/expires/revoked; no plaintext cookie values |
| `provider_credentials` | id, owner_id FK, provider, encrypted_payload, nonce, key_version, status, last_validated_at |
| `projects` | id, owner_id FK, name, coordinator_provider, coordinator_model, coordinator_credential_id FK, created_at |
| `project_sources` | id, owner_id, project_id FK, method, input_reference, root_candidate_hash, exclude_rules_json, validation_status |
| `workers` | id, owner_id, role, name, provider_credential_id FK, provider, model, skill_version, status, limits_json |
| `work_orders` | id, owner_id, project_id FK, immutable_user_request, request_type, template_version, completion_policy_id, status (`draft/ready/running/blocked/completed/failed/cancelled` as applicable to the Work Order execution lifecycle), approval_status (`proposed/approved/rejected/superseded`), revision integer, proposal_hash, approved_revision nullable, approved_at nullable, approved_by_owner_id nullable, approval_record_id nullable |
| `runs` | id, owner_id, work_order_id FK, approved_work_order_revision, status, gate_version, budget, created_at, completed_at; unique(work_order_id, approved_work_order_revision) for M1 |
| `tasks` | id, owner_id, run_id FK, role, assigned_worker_id FK, status, sequence, dependency_json, current_attempt_id |
| `execution_attempts` | id, owner_id, task_id FK, idempotency_key unique, lease_owner, lease_expiry, input_hashes, output_hashes, status, provenance_json |
| `artifacts` | id, owner_id, run_id, task_id, kind, version, content_hash, approval_state, created_by_worker_id, created_at; unique(run_id, kind, version) where applicable |
| `reviews` | id, owner_id, target_artifact_id FK, reviewer_worker_id FK, result enum, findings_json, created_at |
| `run_events` | id auto-increment, owner_id, run_id, event_type, actor_type, actor_id, payload_json, created_at |
| `gate_definitions` | id, run_id, gate_version, type, policy_version, required_artifact_types, satisfied_at; immutable once created |
| `encryption_key_metadata` | id, kdf params, salt, wrapped_dek, version, created_at, rotation_state |
| `work_order_revisions` | id, owner_id FK, work_order_id FK, revision, proposal_hash, immutable proposal/body/authorization scope, created_at, approval_status snapshot; unique(work_order_id, revision); never overwrite a revision |
| `work_order_approvals` | id, owner_id FK, work_order_id FK, approved_revision, approved_proposal_hash, approved_at, idempotency_key; immutable; unique(work_order_id, approved_revision) |
| `provider_attempt_outcomes` | id, execution_attempt_id FK, error_code, retry_after_at, provider_request_id nullable, request_dispatched_at nullable, outcome_known boolean, cost_uncertain boolean; redacted only |
| `backup_manifests` | id, created_at, format_version, database_sha256, artifacts_manifest_sha256, encryption_metadata_sha256, backup_status, validation_report_hash |
| `requirement_test_mappings` | id, requirement_id, test_id, evidence_category, assertions_json, negative_cases_json, review_state; reserved for M2 |

**Constraints:** owner identity comes from session, not caller input; FK checks for project/credential/worker owner consistency must be enforced at service layer and, where practical, by composite owner-aware database keys. Restrict secret/credential endpoints to exact authenticated owner. No SQL row should make another owner's artifact available through a guessed ID. M1 assumes one owner but implements tenant-shaped ownership explicitly.

## 5. API contracts — first draft

All examples omit the common `401/403/409/422/429` error envelope `{code,message,request_id}`. Every mutating request requires cookie-authenticated session, same-origin `Origin`, and `X-CSRF-Token`.

| Method & route | Purpose | Return / semantics |
| --- | --- | --- |
| `POST /api/setup/bootstrap` | Exchange one-time bootstrap secret | session cookie + CSRF initialization; atomic one use |
| `POST /api/auth/login` | Owner unlock/login | session rotation; rate limited |
| `POST /api/auth/logout` | Revoke session | 204, idempotent |
| `GET /api/auth/session` | Session metadata | 200 + CSRF token, no secrets |
| `POST /api/provider-credentials` | Save encrypted BYOK key | credential ID + redacted status |
| `POST /api/provider-credentials/{id}/validate` | Provider-side validation | validation status, no secret echo |
| `GET /api/provider-credentials/{id}/models` | Available supported models | IDs/capabilities/validation notes |
| `POST /api/workers` | Create PO or Reviewer | worker metadata; role checked |
| `GET /api/workers` | List worker configurations | redacted metadata |
| `POST /api/projects` | Create project + blank ProjectSource | project + source IDs |
| `POST /api/projects/{id}/messages` | User message to Coordinator | conversation message ID; work-order proposal |
| `GET /api/work-orders/{id}` | Fetch proposed order and current revision/hash | owner-only; immutable proposal snapshot and current state |
| `POST /api/work-orders/{id}/approve` | Explicit owner authorization of chargeable execution | requires expected_revision, expected_proposal_hash, idempotency key; 200 approved record or 409 on stale/superseded |
| `POST /api/projects/{id}/runs` | Start an explicitly approved work order | requires work_order_id, approved_revision, idempotency key; 202 run ID; duplicate returns same run; denies unapproved/stale versions |
| `GET /api/runs/{id}` | Stage/status/gate snapshot | consistent persisted state |
| `GET /api/runs/{id}/events?after_id=n` | Poll incremental event timeline | ordered events; cursors |
| `GET /api/runs/{id}/artifacts` | Artifact versions | hash + metadata; content via authenticated endpoint |
| `POST /api/runs/{id}/cancel` | Begin cancellation | idempotent terminal/cancelling response |

**Schema examples:**

```json
{"create_worker":{"name":"Maya","role":"product_owner","provider_credential_id":"cred-id","model":"provider-model-id","specializations":[]}}
```

```json
{"review_result":{"status":"changes_required","target_artifact_hash":"sha256...","findings":[{"severity":"major","related_requirement_ids":["AC-001"],"description":"Missing invalid-key behavior","requested_change":"Add explicit invalid-key acceptance case"}]}}
```

### 5.1 Work Order authorization and run-start contract (M1 normative)

A Coordinator response may create or update a **proposal**, but is never execution authorization. `work_orders.status` represents the Part A Work Order execution lifecycle; `work_orders.approval_status` represents permission to execute. These are independent columns with independent transition guards. `work_order_revisions` stores immutable snapshots; an approval targets a particular revision and hash, never the mutable current row alone. Only an authenticated owner action can approve a *specific immutable revision*.

```yaml
WorkOrderApprovalLifecycle:
  field: work_orders.approval_status
  states: [proposed, approved, rejected, superseded]
  transitions:
    proposed_to_approved: authenticated_owner_only
    proposed_to_rejected: authenticated_owner_only
    proposed_to_superseded: new_revision_committed
    approved_to_superseded: material_change_requires_new_approval
  immutable_per_revision: [user_request, request_type, coordinator_proposal, completion_policy_id, budget, required_roles, proposal_hash]

WorkOrderExecutionLifecycle:
  field: work_orders.status
  states: [draft, ready, running, blocked, completed, failed, cancelled]
  transitions:
    draft_to_ready: valid_owner_approval_and_run_prerequisites
    ready_to_running: approved_revision_bound_run_committed
    running_to_completed: deterministic_completion_gate_only
    running_to_blocked: explicit_failure_or_dependency_reason
    running_to_cancelled: cancellation_protocol_only
  invariant: approval_status_does_not_implicitly_transition_execution_status
```

- `POST /api/projects/{id}/messages` may return a proposal but **must not execute workers or incur PO/Reviewer worker cost**. Coordinator proposal generation itself is a chargeable provider call; the setup UI must clearly disclose it, and the user's authenticated action sending that message authorizes only that Coordinator call, not a downstream run.
- Approval request: `POST /api/work-orders/{id}/approve` with `{ "expected_revision": 2, "expected_proposal_hash": "sha256:..." }` plus `Idempotency-Key` header. Backend checks active session, CSRF, owner/project association, current proposal revision/hash, allowed completion policy, required credential/worker configuration and budget. Return immutable approval record.
- Run-start request: `POST /api/projects/{id}/runs` with `{ "work_order_id": "wo-...", "approved_revision": 2 }` plus `Idempotency-Key`. Backend atomically validates approval record against current revision and inserts a single run (and durable initial tasks). A unique `(work_order_id, approved_work_order_revision)` constraint prevents duplicate chargeable runs even with different idempotency keys; repeats return the existing run metadata. User-requested re-execution is a separate explicit **new revision/new authorization**, not an accidental duplicate.
- `approval_status=approved` does **not** mean `status=running` or `status=completed`. Approval may cause `draft → ready` only after readiness validation; the run-start transaction binds the approved revision and changes execution state to `running` only when scheduling starts. `GET /api/work-orders/{id}` exposes **both** statuses and the current immutable revision.
- A changed proposal is a new revision/hash and supersedes earlier unstarted approval; starting a stale revision returns `409 WORK_ORDER_VERSION_CONFLICT`. In-flight run amendments follow Part A's versioned change-management process.
- Idempotency records are owner-scoped, persist the request fingerprint and response, and reject re-use of a key with a different payload (`409 IDEMPOTENCY_CONFLICT`). Approval and run creation use SQLite `BEGIN IMMEDIATE`/transactional constraints, never an in-memory check-then-act.
- No Coordinator or worker tool may call approval endpoints or directly change `work_orders`, `runs`, or `gate_definitions` database states.

**Authorization test contract:** two concurrent run-start requests for the same approved revision create exactly one run; an unapproved request creates no tasks; a stale approval creates no run; retrying a successful start returns the same run ID.

**No API supplies `owner_id` in request bodies.** Provider API calls use a backend adapter contract; never expose raw credentials to the browser after save. Never rely on model messages for route selection or authorization.

## 6. Worker/policy contracts

```yaml
ProductOwnerOutput:
  spec_version: integer
  summary: string
  requirements: [{id: string, statement: string, acceptance_criteria: [string]}]
  assumptions: [string]
  risks: [string]

ReviewerOutput:
  target_artifact_hash: string
  status: approved | changes_required
  findings: [{severity: blocker | major | minor, related_requirement_ids: [string], description: string, requested_change: string}]
```

- PO can create/revise specification artifacts, but cannot approve its own output, create source code or mark QA passed.
- Reviewer can inspect immutable request and PO spec; can record approval/findings, but cannot mutate the spec directly.
- A backend policy guard validates task role, actor/worker ID, expected output schema, read/write allowlists, and allowed transitions.
- No worker receives raw provider key; provider adapter uses it within backend.
- A schema-invalid or unauthorized result is quarantined and cannot be referenced by downstream tasks.

## 7. Deterministic execution state & transactions

**M1 run path:** `draft → ready → running(PO) → review_required(Reviewer)`; Reviewer changes required → commit review/findings, then transition back to `running` when new PO revision task is scheduled (bounded to three rounds). Reviewer approved → atomically commit review and task completion, transition run `review_required → running`, evaluate `spec_review` gate, then transition `running → completed` in a separate guarded gate transaction (or one atomic state-and-gate transaction that verifies the same post-review invariants). This is a *specification-only* run with an explicit `spec_review` completion policy. Implementation runs, including the M2 pipeline, require integration and QA gates and cannot complete from Reviewer alone.

- `blocked`, `failed`, `cancelling`, `cancelled` are explicit run states.
- Claim: atomically update `task.status = ready` to `running` with new attempt/lease if all dependency states and run state are valid.
- Output: validate schema and policy; stage immutable content; then atomically register artifact metadata, attempt success, task state and event; clean unreferenced staged blobs separately.
- Stale attempt, invalid gate, revoked credential or cancelling run: no committed downstream artifact.
- Provider retry follows the typed failure matrix in Section 7.1. Unknown outcomes must not be silently replayed or cause unbounded duplicate cost.

### 7.1 Provider failure taxonomy and safe retry protocol (M1 normative)

All provider adapters normalize failures to one of these stable codes, with redacted metadata (`provider_request_id` if provided, `retry_after`, `was_dispatched`, `outcome_known`). The scheduler never infers retry safety from an HTTP status string alone.

| Typed outcome | Retry behavior | Run/task outcome |
| --- | --- | --- |
| `invalid_credential` | No automatic retry until credential revalidated or replaced | `blocked`; surface credential action |
| `permission_denied` | No automatic retry without owner changing permissions/model | `blocked`; actionable provider/model reason |
| `rate_limited` | Retry only after validated `Retry-After` or bounded exponential backoff with jitter, within attempt/budget limits | queued delayed retry; `blocked` if limit exceeded |
| `transient_failure` | Bounded backoff only if failure is known to have occurred before dispatch, or provider confirms request was not accepted | retryable; otherwise convert to `outcome_unknown` |
| `outcome_unknown` | **Never blindly replay** a request potentially accepted by provider; first reconcile via provider request ID/status or supported provider idempotency contract | `blocked_requires_owner_resolution` when unreconcilable; warn possible cost |

`outcome_unknown` includes connection loss or timeout after dispatch where provider acceptance cannot be ruled out. An idempotency key internal to this app does **not** imply provider-side deduplication. A retry after a recoverable provider response must use provider-supported idempotency only if the adapter contract explicitly establishes that support; otherwise treat as unknown. Workers' external tool actions have their own independent authorization and idempotency contracts. Never persist provider response bodies or secrets in failure logs.

Per `execution_attempt`, persist provider dispatch timestamp, adapter error code, retry count, next retry timestamp, cost uncertainty, and provider correlation ID if available. A retry creates a new attempt record and respects both per-task retry limits and the owner's approved budget. A worker result may be committed only once under the lease/output-commit protocol. On owner-authorized manual retry after unknown outcome, display the potential duplicate billing warning and capture a new authorization event.

**Contract tests:** pre-dispatch timeout retries within bounds; 429 respects a retry delay; revoked credential blocks immediately; post-dispatch timeout cannot automatically issue a second provider call; explicit manual retry logs the consent and budget decision.

- Event log is append-only; events are *observations*, not source of authorization truth.
- Idempotency keys on API commands and task commits; duplicate delivery must not duplicate artifacts or transitions.

## 8. UX work packages and low-fidelity mockups

### UX-01 Local setup
```text
┌───────────────────────────────────────────────────┐
│ Multi-Agent Workspace                             │
│ Secure local setup                                │
│ One-time code  [••••••••••••••••••••••]           │
│ Owner unlock secret [••••••••••••••]              │
│ Confirm secret      [••••••••••••••]              │
│ [Finish setup]                                    │
│ Note: lost unlock secret can make API keys        │
│ unrecoverable; keep a secure offline backup.       │
└───────────────────────────────────────────────────┘
```
### UX-02 Connect provider
```text
┌───────────────────────────────────────────────────┐
│ Providers                          [+ Connect]    │
│ Provider: [Supported provider ▾]                  │
│ API key:  [••••••••••••••••••••••]                 │
│ [Validate & Save]                                 │
│ Connection: Valid  •  models discovered           │
└───────────────────────────────────────────────────┘
```
### UX-03 Team & worker creation
```text
┌───────────────────────────────────────────────────┐
│ Team                                [+ Worker]    │
│ Maya  | Product Owner | Model A | Ready           │
│ Atlas | Reviewer      | Model A | Ready           │
│ Create: Name [____] Role [PO/Reviewer ▾]          │
│         Model [available ▾] [Create]              │
└───────────────────────────────────────────────────┘
```
### UX-04 Coordinator & review timeline
```text
┌───────────────────────┬───────────────────────────┐
│ Run #012              │ Coordinator               │
│ ✓ PO spec v1          │ User: Define a settings   │
│ ● Reviewer            │ page for...               │
│ ○ PO revision         │ Coordinator: PO generated │
│ ○ Approval gate       │ a draft, review running.  │
│                       │ [Inspect spec]            │
│ Event log • Artifacts │ [Message________________]  │
└───────────────────────┴───────────────────────────┘
```

**Frontend rules:** persistent auth/CSRF handling; never store credential in localStorage; disabled run button without validated Coordinator/worker credentials; named loading/error/empty states; keyboard operation and WCAG 2.2 AA; no false `completed` indicator based on model prose.

## 9. Implementation work packages (dependency ordered)

| ID | Owner | Work package | Dependencies | Deliverable / done condition |
| --- | --- | --- | --- | --- |
| ARCH-01 | Architect | Approve ADR-001–008; threat model and ProjectSource import boundary | none | ADRs signed; no open M1 architecture blocker |
| BE-01 | Backend | Service scaffold, config, DB migrations, owner-aware schema | ARCH-01 | migrations up/down, FK and schema tests |
| SEC-01 | Backend/Security | Bootstrap, owner unlock, sessions, CSRF, Host/Origin, headers | BE-01 | local request forgery negative suite passes |
| SEC-02 | Backend/Security | DEK wrapping, BYOK encrypted store, rotation/recovery design and tests | SEC-01 | plaintext absent from DB/logs; wrong key decrypt denied |
| BE-02 | Backend | Provider adapter interface + first supported adapter, model validation | SEC-02 | invalid/revoked key handling; deterministic fake adapter tests |
| BE-03 | Backend | Worker registry, versioned skill bundle and policy guard | BE-01, BE-02 | invalid role action rejected before any state mutation |
| BE-04 | Backend | Work order revision/approval/run-start contract, run/task/attempt schema, scheduler and typed provider retries | BE-03 | explicit authorization, duplicate-start, unknown-outcome, lease expiry and concurrent claim tests |
| BE-05 | Backend | Content-addressed artifacts, immutable versions, quarantine, event log, backup manifest support | BE-01 | hash mismatch and unauthorized artifacts rejected; backup reference walk deterministic |
| BE-06 | Backend | PO and Reviewer structured executions, revision loop, gate evaluator | BE-04, BE-05 | approved run completes; rejected run loops boundedly |
| FE-01 | Frontend | Secure setup/login and provider settings UI | SEC-01, BE-02 | browser-origin and credential E2E tests |
| FE-02 | Frontend | Worker builder and model picker | BE-03 | creates PO/Reviewer, invalid model disabled |
| FE-03 | Frontend | Coordinator, project setup, run events, artifact version viewer | BE-06 | refresh resumes run display; only gate engine marks completion |
| QA-01 | QA | Contract, security, state machine, API and Playwright test suites | all above | M1 matrix passes without mocked security/gate checks |
| REL-01 | Platform | Loopback deployment/Compose config, coordinated backup/restore tooling + runbook | SEC-02, QA-01, BE-05 | no accidental LAN port exposure; clean install **and clean restore** smoke tests with verified artifact/credential recovery |

**Sequencing:** BE-01/SEC-01 first; BE-03 and BE-05 can proceed independently after shared schema/contracts, but the single scheduler in M1 does not need to execute development workers in parallel. Review output contracts should be frozen before FE-03 implementation.

## 10. Acceptance-test matrix

| Test | Expected result |
| --- | --- |
| Bootstrap token reused or expired | 401/410; cannot create second owner |
| Unauthenticated localhost credential request | 401; no existence disclosure |
| Cross-origin POST or unexpected Host | denied before application handler |
| CSRF omitted/invalid | 403; no mutation |
| WebSocket cross-site upgrade | denied, even with ambient cookie |
| Loopback-only deployment | 127.0.0.1 published; no LAN access |
| Container without service identity | control-plane access denied |
| Provider key saved | ciphertext only; never logged or echoed |
| Credential invalid/revoked | run blocked with typed reason |
| Worker attempts unauthorized action | policy rejects; audit event written |
| Reviewer rejects PO spec | new PO revision; original artifact immutable |
| Reviewer output missing findings on rejection | schema validation fails; no approval |
| PO tries to self-approve | blocked by transition guard |
| Approve spec in final permitted round | reviewer gate passed; run completed for `spec_review` policy |
| Coordinator proposes work order | proposed only; no PO/Reviewer task executed |
| Approve with stale proposal revision/hash | 409; no approval/run |
| Concurrent run-start requests or duplicate submission | one run and one initial task graph; same run ID returned |
| Provider 429 with retry delay | bounded delayed retry, no busy loop |
| Post-dispatch provider timeout | `outcome_unknown`, no blind re-send, cost uncertainty surfaced |
| Restored backup on clean installation | SQLite consistency, every referenced blob hash, wrapped-DEK metadata and credential unlock/re-entry scenario validated |
| Attempt to finish code-producing run using spec approval | gate evaluator denies completion |
| Two schedulers claim same ready task | only one lease owner succeeds |
| Lease expires, stale worker submits output | rejected; no artifact visible downstream |
| Cancel while provider call is active | no new scheduling; late result quarantined |
| Artifact hash mismatch | quarantine, never used by reviewer |
| Browser reload during run | run/event history restored from server |
| Lost unlock secret | documented credential-reentry/recovery outcome, no silent bypass |

### Additional ADR sign-off contract tests (required)

| Scenario | Expected result |
| --- | --- |
| Approve a Work Order revision | `approval_status=approved`, execution `status` remains distinct and changes only through readiness rules; no run created implicitly |
| Supersede an approved but unstarted revision | Prior approval retained as audit history; `approval_status=superseded`; stale run-start is rejected without side effects |
| Read Work Order | API returns `status`, `approval_status`, `revision`, `proposal_hash` as distinct fields |
| Reviewer approves while run is `review_required` | Review/task commit and `review_required → running` precede `spec_review` evaluation; run completes once |
| Crash between Reviewer commit and gate evaluation | Resume from committed state, evaluate gate once, no duplicate artifacts or terminal events |
| Reviewer requests changes | Run returns to `running` with next PO task, cannot satisfy terminal `spec_review` gate |

## 11. Three approved-design follow-ups as explicit tasks

1. **ARCH-PS-01: ProjectSource and root creation.** Define blank-project canonical tree/hash now; sign off local-directory/ZIP/Git import validation and immutable copy semantics ahead of M2.
2. **ARCH-KEY-01: Credential encryption lifecycle.** Review Argon2id key wrapping vs keyring, recovery behavior, rotation/backup operations and user-facing warnings; require security acceptance tests.
3. **ARCH-QA-01: Test assertion adequacy.** Model criterion → test → assertion → negative-case traceability; require a reviewer decision before execution evidence can satisfy behavioral acceptance criteria in M2.

## 12. Exit criteria / definition of done

- Approved ADRs and API/schema contracts stored with project, including explicit work-order authorization and provider-error contracts.
- Local authentication and source/credential isolation passes negative tests.
- First configured provider credential powers Coordinator, PO and Reviewer; no key means no run.
- Review rejections produce concrete findings and versioned PO revisions; iteration limit blocks cleanly.
- A `spec_review` run completes only when the machine gate evaluator confirms Reviewer approval.
- Attempts, leases, output lineage, events and artifact versions persist across server restarts.
- Coordinated backup restores to a clean install with validated database/blob hashes and documented credential recovery.
- All routes enforce local owner identity and CSRF/Origin/Host rules where applicable.
- Responsive M1 interface supports setup, provider, Team, Coordinator, run timeline and artifacts.
- No Developer, integration, or QA automation is falsely represented as M1 complete.

## 13. Open architecture confirmations (nonblocking until ADR sign-off)

- Select the first provider adapter (OpenAI vs Gemini, etc.) based on implementation/testing access, not an assumption that the user owns a specific provider account.
- Confirm desktop packaging strategy: local browser + Python server initially vs packaged desktop later.
- Validate encryption/recovery threat model on all target OSes.
- Sign off and implement Section 14 coordinated backup/recovery protocol, including WAL-aware snapshot, artifact set and encryption metadata.

**Change policy:** Do not edit the approved V2.1 epic to record these decisions. Maintain this technical design and ADR files separately; any product-scope change must go through a documented product change request.


## 14. Coordinated SQLite + artifact + credential-metadata backup/recovery (M1 normative)

A backup is a **consistent recoverable unit**, never an independent copy of the live database and artifact folder. Encryption metadata is part of the same unit. Part A encryption guarantees remain unchanged.

**Backup procedure:**

1. Authenticate the owner and acquire a single application-wide backup barrier that blocks new artifact-reference commits and DEK-wrapper rotation while allowing read-only UI access. Let in-flight artifact registration transactions finish or fail before continuing. The barrier must also fence schema migrations and artifact garbage collection.
2. Take a consistent SQLite snapshot with SQLite's online backup API (or verified `VACUUM INTO` under a compatible lock strategy), rather than copying the live `.db` and guessing whether WAL content was captured. Snapshot includes `encryption_key_metadata`, session-independent owner configuration and all artifact references. Do **not** include live session cookies/secrets or bootstrap credentials in an export.
3. Query the snapshot for the complete set of referenced content hashes. Copy the corresponding immutable blobs into a temporary backup staging directory; verify SHA-256 and fail closed if any referenced blob is missing/mismatched. Content-addressed blob immutability is required; staging and GC must obey the barrier.
4. Generate a versioned manifest with database SHA-256, file list and blob hashes, encryption-wrapper metadata hash, application/schema version, creation time and exclusion policy. Write manifest and backup files to a temporary destination, `fsync`, and atomically finalize the backup only after full verification. Backup failure leaves no apparently successful partial backup.
5. Encrypt the backup archive at rest with a user-approved backup passphrase or equivalent backup encryption key (separate from session tokens); do not bundle plaintext unlock secret, unwrapped DEK, API keys or recovery material. Treat backup export destination as untrusted. Preserve ownership/permission restrictions on output.

**Restore procedure:**

1. Restore only into an empty or explicitly owner-approved offline application data directory; never overwrite a running installation. Verify manifest integrity, archive size/path safety and allowed schema version before writing files.
2. Stage the database and artifacts; verify database snapshot hash and `PRAGMA integrity_check`, foreign keys, every referenced artifact hash, and encrypted key-wrapper metadata/version. Reject orphaned references. Unreferenced blobs may be quarantined or discarded under a documented policy.
3. Validate encryption-key recovery: with the original unlock secret or separately configured recovery material, unwrap DEK and decrypt a nonsecret encrypted validation record. **Do not** require provider calls or expose credentials during verification. If the owner lacks recovery material, allow an explicitly acknowledged *metadata-only recovery path* that discards encrypted provider credentials and forces new keys; never silently bypass decryption.
4. Atomically promote the restored data directory, invalidate old browser sessions and bootstrap a fresh local session. Perform schema migrations only after a successful pre-migration backup/checkpoint. Record restore audit metadata without logging secrets.
5. Confirm artifact navigation and approved specification versions from the restored copy and test Coordinator access only after the user reauthenticates.

**Required clean-install restore test:** create a project, encrypted provider credential, PO spec v1, Reviewer rejection, spec v2 and approval; run a backup while SQLite WAL is active; restore into a clean installation; verify artifact hashes/version lineage/event history, current approved gate, and decryptability with the correct unlock secret; assert wrong secret fails and no session is reused. Repeat with an intentionally missing blob and corrupted manifest to prove restore fails before promotion.

**Operational constraint:** no automatic background backups are implied in M1. A documented owner-initiated export and tested restore is the release requirement. Any later automated schedule must use this same consistent protocol.

## 15. Milestone 1 `spec_review` gate schema (M1 normative)

```yaml
CompletionPolicy:
  id: spec_review
  version: 1
  scope: specification_only
  owner_authorization_required: true
  required:
    - artifact: product_spec
      approval_state: approved
      latest_revision_only: true
    - review: reviewer_result
      status: approved
      target_hash_matches_latest_spec: true
    - task_state: all_required_tasks_completed
    - run_state: running # Must reflect persisted post-review transition, not an LLM-generated value
    - work_order: approved_revision_matches_run
  forbidden_shortcuts:
    - coordinator_model_says_completed
    - PO_self_approval
    - stale_spec_review_approval
  allowed_terminal_state: completed
```

Reviewer approval commit ordering (normative): (1) persist schema-validated `reviewer_result` tied to the latest specification hash, (2) mark Reviewer task and attempt `completed`, (3) transition the run from `review_required` to `running` in the same transaction, (4) evaluate the gate against committed persisted state, (5) atomically transition `running → completed` and append a single completion event. If any step fails, do not mark completion; resume idempotently from persisted state. Replayed Reviewer results must not produce duplicate artifacts, events, or completion transitions. A `changes_required` review also commits its result, then re-enters `running` with a new PO task (subject to round limits), **without** evaluating a terminal pass.

Only the backend gate evaluator may transition this policy's run to `completed`. A Reviewer provides a structured result; the evaluator validates reviewer worker role, assigned task, latest immutable spec hash, schema, revision limit, pending blockers and stored authorization. Implementation-producing runs use **a different completion policy** requiring integration and execution-backed QA (Part A). The `spec_review` policy must never be applied to implementation runs as a shortcut.

**Gate tests:** approving a Reviewer task in `review_required` transitions through a committed `running` state before gate evaluation and completes once; a crash after review commit but before evaluation resumes safely without duplicate events; a `changes_required` result returns to `running` without completing; mismatch between review target hash and latest spec denies completion; approval produced by the PO denies completion; missing owner work-order authorization denies run start; approved Reviewer result with all inputs valid completes once and emits one terminal event, even after duplicate delivery.


## 16. ADR sign-off checklist (architecture-review approval is not ADR sign-off)

The reviewer has **approved the Milestone 1 architecture baseline**, with no blocking findings. Formal acceptance of each proposed ADR remains a separate human decision. Before BE-01 implementation begins, ARCH-01 must record each ADR-001 through ADR-008 as `accepted` (or document an explicit replacement and its downstream impact), including approver, date, revision/hash, alternatives considered and relevant test evidence. Record the two clarifications in this revision in the ADR-006 and persistence/API decisions, rather than relying solely on this appendix.

**Required ARCH-01 evidence:** signed ADR register; Work Order schema/migration showing separate `status` and `approval_status` plus immutable revision records; OpenAPI approval/run-start schemas; Reviewer commit/gate sequencing diagram or transaction pseudocode; unit and real-SQLite regression tests for both transition contracts. Product baseline Part A stays unchanged.
