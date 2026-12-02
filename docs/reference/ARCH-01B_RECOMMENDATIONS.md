# ARCH-01B decision-support recommendations (ADR-005–008 and first provider)

**Status:** ADR-005–008 accepted by the owner on 2026-12-02 ([ADR comment](https://github.com/aisolutionscy-tech/orbit-agents/issues/6#issuecomment-7341210502)). The owner then selected OpenAI API with a USD $5 prepaid-only budget and restated the local deployment targets ([provider comment](https://github.com/aisolutionscy-tech/orbit-agents/issues/6#issuecomment-7341492078)).
**Approver:** Minas Eleftheriou (@aisolutionscy-tech).
**Source revision:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (decision pack).
**Effect:** The signed provider decision completes ARCH-01 after independent review and merge. ADR-001–004 are unchanged, and implementation verification remains `not_started`.

| ID               | Topic                    | Recommendation status | Owner decision |
| ---------------- | ------------------------ | --------------------- | -------------- |
| ADR-005          | Artifact storage         | Recommended           | Accepted       |
| ADR-006          | Orchestration protocol   | Recommended           | Accepted       |
| ADR-007          | ProjectSource imports    | Recommended           | Accepted       |
| ADR-008          | Acceptance-test adequacy | Recommended           | Accepted       |
| Provider choice  | First M1 adapter         | OpenAI API            | Accepted       |

## ADR-005 — Artifact storage

- **recommendation:** Immutable SHA-256 content-addressed blob store on the local filesystem. Write to a temp file, `fsync`, atomic rename, then `fsync` the directory. Metadata and references live in SQLite (ADR-002).
- **alternatives:** (a) all artifacts as SQLite BLOBs; (b) external object store.
- **tradeoffs:**
  - Blob store: cheap dedupe, no database bloat, easy hash verification. Needs a rename/commit protocol and a garbage-collection barrier so a blob is never collected while a metadata row is being committed.
  - SQLite BLOBs: one transactional unit and simple backup, but database growth, slower backup and larger lock windows.
  - Object store: unnecessary network and credential surface for a local-first M1.
- **security:** Verify hash on read; quarantine mismatches and never serve them. Paths derive only from the hash, never from user input. Blobs must not contain provider credentials (ADR-004).
- **decision_criteria:** Crash consistency, GC barrier, coordinated backup of metadata plus blobs.
- **deferred_verification_ids (planned, not run):** `ART-HASH-QUARANTINE` (hash mismatch quarantine), `ART-NO-DANGLING-REF`, `ART-GC-BARRIER`, `BAK-01`, `BAK-02` (restore all blobs), `REL-01A`.

## ADR-006 — Orchestration protocol

- **recommendation:** Deterministic scheduler with persistent tasks, leases and attempts; owner-approved immutable work orders; typed provider failures; backend-owned gate evaluator. Keep two state dimensions (lifecycle and gate outcome), commit review results before gate evaluation, and treat an outcome-unknown timeout after dispatch as manual handling with no automatic resend.
- **alternatives:** (a) event-sourced external queue; (b) in-memory scheduling.
- **tradeoffs:**
  - Persistent SQLite scheduler: restart-safe and auditable with no new infrastructure. Throughput is limited, which suits sequential M1 execution.
  - External queue: scales, but adds a service, credentials and operational burden.
  - In-memory: simplest, but loses state and risks duplicate or lost runs on crash.
- **security:** Approvals bind to a work-order hash so stale approval is rejected. Workers never receive credentials. Gates are evaluated only by the backend, never by an agent.
- **decision_criteria:** Two state dimensions, review commit ordering, exact `spec_review` gate, unknown-outcome manual handling.
- **deferred_verification_ids (planned, not run):** `ORCH-DUP-RUN`, `ORCH-STALE-APPROVAL`, `ORCH-CRASH-REVIEW-GATE` (crash between reviewer commit and gate), `PROV-01`, `PROV-02` (timeout post-dispatch).

## ADR-007 — ProjectSource imports

- **recommendation:** M1 supports blank projects only, rooted at an immutable empty-tree hash. The schema anticipates future import types, but unsupported import methods are rejected in M1.
- **alternatives:** directory import in M1; ZIP import in M1.
- **tradeoffs:**
  - Blank-only: removes path traversal, symlink, zip-slip, size and secret-scan risk from M1 and keeps the milestone small. Users cannot start from existing code until M2.
  - Directory/ZIP import: more useful, but needs a hardened import pipeline that M1 has not budgeted.
- **security:** Defers all filesystem import safety (traversal, symlinks, bombs, secrets in sources) to an explicit M2 task.
- **decision_criteria:** Confirm blank-only M1 scope; filesystem import safety deferred to M2.
- **deferred_verification_ids (planned, not run):** `SRC-BLANK-ROOT-STABLE` (stable root hash), `SRC-REJECT-UNSUPPORTED` (unsupported import methods rejected).

## ADR-008 — Acceptance-test adequacy

- **recommendation:** Ship the `RequirementTestMapping` schema and policy tests in M1. Enforce substantive behavioral and negative assertions through the QA gate in M2.
- **alternatives:** evidence only at runner level; manual review only.
- **tradeoffs:**
  - Schema now, enforcement in M2: early traceability without blocking M1 on QA tooling. M1 mapping coverage is metadata-level only.
  - Runner-only evidence: cannot detect vacuous tests.
  - Manual review only: not deterministic or repeatable.
- **security:** QA success must be tied to runner evidence for the exact candidate; an agent never self-certifies.
- **decision_criteria:** M1 limited to schema and policy tests; M2 QA gate expectations confirmed.
- **deferred_verification_ids (planned, not run):** `QA-MAP-COVERAGE` (coverage metadata), `QA-BEHAVIORAL-ASSERT` (M2: behavioral criteria need meaningful assertion evidence).

## First provider comparison

Provider terms, quotas, prices and model names change. This comparison is preserved as decision-time context and must be rechecked during implementation. The owner selected OpenAI API with a fixed prepaid-only budget; no real credential was used and no provider was called during this decision.

**Key distinction:** a consumer chat subscription (for example a ChatGPT, Gemini or Claude consumer plan) is a different product from API access. Consumer plans generally do not include API credit and must not be assumed to. The adapter needs an API key from the provider's developer console, billed separately.

| Option                     | Access needed                    | Credentials                | Cost exposure to confirm                       | Notes                                          |
| -------------------------- | -------------------------------- | -------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| OpenAI API                 | Developer account with API key   | User-owned API key         | USD $5 prepaid only; auto-reload off           | Selected; structured output suits typed contracts |
| Google Gemini API          | Google AI Studio / API key       | User-owned API key         | Free tier exists with limits; confirm paid overage | Free tier may help M1 testing; confirm data-use terms |
| Anthropic API              | Console account with API key     | User-owned API key         | Pay-as-you-go; confirm any free credit         | Separate from consumer Claude plans             |

**Owner decision:** OpenAI API is the first M1 adapter. The approved budget is USD $5 prepaid only, auto-reload OFF, a $5 project hard limit and no automatic paid overage. Credentials remain owner-supplied at runtime and no model is assumed available before credential validation. See the [signed provider selection record](OPENAI_PROVIDER_SELECTION.md).

**Capability assumptions to verify for OpenAI:** model listing, JSON/structured output, streaming, per-request usage reporting, rate-limit guidance and a returned model snapshot/version identifier where available.

**Typed failure and retry handling (adapter contract, `normalizeProviderError()`):**

| Normalized type      | Example cause                                      | Handling |
| -------------------- | -------------------------------------------------- | -------- |
| `invalid_credential` | Rejected or revoked credential                     | No retry; block dependent runs; require owner re-entry |
| `permission_denied`  | Model access denied or provider quota/billing block | No retry; block runs; surface owner-controlled remediation; never enable overage |
| `rate_limited`       | 429 with retry guidance                            | Bounded backoff within attempt and budget limits; then block |
| `transient_failure`  | Failure known to have occurred before dispatch     | Bounded retry only when `was_dispatched=false` or provider confirms non-acceptance (PROV-01) |
| `outcome_unknown`    | Timeout or connection loss after possible dispatch | Never resend blindly; reconcile or require owner resolution (PROV-02) |

Quota, credit, project and organization limits map to `permission_denied` with a redacted quota/billing reason. Application schema validation is rejected before dispatch and is not a provider failure; a provider-side unsupported-model rejection maps to `permission_denied`. Normalized errors carry `provider_request_id` when available, `retry_after`, `was_dispatched` and `outcome_known`.

Provider SDK types and raw errors must not leave the adapter.

**Test strategy:** Deterministic fake adapter for all automated tests, with no real provider calls in CI. Any live capability check is a separate, owner-run, manual step with an owner-supplied key and spending cap.

**Supported OS/deployment:** Local browser application and same-origin API on IPv4 loopback. Windows 11 and Ubuntu 24.04 LTS are the M1 development/test targets; macOS packaging is deferred.

## Recorded owner decision

The owner approved OpenAI API with a USD $5 prepaid-only budget, auto-reload disabled and no automatic paid overage. Provider credential provisioning and live capability checks remain manual owner-controlled implementation evidence. After this follow-up is independently reviewed and merged, BE-01 may begin.
