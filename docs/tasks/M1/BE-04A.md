# BE-04A — Coordinator proposal revisions and approval API

**Milestone:** M1  
**Parent work package:** `BE-04`  
**Estimated active implementation block:** **5–6 hours** (planning estimate, not a guaranteed elapsed-time promise).  
**Dependencies:** `BE-03B`  
**Approval state:** Proposed task decomposition; implementation not started  
**Spec authority:** `../../reference/APPROVED_BASELINE.md` (Part A) and technical Part B; the signed ADR pack takes effect after acceptance.  
**UX authority:** `../../design/DESIGN_SPEC.md` for relevant screens, after UX approval.  

## Objective

Persist Work Order proposed revision, immutable original request, revision hash, explicit approval/rejection/supersession and optimistic version checks.

## Exact deliverable

Propose/read/approve/reject routes with approval_status and status distinct.

## In scope

- Implement only the named objective and the smallest required tests.
- Follow established contracts rather than improvising authorization, credential handling, scheduling, artifact provenance or terminal gates.
- Keep unrelated files and behaviors unchanged; do not expand into successor tasks.

## Out of scope

- Unapproved provider choice or formal ADR acceptance performed by an AI agent.
- Later-milestone functionality unless explicitly named in this task.
- Hidden background changes to unrelated work packages.

## Acceptance criteria

1. Propose/read/approve/reject routes with approval_status and status distinct.
2. All relevant state and API responses align with the approved spec and prevent unauthorized transition.
3. The task includes executable automated tests, or, for architecture sign-off, signed/evidenced decision records.
4. No secrets appear in logs or frontend storage; any touched security boundary has negative-path tests.
5. A reviewer can verify the task independently with documented commands and artifacts.

## Required test cases

- Positive: main user/service flow works and matches schema.
- Negative/edge: No implicit approval; stale hash denied; duplicate owner approval idempotent.
- Regression: no previously accepted lifecycle transitions, role permissions or IDs are silently changed.

## Suggested implementation steps

1. Read the corresponding baseline section and dependency output contracts.
2. Add/update interfaces, schema or UI components for this task only.
3. Write positive and negative tests; run them locally.
4. Validate typed errors, persistence/audit effects and no extra external calls.
5. Record evidence and ask for review rather than self-approving.

## Task-specific verification contract (mandatory)

1. POST /api/work-orders/{id}/approve validates expected_revision + expected_proposal_hash + Idempotency-Key and owner session in one BEGIN IMMEDIATE transaction; duplicate identical key returns original 200 response, no run.
2. POST /api/work-orders/{id}/reject follows the rejection contract in ARCH-01_DECISION_PACK.md; exact current revision/hash is mandatory; successful rejection sets approval_status=rejected, does not set status=completed and creates no run.
3. Stale revision/hash, already approved or superseded proposals reject with 409; a reused idempotency key with a different request body returns IDEMPOTENCY_CONFLICT (409); every successful transition emits one audit record.


## Handoff template (agent must fill)

```yaml
task_id: BE-04A
status: ready_for_review
changed_files: []
contracts_changed: []
commands_run: []
tests_passed: []
tests_failed: []
artifact_hashes: []
risks_and_followups: []
reviewer_decision: pending
```

**Done condition:** Acceptance criteria and required test cases pass, documentation is updated, and the reviewer records approval. Timebox pressure does not justify skipping negative tests. Split the task again if it exceeds one implementation block.
