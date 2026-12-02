# ARCH-01B decision-support recommendations (ADR-005–008 and first provider)

**Status:** ADR-005–008 accepted by the owner on 2026-12-02 ([comment](https://github.com/aisolutionscy-tech/orbit-agents/issues/6#issuecomment-7341210502)); first provider and supported OS/deployment still Pending (the comment left them as unfilled placeholders). This document is an AI recommendation, not approval.
**Approver required:** Minas Eleftheriou (@aisolutionscy-tech), by an owner-authored comment on issue #6.
**Source revision:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (decision pack).
**Effect:** Nothing here authorizes BE-01 or any other implementation. ADR-001–004 are unchanged.

| ID               | Topic                    | Recommendation status | Owner decision |
| ---------------- | ------------------------ | --------------------- | -------------- |
| ADR-005          | Artifact storage         | Recommended           | Accepted       |
| ADR-006          | Orchestration protocol   | Recommended           | Accepted       |
| ADR-007          | ProjectSource imports    | Recommended           | Accepted       |
| ADR-008          | Acceptance-test adequacy | Recommended           | Accepted       |
| Provider choice  | First M1 adapter         | Pending               | Pending        |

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

Provider terms, quotas, prices and model names change and were **not verified against live provider pages** for this draft. The owner must confirm them before signing. No real credential was used and no provider was called.

**Key distinction:** a consumer chat subscription (for example a ChatGPT, Gemini or Claude consumer plan) is a different product from API access. Consumer plans generally do not include API credit and must not be assumed to. The adapter needs an API key from the provider's developer console, billed separately.

| Option                     | Access needed                    | Credentials                | Cost exposure to confirm                       | Notes                                          |
| -------------------------- | -------------------------------- | -------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| OpenAI API                 | Developer account with API key   | User-owned API key         | Pay-as-you-go; confirm any free tier or credit | Structured output support suits typed contracts |
| Google Gemini API          | Google AI Studio / API key       | User-owned API key         | Free tier exists with limits; confirm paid overage | Free tier may help M1 testing; confirm data-use terms |
| Anthropic API              | Console account with API key     | User-owned API key         | Pay-as-you-go; confirm any free credit         | Separate from consumer Claude plans             |

**Recommendation:** Pick one by owner confirmation of (1) an existing API key, (2) a spending cap or no-overage setting, and (3) model availability. If the owner has none, prefer the option with a documented free tier and a hard spending limit. This draft does not name a provider, so the choice stays `Pending`.

**Capability assumptions to verify per chosen provider:** model listing endpoint, JSON/structured output, streaming, per-request usage reporting, rate-limit headers, and a returned model snapshot/version identifier.

**Typed failure and retry handling (adapter contract, `normalizeProviderError()`):**

| Normalized type            | Example cause                          | Handling                                           |
| -------------------------- | -------------------------------------- | -------------------------------------------------- |
| `auth_invalid`             | 401/403, revoked key                   | No retry; block dependent runs; prompt re-entry    |
| `rate_limited`             | 429                                    | Bounded backoff honoring retry-after; then fail    |
| `transient_pre_dispatch`   | Connection failure before request sent | Bounded retry (PROV-01)                            |
| `outcome_unknown`          | Timeout after dispatch                 | No automatic resend; manual handling (PROV-02)     |
| `quota_exhausted`          | Billing or quota limit                 | No retry; surface to owner; never accept overage   |
| `invalid_request`          | Schema or model rejected               | No retry; fail with typed error                    |

Provider SDK types and raw errors must not leave the adapter.

**Test strategy:** Deterministic fake adapter for all automated tests, with no real provider calls in CI. Any live capability check is a separate, owner-run, manual step with an owner-supplied key and spending cap.

**Supported OS/deployment:** ADR-001–004 and the deployment decision were already accepted by the owner; this document does not change them. The owner should restate the supported OS and deployment target when signing the provider choice.

## Owner decision template

Reply on issue #6 with a decision for each item. Anything not explicitly decided stays Pending.

```text
ADR-005: Accepted | Rejected | Superseded — <rationale/deviation>
ADR-006: Accepted | Rejected | Superseded — <rationale/deviation>
ADR-007: Accepted | Rejected | Superseded — <rationale/deviation>
ADR-008: Accepted | Rejected | Superseded — <rationale/deviation>
First provider: <name> — API access confirmed, spending cap: <value>
Supported OS/deployment: <value>
```

After that comment, a follow-up change records the signed ADR files. BE-01 stays blocked until then.
