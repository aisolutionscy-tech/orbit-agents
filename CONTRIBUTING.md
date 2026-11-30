# Contributing

## Workflow

1. Select one issue with satisfied dependencies.
2. Create a short-lived branch such as `feat/BE-01A-backend-scaffold`.
3. Keep the change within the issue boundary.
4. Add or update tests and documentation.
5. Open a pull request and request review from the other maintainer.
6. Merge only after required checks and human approval.

Direct pushes to `main`, force pushes, self-approval and unreviewed releases are not allowed.

## Pull-request evidence

Include:

- task/issue ID;
- scope and exclusions;
- changed files and contracts;
- commands run and their results;
- screenshots only when UI behavior materially changed;
- security and migration considerations;
- remaining risks and follow-ups.

## Commit style

Use concise Conventional Commit prefixes: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `security` and `release`.

## Architecture decisions

Architecture choices belong in `docs/adr/`. Agents may draft decisions, but only human maintainers may accept or reject them.
