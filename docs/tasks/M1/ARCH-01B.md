# ARCH-01B — ADR decisions 005–008 + provider choice

**Milestone:** M1  
**Parent work package:** `ARCH-01`  
**Estimated active implementation block:** **5–6 hours** (planning estimate, not a guaranteed elapsed-time promise).  
**Dependencies:** `ARCH-01A`  
**Approval state:** No implementation before ADR sign-off  
**Spec authority:** `../../reference/APPROVED_BASELINE.md` (Part A) and technical Part B; the signed ADR pack takes effect after acceptance.  
**UX authority:** `../../design/DESIGN_SPEC.md` for relevant screens, after UX approval.  

## Objective

Record decisions on artifact store, orchestration, blank ProjectSource and QA adequacy; select the first supported provider.

## Exact deliverable

Eight decision records accepted or explicitly rejected with resolution, chosen provider and supported OS/deployment.

## In scope

- Implement only the named objective and the smallest required tests.
- Follow established contracts rather than improvising authorization, credential handling, scheduling, artifact provenance or terminal gates.
- Keep unrelated files and behaviors unchanged; do not expand into successor tasks.

## Out of scope

- Unapproved provider choice or formal ADR acceptance performed by an AI agent.
- Later-milestone functionality unless explicitly named in this task.
- Hidden background changes to unrelated work packages.

## Acceptance criteria

1. Eight decision records accepted or explicitly rejected with resolution, chosen provider and supported OS/deployment.
2. All relevant state and API responses align with the approved spec and prevent unauthorized transition.
3. The task includes executable automated tests, or, for architecture sign-off, signed/evidenced decision records.
4. No secrets appear in logs or frontend storage; any touched security boundary has negative-path tests.
5. A reviewer can verify the task independently with documented commands and artifacts.

## Required test cases

- Positive: main user/service flow works and matches schema.
- Negative/edge: Contract: all fields populated; no backend work is authorized until sign-off.
- Regression: no previously accepted lifecycle transitions, role permissions or IDs are silently changed.

## Suggested implementation steps

1. Read the corresponding baseline section and dependency output contracts.
2. Add/update interfaces, schema or UI components for this task only.
3. Write positive and negative tests; run them locally.
4. Validate typed errors, persistence/audit effects and no extra external calls.
5. Record evidence and ask for review rather than self-approving.

## Task-specific verification contract (mandatory)

1. For ADR-005–008, record sign-off evidence as design-time artifacts and list future implementation validation IDs separately.
2. Record selected first provider, capability assumptions, and intended failure/retry handling; record disposition of any rejected ADR before BE-01 begins.


## Handoff template (agent must fill)

```yaml
task_id: ARCH-01B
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
