# Architecture Decision Records

The decision package in `docs/reference/ARCH-01_DECISION_PACK.md` contains eight decisions:

1. [Application stack](ADR-001.md) — accepted; the Python proposal is superseded
2. [Local persistence](ADR-002.md) — accepted
3. [Local authentication](ADR-003.md) — accepted
4. [Credential encryption lifecycle](ADR-004.md) — accepted
5. [Artifact storage](ADR-005.md) — accepted
6. [Orchestration protocol](ADR-006.md) — accepted
7. [Project source imports](ADR-007.md) — accepted
8. [Acceptance-test adequacy](ADR-008.md) — accepted

ADR-001–008 and deployment were accepted by the owner; these records take effect when merged. The first provider remains unresolved: the owner's issue #6 comment left it as an unfilled placeholder. Architecture-review approval is not human sign-off. BE-01 remains blocked until the complete ARCH-01 sign-off and provider selection.

Each accepted/rejected ADR must record the decision, alternatives, reasoning, approver, GitHub identity, date and referenced source revision/hash. Implementation-time evidence remains separate from decision-time reasoning.

Some successor task text still names the superseded Python/Alembic proposal. Reconcile those tasks with the signed decisions before implementation; they do not override the accepted stack. Assign the planned `ARCH-KEY-01-DEK-ROTATION` verification to a downstream task.
