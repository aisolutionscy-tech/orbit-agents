# Governance

Orbit Agents currently has two intended maintainers: the repository owner and one work colleague whose GitHub username is still to be recorded.

## Decision rules

- Product and architecture decisions are recorded in versioned documents.
- ADR acceptance requires an explicit human name, GitHub identity, date and source revision/hash.
- Security, authentication, credentials, orchestration, migrations and releases require review from the other maintainer.
- Agents may propose but cannot approve decisions or merges.

## Owner pre-authorization

An owner may decide in advance by posting a comment on the task issue. An agent may then record that decision in the repository as paperwork, without making it.

- The comment must be authored by the owner's own GitHub account, and the agent must link it as evidence.
- It must name each decision explicitly (for example `ADR-005: Accepted`). Anything not named stays Pending.
- The agent records the owner's wording verbatim and may not infer, extend or fill gaps. Ambiguous or conflicting text stays Pending and is raised with the owner.
- A chat message, a PR description or any text written by an agent is not pre-authorization.
- Pre-authorization never covers merging, QA success, releases, secrets or paid provider use unless the owner names that item and its limit.

## Working modes

- **Supervised (default):** the agent asks when scope or a decision is unclear.
- **Autonomous draft:** the owner states this mode on the task issue. The agent works without per-step questions: it implements, runs checks and opens a draft PR.

In every mode, agents cannot accept or sign an ADR, approve a work order, approve or merge a pull request, claim QA success without runner evidence, or weaken a security or completion gate. Changing these rules requires a pull request approved by a human maintainer.

## Merge rules

`main` should require a pull request, one human approval, successful required checks and resolved conversations. Force pushes and deletion should be disabled.

## Releases

Use Semantic Versioning. Release notes must describe verified behavior rather than intended behavior. Both maintainers review the first release candidate.

## Pending owner action

Add the second maintainer's GitHub username, invite them as a collaborator and create `CODEOWNERS` once the identity is verified.
