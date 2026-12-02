# First M1 provider selection — OpenAI API

- **decision:** OpenAI API is the first M1 provider adapter.
- **approver:** Minas Eleftheriou (@aisolutionscy-tech)
- **date:** 2026-12-02
- **decision_timestamp:** 2026-12-02T09:47:28Z
- **source_sha256:** `2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08` (upstream source of the decision pack)
- **budget:** USD $5 prepaid only; auto-reload OFF; $5 project hard limit; no automatic paid overage accepted.
- **deployment:** Local browser application and same-origin API on IPv4 loopback; Windows 11 and Ubuntu 24.04 LTS are the M1 development/test targets; macOS packaging is deferred.
- **decision_time_evidence:** [Owner decision](https://github.com/aisolutionscy-tech/orbit-agents/issues/6#issuecomment-7341492078); [ARCH-01B recommendations](ARCH-01B_RECOMMENDATIONS.md); [decision pack](ARCH-01_DECISION_PACK.md).
- **implementation_verification_status:** `not_started`

## Decision boundary

The provider choice and budget are human-approved. No credential was supplied or tested by this decision, no provider call was made, and no model is assumed to be available. The owner supplies the API key only through the future authenticated credential flow; it must never be committed, logged, embedded in frontend storage or exposed to workers.

The $5 approval authorizes one initial prepaid balance only. Automatic reload is forbidden. The application must enforce its own fail-closed project budget before dispatch in addition to the provider-side project hard limit. Provider enforcement can be delayed, so neither the prepaid balance nor the provider hard limit is treated as an instantaneous application budget guarantee.

## Adapter capability assumptions

The OpenAI adapter must keep provider-specific SDK types and errors behind the common `ProviderAdapter` contract and implement:

- credential validation through a minimal owner-initiated backend check;
- model discovery plus a server-managed allowlist of supported model identifiers;
- structured output validation against application-owned schemas;
- streaming with authenticated cancellation and partial-output quarantine;
- normalized per-request usage and cost accounting;
- persisted requested model plus provider-returned model snapshot/version when available;
- typed error normalization without leaking provider response bodies or credentials.

Official API documentation supports the decision-time feasibility assessment for model listing, Responses/streaming, structured outputs and typed API errors. Exact behavior, model access and account limits must be verified during implementation against an owner-supplied credential.

## Failure and retry policy

| Normalized type | Example | Required handling |
|---|---|---|
| `invalid_credential` | Rejected or revoked key | No retry; disable dependent workers; require owner re-entry |
| `permission_denied` | Model access denied or provider quota/billing block | No retry; block runs; surface an actionable owner-controlled remediation; never enable overage automatically |
| `rate_limited` | HTTP 429 with retry guidance | Bounded backoff within attempt and budget limits; then block visibly |
| `transient_failure` | Connection failure known to have occurred before dispatch | Bounded retry under `PROV-01` only when `was_dispatched=false` or the provider confirms non-acceptance |
| `outcome_unknown` | Timeout or connection loss after possible dispatch | No automatic resend; reconcile by provider request ID or require manual handling under `PROV-02` |

Credit, project and organization limits normalize to `permission_denied` with a redacted quota/billing reason. Application schema validation is a pre-dispatch validation error outside the provider failure taxonomy; a provider-side unsupported-model rejection normalizes to `permission_denied`. Every adapter error includes the baseline dispatch metadata: `provider_request_id` when available, `retry_after`, `was_dispatched` and `outcome_known`.

## Verification plan

- Automated tests use a deterministic fake adapter and make no real provider calls.
- `BE-02A` owns the OpenAI adapter contract, error normalization and fake-backed tests after credential encryption is available.
- `PROV-01` verifies bounded pre-dispatch retry.
- `PROV-02` verifies that an outcome-unknown timeout is never resent automatically.
- A live capability check is a separate owner-controlled manual test with the owner-supplied key, $5 prepaid balance, auto-reload disabled and project hard limit configured.
- Any capability mismatch blocks dependent runs and reopens the provider decision; it does not silently weaken the common contract.

## Decision effect

This selection completes the ARCH-01 decision gate once independently reviewed and merged. It authorizes BE-01 to begin; it does not authorize a real provider call, credential creation, credit purchase, public deployment or release.
