# Security Policy

Orbit Agents is pre-alpha and must not be used with production credentials or sensitive repositories.

## Reporting a vulnerability

Do not open a public issue containing exploit details, credentials or private data. Contact the repository owner privately through GitHub until a dedicated security contact is published.

## Mandatory controls

- Credentials stay outside Git and browser storage.
- Logs redact secrets and sensitive prompt content.
- Imported code, model output and patches are untrusted.
- Worker sandboxes cannot access host files, credential APIs or session APIs.
- Local services bind to `127.0.0.1`; internal container ports are not exposed by default.
- State-changing browser requests require authenticated sessions, CSRF defenses and strict Origin/Host validation.
- Provider retries distinguish safe failures from uncertain outcomes that could duplicate cost.
- Completion requires trusted evidence tied to the exact candidate hash.

Security-sensitive changes require review from the other maintainer.
