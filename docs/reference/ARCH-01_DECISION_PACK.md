# Multi-Agent Workspace — ARCH-01 Formal ADR Decision Pack

**Document type:** Focused architecture sign-off and implementation handoff (not a product-spec revision)  
**Source:** `multi_agent_workspace_combined_v2_1_m1_adr_signoff_ready.md`  
**Source SHA-256:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08`  
**Product baseline:** V2.1 approved and frozen.  
**Architecture review:** Approved.  
**Formal ADR status:** **PENDING — no ADR is accepted by this document.**  
**Prepared:** 2026-11-20.

> **Authority:** An architecture review approval does not constitute human approval of ADR-001–ADR-008. Mark each ADR accepted only after its designated approver records an explicit decision and supporting evidence. Do not start BE-01 until ARCH-01 sign-off is complete.

## 1. Decision register

| ADR | Decision topic | Proposal status | Human decision | Approver | Signed date | Evidence |
|---|---|---|---|---|---|---|
| ADR-001 | Application stack | Proposed | Pending | — | — | Pending |
| ADR-002 | Local persistence | Proposed | Pending | — | — | Pending |
| ADR-003 | Local authentication | Proposed | Pending | — | — | Pending |
| ADR-004 | Credential encryption lifecycle | Proposed | Pending | — | — | Pending |
| ADR-005 | Artifact storage | Proposed | Pending | — | — | Pending |
| ADR-006 | Orchestration protocol | Proposed | Pending | — | — | Pending |
| ADR-007 | ProjectSource imports | Proposed | Pending | — | — | Pending |
| ADR-008 | Acceptance-test adequacy | Proposed | Pending | — | — | Pending |

## 2. Decisions requiring explicit selection

**First provider:** `UNSELECTED`. Choose one actual adapter for Milestone 1 (e.g., OpenAI or Gemini) and record specific test credentials/capability verification separately. Do not assume the user's provider account supports a particular model.

**Deployment:** Proposed local browser + Python server bound to loopback, with same-origin serving, authenticated local sessions, and authenticated container-to-control-plane links. Record accepted distribution mode and supported operating systems in the ADR sign-off.

**Credential recovery:** Explicitly acknowledge the documented consequence that losing the unlock secret without offline recovery material requires provider-key re-entry. Record whether optional recovery-material UX is in M1; no silent bypass.

## 3. Individual ADR sign-off records
## Decision-time vs implementation-time evidence (mandatory)

**ADR decision-time:** An authorized human can accept/reject an ADR using design evidence only: alternatives and tradeoffs, threat model, protocol sketch, schema/interface feasibility assessment, expected security controls, selected provider/deployment, source hash, approver, date and explicitly planned verification IDs. An ADR acceptance means the design decision was accepted; it **does not** assert the implementation or tests are complete.

**Implementation-time:** Service bootstrap, migrations, E2E, real SQLite concurrency, container-auth integration, backup restoration and QA gate tests run later under the named BE/SEC/FE/QA/REL tasks. Record real command, commit, environment, output location and pass/fail result there. A failed implementation test blocks release and may trigger ADR reconsideration, but does not retroactively fabricate pre-sign-off evidence.

**Sign-off fields:** `decision`, `approver`, `date`, `source_sha256`, `alternatives`, `rationale`, `decision_time_evidence`, `deferred_test_ids`, `implementation_verification_status: not_started`. Agents must not mark ADRs accepted or prefill verification as passed.

### ADR-001 — Application stack

**Proposed decision:** Python 3.12+, FastAPI/Pydantic v2, SQLAlchemy 2/Alembic, React/TypeScript/Vite, pytest, Playwright.  
**Alternatives considered:** Single-language TypeScript full stack; Django backend.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Approve framework compatibility/security maintenance and prove localhost same-origin SPA serving.  
**Implementation-time validation (not a prerequisite to ADR decision):** Service bootstrap; API schema generation; browser E2E smoke.  
**Evidence links / commit hashes:** `________________________________`

### ADR-002 — Local persistence

**Proposed decision:** SQLite WAL, FK ON, versioned Alembic migrations; single writer/scheduler with transactional claims.  
**Alternatives considered:** PostgreSQL locally; embedded document store.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Validate writes under real SQLite concurrency, upgrade/downgrade strategy, backup barrier.  
**Implementation-time validation (not a prerequisite to ADR decision):** Concurrent claim race; migration round-trip; WAL snapshot/restore.  
**Evidence links / commit hashes:** `________________________________`

### ADR-003 — Local authentication

**Proposed decision:** One-time bootstrap, Argon2id unlock, hashed opaque sessions, SameSite Strict cookies, CSRF, Host/Origin/CSP enforcement.  
**Alternatives considered:** OS-native auth only; bearer tokens for browser.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Confirm trusted hostnames, HTTP loopback cookie handling, container networking and WebSocket/SSE coverage.  
**Implementation-time validation (not a prerequisite to ADR decision):** Unauthenticated, CSRF, cross-origin, Host spoof, DNS rebinding, WS negative tests.  
**Evidence links / commit hashes:** `________________________________`

### ADR-004 — Credential encryption lifecycle

**Proposed decision:** Random DEK wrapped under Argon2id KEK; AES-256-GCM per-record; rotation and documented loss/re-entry.  
**Alternatives considered:** OS keyring wrapping; OS credential manager.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Security owner acknowledges password loss semantics and recovery UX; tests verify rotation and back-up.  
**Implementation-time validation (not a prerequisite to ADR decision):** Ciphertext-only DB/logs; wrong secret fails; rotation; recovery import.  
**Evidence links / commit hashes:** `________________________________`

### ADR-005 — Artifact storage

**Proposed decision:** Immutable SHA-256 blob store, atomic fsync/rename, metadata in SQLite.  
**Alternatives considered:** All artifacts in SQLite; object store.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Approve crash consistency, garbage collection barrier and coordinated backup.  
**Implementation-time validation (not a prerequisite to ADR decision):** Hash mismatch quarantine; no unreferenced references; restore all blobs.  
**Evidence links / commit hashes:** `________________________________`

### ADR-006 — Orchestration protocol

**Proposed decision:** Deterministic scheduler, persistent tasks/leases/attempts, owner-approved immutable work orders, typed provider failures, backend gate evaluator.  
**Alternatives considered:** Event-sourced external queue; in-memory scheduling.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Confirm two state dimensions, review commit ordering, exact spec_review gate and unknown-outcome manual handling.  
**Implementation-time validation (not a prerequisite to ADR decision):** Duplicate run; stale approval; crash between reviewer commit and gate; timeout post-dispatch.  
**Evidence links / commit hashes:** `________________________________`

### ADR-007 — ProjectSource imports

**Proposed decision:** M1 blank projects only with immutable empty-tree root hash; schema anticipates future imports.  
**Alternatives considered:** Directory import in M1; ZIP import in M1.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Confirm blank-only M1 scope and defer filesystem import safety to M2.  
**Implementation-time validation (not a prerequisite to ADR decision):** Blank root hash stable; attempts at unsupported import methods rejected.  
**Evidence links / commit hashes:** `________________________________`

### ADR-008 — Acceptance-test adequacy

**Proposed decision:** RequirementTestMapping schema ready in M1; substantive behavioral/negative assertions enforced for M2 QA.  
**Alternatives considered:** Evidence only at runner level; manual review only.  
**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`  
**Approver / date:** `________________ / ________________`  
**Accepted source revision/hash:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (replace only if source changes)  
**Decision rationale / deviations:** `________________________________`  
**Decision criteria:** Confirm M1 scope limited to schema/policy tests and M2 QA gate expectations.  
**Implementation-time validation (not a prerequisite to ADR decision):** Coverage metadata tests; behavioral criteria require meaningful assertion evidence in M2.  
**Evidence links / commit hashes:** `________________________________`

## 4. BE-01 executable persistence contract (implementation proposal; validate during ADR sign-off)

The following entities and constraints implement Part B without modifying Part A. Database IDs should use a consistent string/UUID convention, with all foreign keys enabled. `owner_id` is derived from the authenticated session, never request input.

```sql
CREATE TABLE work_orders (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id),
  project_id TEXT NOT NULL REFERENCES projects(id),
  immutable_user_request TEXT NOT NULL,
  request_type TEXT NOT NULL,
  completion_policy_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN
    ('draft','ready','running','blocked','completed','failed','cancelled')),
  approval_status TEXT NOT NULL CHECK (approval_status IN
    ('proposed','approved','rejected','superseded')),
  revision INTEGER NOT NULL CHECK (revision >= 1),
  proposal_hash TEXT NOT NULL,
  approved_revision INTEGER,
  approved_at TEXT,
  approved_by_owner_id TEXT REFERENCES owners(id),
  CHECK ((approval_status = 'approved') = (approved_revision IS NOT NULL))
);

CREATE TABLE work_order_revisions (
  work_order_id TEXT NOT NULL REFERENCES work_orders(id),
  revision INTEGER NOT NULL CHECK (revision >= 1),
  proposal_hash TEXT NOT NULL,
  proposal_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (work_order_id, revision),
  UNIQUE (work_order_id, revision, proposal_hash)
);

CREATE TABLE work_order_approvals (
  id TEXT PRIMARY KEY,
  work_order_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  proposal_hash TEXT NOT NULL,
  owner_id TEXT NOT NULL REFERENCES owners(id),
  authorized_at TEXT NOT NULL,
  FOREIGN KEY (work_order_id, revision, proposal_hash)
    REFERENCES work_order_revisions(work_order_id, revision, proposal_hash),
  UNIQUE (work_order_id, revision)
);

CREATE TABLE runs (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id),
  work_order_id TEXT NOT NULL REFERENCES work_orders(id),
  approved_work_order_revision INTEGER NOT NULL,
  status TEXT NOT NULL,
  completion_policy_id TEXT NOT NULL,
  gate_version INTEGER NOT NULL,
  UNIQUE (work_order_id, approved_work_order_revision),
  FOREIGN KEY (work_order_id, approved_work_order_revision)
    REFERENCES work_order_approvals(work_order_id, revision)
);

CREATE TABLE idempotency_records (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id),
  operation TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL,
  response_json TEXT,
  UNIQUE (owner_id, operation, key_hash)
);
```

**Implementation note:** SQLite has no built-in owner-scoped row-level security. Every read/write must enforce authenticated owner/project association in service queries, with negative tests. Add immutable revision write guards or append-only services; a plain table declaration does not itself prevent updates. Enforce `approved_revision = current revision` and matching hash during `BEGIN IMMEDIATE` transactions. The approval-status check above implies a superseded approval must clear the mutable `approved_revision` while preserving the immutable historical `work_order_approvals` row.

**Migration package:** `0001_owner_auth`, `0002_project_credentials_workers`, `0003_work_orders_revisions_approvals`, `0004_runs_tasks_attempts_events`, `0005_artifacts_backup_metadata`. Numbering is illustrative; use a migration graph with revision identifiers. Each migration needs FK checks, data upgrade validation, and a documented rollback strategy.

## 5. OpenAPI contract: owner approval and run creation

These are proposed field-level contracts for implementation. Authentication cookie, validated `Origin`/`Host`, and CSRF protections apply to all mutating operations.

```yaml
POST /api/work-orders/{work_order_id}/approve:
  headers:
    Idempotency-Key: required
    X-CSRF-Token: required
  request:
    expected_revision: integer
    expected_proposal_hash: string
  success: 200
  response:
    approval_id: string
    work_order_id: string
    approved_revision: integer
    approved_proposal_hash: string
    approval_status: approved
    status: draft | ready
  errors:
    401: authentication_required
    403: csrf_or_authorization_failed
    409: WORK_ORDER_VERSION_CONFLICT | IDEMPOTENCY_CONFLICT
    422: missing_prerequisites

POST /api/projects/{project_id}/runs:
  headers:
    Idempotency-Key: required
    X-CSRF-Token: required
  request:
    work_order_id: string
    approved_revision: integer
  success: 200 | 201 # 201 new, 200 existing run
  response:
    run_id: string
    work_order_id: string
    approved_work_order_revision: integer
    status: string
  errors:
    401: authentication_required
    403: csrf_or_authorization_failed
    409: WORK_ORDER_VERSION_CONFLICT | IDEMPOTENCY_CONFLICT
    422: missing_prerequisites

GET /api/work-orders/{work_order_id}:
  response:
    id: string
    status: draft | ready | running | blocked | completed | failed | cancelled
    approval_status: proposed | approved | rejected | superseded
    revision: integer
    proposal_hash: string
    approved_revision: integer | null
```

**Atomic approval:** `BEGIN IMMEDIATE` → authenticated owner lookup → validate current revision/hash and credentials/worker prerequisites → persist unique approval record → update approval_status and optionally readiness state → persist idempotent response → commit. Approval never inserts a run.

**Atomic run start:** `BEGIN IMMEDIATE` → owner/project lookup → check approval for exact active revision and policy → look for existing `(work_order_id, revision)` run → insert one run and initial task graph if missing → persist idempotent response → commit. Same key with different payload returns conflict; duplicate approved start returns original run ID and must not schedule extra tasks.

### Work Order rejection: explicit API contract

```yaml
POST /api/work-orders/{work_order_id}/reject:
  auth: owner_session_required
  headers:
    Idempotency-Key: required
    X-CSRF-Token: required
  request:
    expected_revision: integer
    expected_proposal_hash: string # sha256 of immutable current proposal
    reason: string # required; 1..2000 chars, scrub secrets
  success: 200
  response:
    work_order_id: string
    revision: integer
    proposal_hash: string
    approval_status: rejected
    status: draft | ready # existing execution state unchanged
    rejection_id: string
    audit_event_id: string
  errors:
    401: authentication_required
    403: csrf_or_owner_authorization_failed
    404: work_order_not_found
    409: WORK_ORDER_VERSION_CONFLICT | INVALID_APPROVAL_TRANSITION | IDEMPOTENCY_CONFLICT
    422: invalid_reason
```

**Atomic rejection:** `BEGIN IMMEDIATE` → authenticate owner/project association → verify active immutable revision and hash → reject only if `approval_status=proposed` and no associated run exists → insert immutable rejection record (or uniquely keyed transition record) and single audit event → update `approval_status=rejected` leaving execution `status` unchanged → persist idempotency response → commit. No run is created. Duplicate same idempotency key and identical body returns same response; same key with different body returns 409. An already-approved, rejected or superseded revision cannot be rejected through this endpoint; create a new revision or explicit cancellation instead. A rejected revision is never runnable. Any later revision is independently proposed and requires fresh owner approval.

**Implementation ownership:** `BE-04A` implements request validation and atomic mutation; `QA-01A` tests stale/hash, duplicate, conflicting and already-approved rejection. Required tests `WO-07` through `WO-10` below.

## 6. Reviewer approval terminal-gate sequence

```mermaid
flowchart TD
  A[Reviewer schema and policy validated] --> B[BEGIN transaction]
  B --> C[Persist reviewer result and immutable artifact]
  C --> D[Complete Reviewer task and attempt]
  D --> E[Transition review_required to running]
  E --> F[Commit]
  F --> G[Backend spec_review gate evaluation]
  G --> H{All persisted gate predicates true?}
  H -->|No| I[Remain nonterminal or blocked]
  H -->|Yes| J[Guarded running to completed transaction]
  J --> K[Single terminal event]
  F --> L[Crash before gate]
  L --> G
```

**Non-negotiable invariants:** Reviewer output is data, not a state-transition command; gate checks authorization, task actor/role, latest spec hash, latest review, round limits and `running` state; implementation runs never use `spec_review`; gate evaluation is idempotent. On `changes_required`, persist findings and schedule the next PO revision within limits, not a terminal gate.

## 7. Required acceptance and negative tests

| ID | Test | Observable result |
|---|---|---|
| AUTH-01 | Unauthenticated localhost API mutation | 401; no DB writes |
| AUTH-02 | Forged Origin/Host or missing CSRF | 403/rejected; no mutation |
| WO-01 | Propose Work Order | No PO/Reviewer task or run exists |
| WO-02 | Approve exact revision/hash | Approval record exists; run count remains zero |
| WO-03 | Stale revision/hash approval | 409; no new authorization |
| WO-04 | Concurrent duplicate run-start in real SQLite | One run/task graph, same run ID |
| WO-05 | Reuse idempotency key for different body | 409; original record unchanged |
| WO-06 | Supersede approved unstarted revision | New revision requires fresh approval; old approval auditable |
| WO-07 | Reject exact proposed revision/hash | 200, immutable rejection + one audit record; no run |
| WO-08 | Reject stale revision/hash or already-approved proposal | 409, no state mutation |
| WO-09 | Retry same rejection/idempotency key | Same response, one rejection/audit event |
| WO-10 | Reuse rejection key with different body | 409 IDEMPOTENCY_CONFLICT; no additional mutation |
| REV-01 | Reviewer approval committed from review_required | Task complete; run returns running, then gate completes |
| REV-02 | Crash between review commit and gate | Recovery completes once, no duplicate artifacts/events |
| REV-03 | Reviewer rejects with findings | New bounded PO revision, run nonterminal |
| REV-04 | Reviewer approves stale spec hash | Gate refuses completion |
| PROV-01 | Failure before provider dispatch | Bounded retry if typed transient |
| PROV-02 | Timeout after provider dispatch | outcome_unknown; no automatic resend |
| DB-01 | Competing task lease claims with real SQLite connections | One lease owner succeeds |
| ART-01 | Corrupt artifact content hash | Quarantine and reject downstream read |
| BAK-01 | WAL-active backup into clean install | DB and all blob refs validate; credential unlock passes |
| BAK-02 | Missing blob or altered manifest | Restore fails before promotion |

Run the concurrency and WAL suites against actual SQLite connections; mocks are insufficient. No implementation tests are claimed to have run by this decision pack.

## 8. Milestone 1 execution backlog and handoff

| Order | Package | Depends on | Output gate |
|---|---|---|---|
| 1 | ARCH-01 | None | 8 accepted ADR records with approver/date/revision/evidence; first provider and deployment recorded |
| 2 | BE-01 | ARCH-01 | Alembic migrations, persistence constraints, owner-scoped queries, real-SQLite tests |
| 3 | SEC-01 | BE-01 | Bootstrap/session/CSRF/Host/Origin hardening negative suite |
| 4 | SEC-02 | SEC-01 | Credential encryption, rotation, recovery and decryptability tests |
| 5 | BE-02 | SEC-02 | Selected provider adapter, typed error classification, fake adapter tests |
| 6 | BE-03 | BE-01, BE-02 | Worker registry + role/tool/policy enforcement |
| 7 | BE-04 | BE-03 | Work Order authorization, leases, scheduler, idempotent retries |
| 8 | BE-05 | BE-01 | Immutable artifacts, audit trail, backup manifest |
| 9 | BE-06 | BE-04, BE-05 | PO/Reviewer bounded loop, deterministic spec_review completion |
| 10 | FE-01 / FE-02 / FE-03 | Relevant API contracts | Secure local UI, team builder, coordinator, runs/artifacts |
| 11 | QA-01 | Vertical slice | Contract + security + concurrency + Playwright suites |
| 12 | REL-01 | SEC-02, BE-05, QA-01 | Loopback packaging, backup restore, clean-install smoke |

**Parallel opportunities:** BE-05 can proceed while provider/policy tasks are underway once BE-01 is stable; frontend scaffolding and contract mocks can start after API schemas are approved. Actual M1 workflow execution remains sequential.

## 9. Sign-off checkpoint

Complete this only after actual review:

- [ ] ADR-001 accepted or replaced
- [ ] ADR-002 accepted or replaced
- [ ] ADR-003 accepted or replaced
- [ ] ADR-004 accepted or replaced
- [ ] ADR-005 accepted or replaced
- [ ] ADR-006 accepted or replaced
- [ ] ADR-007 accepted or replaced
- [ ] ADR-008 accepted or replaced
- [ ] First provider selected and validated
- [ ] Deployment strategy and supported OSes recorded
- [ ] Source revision/hash and named approver recorded for each ADR
- [ ] BE-01 authorized to begin

**Status until completed: ARCH-01 awaiting formal decision; implementation not started.**
