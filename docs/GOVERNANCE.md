# Governance

Orbit Agents currently has two intended maintainers: the repository owner and one work colleague whose GitHub username is still to be recorded.

## Decision rules

- Product and architecture decisions are recorded in versioned documents.
- ADR acceptance requires an explicit human name, GitHub identity, date and source revision/hash.
- Security, authentication, credentials, orchestration, migrations and releases require review from the other maintainer.
- Agents may propose but cannot approve decisions or merges.

## Merge rules

`main` should require a pull request, one human approval, successful required checks and resolved conversations. Force pushes and deletion should be disabled.

## Releases

Use Semantic Versioning. Release notes must describe verified behavior rather than intended behavior. Both maintainers review the first release candidate.

## Pending owner action

Add the second maintainer's GitHub username, invite them as a collaborator and create `CODEOWNERS` once the identity is verified.
