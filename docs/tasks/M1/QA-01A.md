# QA-01A — Security and API integration regression suite

**Milestone:** M1  
**Parent work package:** `QA-01`  
**Estimated active implementation block:** **5–6 hours** (planning estimate, not a guaranteed elapsed-time promise).  
**Dependencies:** `BE-06B`, `FE-03C`  
**Approval state:** Proposed task decomposition; implementation not started  
**Spec authority:** `../../reference/APPROVED_BASELINE.md` (Part A) and technical Part B; the signed ADR pack takes effect after acceptance.  
**UX authority:** `../../design/DESIGN_SPEC.md` for relevant screens, after UX approval.  

## Objective

Run real SQLite auth/CSRF/Host/Origin, approval-idempotency, scheduler race and provider-unknown-outcome tests.

## Exact deliverable

Automated regression suite with CI instructions and evidence.

## In scope

- Implement only the named objective and the smallest required tests.
- Follow established contracts rather than improvising authorization, credential handling, scheduling, artifact provenance or terminal gates.
- Keep unrelated files and behaviors unchanged; do not expand into successor tasks.

## Out of scope

- Unapproved provider choice or formal ADR acceptance performed by an AI agent.
- Later-milestone functionality unless explicitly named in this task.
- Hidden background changes to unrelated work packages.

## Acceptance criteria

1. Automated regression suite with CI instructions and evidence.
2. All relevant state and API responses align with the approved spec and prevent unauthorized transition.
3. The task includes executable automated tests, or, for architecture sign-off, signed/evidenced decision records.
4. No secrets appear in logs or frontend storage; any touched security boundary has negative-path tests.
5. A reviewer can verify the task independently with documented commands and artifacts.

## Required test cases

- Positive: main user/service flow works and matches schema.
- Negative/edge: All security negatives and database races reproducible.
- Regression: no previously accepted lifecycle transitions, role permissions or IDs are silently changed.

## Suggested implementation steps

1. Read the corresponding baseline section and dependency output contracts.
2. Add/update interfaces, schema or UI components for this task only.
3. Write positive and negative tests; run them locally.
4. Validate typed errors, persistence/audit effects and no extra external calls.
5. Record evidence and ask for review rather than self-approving.

## Task-specific verification contract (mandatory)

- Run `WO-07` through `WO-10` against real SQLite transaction/owner authorization boundaries; verify status and approval_status remain separate.

1. Execute AUTH-02, SVC-01–SVC-06, WO-02/03 and reviewer crash-recovery tests in actual SQLite + compose configuration.


## Handoff template (agent must fill)

```yaml
task_id: QA-01A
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
