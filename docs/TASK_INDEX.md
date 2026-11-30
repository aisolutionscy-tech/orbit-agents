# Multi-Agent Workspace — Implementation Task Index

**Task source:** Approved product and architecture-review baseline (formal ADR approval still pending).  
**Task sizing:** Each file is designed as a *target* 5–6 hour implementation block, not a delivery guarantee. The first two tasks are human decision/sign-off work and may require review rather than coding.  
**Priority:** M1 first. M2 is the complete externally usable sequential MVP release; V1 is deferred parallelism/multi-provider. M2 tasks remain future work until M1 release acceptance.  

## Agent working protocol

1. Read `reference/APPROVED_BASELINE.md` (relevant sections only), then the target task file and named dependencies.
2. Check `reference/ARCH-01_DECISION_PACK.md` for accepted ADRs. **The included pack is pending; do not mark ADRs accepted automatically.**
3. Do not begin `BE-01A` until `ARCH-01A` and `ARCH-01B` are formally signed by the owner(s).
4. Do not launch unapproved external provider calls or use provider credentials in fixtures.
5. Work in a short-lived branch/task workspace; include tests, changelog, and evidence in the handoff.
6. Do not merge or mark task complete without review; stop at the task boundary.
7. Respect dependency edges. The list below is topologically ordered for handoff, but some packages can work in parallel after shared contracts stabilize.

## Task inventory

| Order | Task | Release | Parent | Depends on | Objective |
|---|---|---|---|---|---|
| 1 | [ARCH-01A](tasks/M1/ARCH-01A.md) | M1 | ARCH-01 | — | ADR decisions 001–004 |
| 2 | [ARCH-01B](tasks/M1/ARCH-01B.md) | M1 | ARCH-01 | ARCH-01A | ADR decisions 005–008 + provider choice |
| 3 | [BE-01A](tasks/M1/BE-01A.md) | M1 | BE-01 | ARCH-01B | Backend project scaffold & typed configuration |
| 4 | [BE-01B](tasks/M1/BE-01B.md) | M1 | BE-01 | BE-01A | SQLite schema + initial Alembic migration |
| 5 | [BE-01C](tasks/M1/BE-01C.md) | M1 | BE-01 | BE-01B | Repositories and transactional schema tests |
| 6 | [SEC-01A](tasks/M1/SEC-01A.md) | M1 | SEC-01 | BE-01C | Owner bootstrap and unlock |
| 7 | [SEC-01B](tasks/M1/SEC-01B.md) | M1 | SEC-01 | SEC-01A | Opaque sessions and CSRF |
| 8 | [SEC-01C](tasks/M1/SEC-01C.md) | M1 | SEC-01 | SEC-01B | Origin, Host, SSE & local transport security |
| 9 | [SEC-01D](tasks/M1/SEC-01D.md) | M1 | SEC-01 | SEC-01C | Scoped container service identity, rotation and real-compose tests |
| 10 | [SEC-02A](tasks/M1/SEC-02A.md) | M1 | SEC-02 | SEC-01D | DEK/KEK encrypted credential store |
| 11 | [SEC-02B](tasks/M1/SEC-02B.md) | M1 | SEC-02 | SEC-02A | Rotation and recovery UX contract |
| 12 | [BE-02A](tasks/M1/BE-02A.md) | M1 | BE-02 | SEC-02B | Provider abstraction and fake-adapter test suite |
| 13 | [BE-02B](tasks/M1/BE-02B.md) | M1 | BE-02 | BE-02A | First real provider adapter + model validation |
| 14 | [BE-03A](tasks/M1/BE-03A.md) | M1 | BE-03 | BE-02B | Worker registry and role policies |
| 15 | [BE-03B](tasks/M1/BE-03B.md) | M1 | BE-03 | BE-03A | Output schemas & tool authorization |
| 16 | [BE-04A](tasks/M1/BE-04A.md) | M1 | BE-04 | BE-03B | Coordinator proposal revisions and approval API |
| 17 | [BE-04B](tasks/M1/BE-04B.md) | M1 | BE-04 | BE-04A | Idempotent run start & task DAG creation |
| 18 | [BE-04C](tasks/M1/BE-04C.md) | M1 | BE-04 | BE-04B | Scheduler leases and typed retry handling |
| 19 | [BE-05A](tasks/M1/BE-05A.md) | M1 | BE-05 | BE-01C | Immutable artifact registry and blob commit |
| 20 | [BE-05B](tasks/M1/BE-05B.md) | M1 | BE-05 | BE-05A | Event stream, provenance and artifact comparison |
| 21 | [BE-06A](tasks/M1/BE-06A.md) | M1 | BE-06 | BE-04C,BE-05B | PO and Reviewer execution + revision loop |
| 22 | [BE-06B](tasks/M1/BE-06B.md) | M1 | BE-06 | BE-06A | Deterministic spec_review completion gate |
| 23 | [FE-01A](tasks/M1/FE-01A.md) | M1 | FE-01 | BE-01A | Design tokens, shell and route/navigation |
| 24 | [FE-01B](tasks/M1/FE-01B.md) | M1 | FE-01 | FE-01A,SEC-01C,BE-02B | First-run unlock & provider connection forms |
| 25 | [FE-02A](tasks/M1/FE-02A.md) | M1 | FE-02 | FE-01B,BE-03B | Team & agent creation screens |
| 26 | [FE-03A](tasks/M1/FE-03A.md) | M1 | FE-03 | FE-02A,BE-04A | Projects & Coordinator proposal UI |
| 27 | [FE-03B](tasks/M1/FE-03B.md) | M1 | FE-03 | FE-03A,BE-06B | Owner approval, run start and timeline UI |
| 28 | [FE-03C](tasks/M1/FE-03C.md) | M1 | FE-03 | FE-03B,BE-05B | Artifact viewer and error/empty states |
| 29 | [QA-01A](tasks/M1/QA-01A.md) | M1 | QA-01 | BE-06B,FE-03C | Security and API integration regression suite |
| 30 | [QA-01B](tasks/M1/QA-01B.md) | M1 | QA-01 | QA-01A | M1 full E2E walkthrough and accessibility |
| 31 | [REL-01A](tasks/M1/REL-01A.md) | M1 | REL-01 | QA-01B | Coordinated backup, restore and corruption tests |
| 32 | [REL-01B](tasks/M1/REL-01B.md) | M1 | REL-01 | REL-01A | Release checklist and clean installation |
| 1 | [M2-01](tasks/M2/M2-01.md) | M2 | M2 | REL-01B | Project source snapshot import contracts |
| 2 | [M2-02](tasks/M2/M2-02.md) | M2 | M2 | M2-01 | Isolated Developer task workspace |
| 3 | [M2-03](tasks/M2/M2-03.md) | M2 | M2 | M2-02 | Sequential integration candidate builder |
| 4 | [M2-04](tasks/M2/M2-04.md) | M2 | M2 | REL-01B | UI/UX worker artifacts & review |
| 5 | [M2-05](tasks/M2/M2-05.md) | M2 | M2 | M2-03 | Trusted test runner and QA evidence |
| 6 | [M2-06](tasks/M2/M2-06.md) | M2 | M2 | M2-05 | Persistent defect and fix/re-test loop |
| 7 | [M2-07](tasks/M2/M2-07.md) | M2 | M2 | M2-04,M2-06 | Workflow template, role routing and deterministic completion gates |
| 8 | [M2-08](tasks/M2/M2-08.md) | M2 | M2 | M2-07 | Complete MVP E2E, security regression and release acceptance |
| 1 | [V1-01](tasks/V1/V1-01.md) | V1 | V1 | M2-08 | Parallel DAG scheduler and workload allocation |
| 2 | [V1-02](tasks/V1/V1-02.md) | V1 | V1 | M2-08 | Multi-provider adapters and model matching |

## Milestone delivery gates

- **ARCH-01:** Eight ADRs explicitly accepted/rejected by human approver using *decision-time* evidence, first provider and deployment confirmed. Implementation-time tests remain not_started until their assigned tasks execute.
- **M1:** Authenticated localhost, provider access, PO/Reviewer role enforcement, explicit Work Order approval and idempotent run creation, versioned spec/review, backend completion gate, complete E2E and backup/restore.
- **M2:** Full externally usable sequential MVP: source import, isolated Developer, optional UX, integration, trusted QA, persistent defects, backend-enforced workflow-specific terminal gates, Coordinator final routing, M2 security/regression suite and human release acceptance (M2-07 + M2-08 are mandatory).
- **V1:** Parallel developer task assignment and a second provider, after preceding candidates are verified.

## Estimation and task splitting rule

The 5–6 hour estimates are intentionally coarse and include coding, targeted tests, and handoff. If a task proves larger, split it into additional numbered subtasks **without weakening the acceptance criteria**. Security/cryptographic work and cross-module recovery may take substantially longer than one block depending on integration issues.

## File layout

```text
multi_agent_delivery/
  README.md
  design/
    desktop_mockups.html
    DESIGN_SPEC.md
  tasks/
    M1/ (Milestone 1: executable spec_review slice, including SEC-01D)
    M2/ (complete sequential MVP, including M2-07 workflow integration + M2-08 release gate)
    V1/ (parallel agents and multi-provider)
  reference/
    APPROVED_BASELINE.md
    ARCH-01_DECISION_PACK.md
```

## Revision notes — backlog coverage closure

- **SEC-01D** owns Docker/container service-token issuance, scope validation, rotation/revocation, worker isolation, and the actual deployment integration suite; `SEC-01C` remains browser/local transport security. `SEC-02A` depends on `SEC-01D`, and `QA-01A`/`REL-01B` explicitly test service identity.
- **M2-07** owns full workflow-template/Coordinator routing and deterministic implementation/research/design gate integration. It depends on both UX and defect branches.
- **M2-08** owns externally usable MVP regression and human release acceptance; V1 starts only after it passes.
- **BE-04A** and ADR pack now contain explicit rejection endpoint, precise transaction/state semantics and `WO-07`–`WO-10` tests.
- ADR sign-off requires design/decision-time evidence; implementation-time tests belong to later tasks and cannot be claimed green before execution.
- Every task has a mandatory *Task-specific verification contract* in addition to common acceptance criteria. Treat specific criteria as release-blocking, not optional examples.
- Frontend implementation must support deep-link/back-forward navigation, focus transitions, dialog focus restoration and accessible asynchronous status announcements.

**Scope integrity:** `reference/APPROVED_BASELINE.md` and `design/desktop_mockups.html` remain unchanged. ADR decisions are pending until an authorized human accepts them.
