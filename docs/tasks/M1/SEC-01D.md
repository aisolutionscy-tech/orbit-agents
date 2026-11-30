# SEC-01D — Authenticated container service identity

**Milestone:** M1  
**Parent work package:** `SEC-01`  
**Estimated active implementation block:** **5–6 hours (target; split if larger)**  
**Dependencies:** `SEC-01C`  
**Approval state:** Proposed, implementation not started  
**Spec authority:** `../../reference/APPROVED_BASELINE.md` (approved Part A and architectural Part B)  
**UX authority:** `../../design/DESIGN_SPEC.md`, after UX approval

## Objective

Implement mutually authenticated, least-privilege service-to-control-plane access for the supported Docker deployment. Network isolation alone is never authentication.

## Exact deliverable

Service identity issuance and validation, scoped service credentials, rotation/revocation endpoints or administrative commands, and integration tests against actual container networking.

## Scope boundaries

Implement only the named responsibility. Preserve role/policy gate ownership and artifact provenance. Do not expand into future milestones, accept ADRs on the owner's behalf, or claim tests passed without execution evidence.

## Task-specific acceptance criteria

1. An owner-authorized bootstrap action issues a unique, cryptographically random service credential per allowed container identity; only a hash/irreversible verifier is stored by the control plane, and the plaintext is delivered once through a protected provisioning channel, never logs/images/source control.
2. Service credentials are bound to a stable service_id and explicit scopes (e.g. task.claim, artifact.upload, evidence.submit); middleware enforces scope and authenticated task/workspace association on every internal endpoint.
3. Service-to-control-plane requests use authenticated HTTPS or a documented equivalently protected local transport; Docker bridge/host exposure is not an authorization mechanism. Explicitly document the chosen approved transport and compose deployment.
4. Service-token verification is constant-time where applicable; expired, revoked, wrong-scope, wrong-service and forged credentials fail with 401 or 403 and produce a redacted audit event; no unauthorized state mutation occurs.
5. Rotation overlaps only a bounded configured grace period; revocation takes effect for the next request, and rotating one service does not authorize another.
6. Worker containers cannot read owner API credentials, session cookies, other worker tokens or unrestricted host workspaces. A malicious worker cannot call owner browser endpoints using service identity.
7. A deployment-level integration test starts the supported compose topology, proves one permitted internal operation succeeds, then verifies cross-container impersonation, host-to-private-service, stale token and scope escalation attempts are denied.

## Required tests and evidence

- SVC-01 valid credential + permitted scope succeeds in running compose stack
- SVC-02 no token / malformed token: 401, no persisted mutation
- SVC-03 valid wrong scope or wrong service_id: 403
- SVC-04 revoke/rotate then old token rejected; expected grace policy tested
- SVC-05 worker isolation: other container cannot read token/secret or claim unauthorized workspace
- SVC-06 publicly exposed/host access never bypasses service identity

## Agent handoff

```yaml
task_id: SEC-01D
status: ready_for_review
changed_files: []
contracts_changed: []
commands_run: []
tests_passed: []
tests_failed: []
evidence_artifacts: []
remaining_risks: []
reviewer_decision: pending
```

**Done condition:** Each numbered acceptance criterion has a concrete passing test or inspection artifact. Security-sensitive work includes negative tests. The reviewer records a separate decision. Split the task further if the 5–6-hour target cannot accommodate tests.
