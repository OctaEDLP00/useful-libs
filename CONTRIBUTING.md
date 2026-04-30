# Contributing to useful-libs

Thank you for your interest in contributing to useful-libs! 🎉  
This document explains the contribution workflow, repository conventions, and practical instructions to get your changes ready for review and merge.

Please read the following guidelines carefully—following them helps keep the project consistent, speeds up review, and reduces friction when merging PRs.

---

## Table of Contents

- [Get started](#get-started)
- [Reporting issues](#reporting-issues)
- [Branching & naming](#branching--naming)
- [Commit messages & changelog](#commit-messages--changelog)
- [Pull Request guide & template](#pull-request-guide--template)
- [Code style & linting](#code-style--linting)
- [Tests & running locally](#tests--running-locally)
- [Building & publishing](#building--publishing)
- [Continuous Integration (CI)](#continuous-integration-ci)
- [Types & documentation](#types--documentation)
- [Security & responsible disclosure](#security--responsible-disclosure)
- [Code of conduct](#code-of-conduct)
- [Thank you!](#thank-you)

---

## Get started

1. Fork the repository and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/useful-libs.git
   cd useful-libs
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Run a quick smoke test (example):
   ```bash
   pnpm -r test
   ```

> Recommended: use the Node version specified by `.node-version` or your environment manager.

---

## Reporting issues

If you find a bug or want to request a feature:

- Search existing issues first to avoid duplicates.
- Open a new issue with a clear summary and reproduction steps.
- Include:
  - What you did
  - What you expected
  - What happened
  - Node / OS / runtime and version
  - Minimal reproduction (code snippet or repo)

Good issue reports accelerate fixes.

---

## Branching & naming

Use feature branches for your changes.

Suggested branch name patterns:

- feature: `feat/<short-desc>` (ex: `feat/neocolors-hex-support`)
- fix: `fix/<short-desc>`
- docs: `docs/<short-desc>`
- chore: `chore/<short-desc>`
- test: `test/<short-desc>`

Keep branches small and focused—one logical change per PR.

---

## Commit messages & changelog

We follow Conventional Commits style. It helps generate changelogs and semantic releases.

Basic format:
```
<type>(<scope>): <short summary>

Optional longer description.

BREAKING CHANGE: description of the change
```

Common types:
- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation
- `refactor` — refactor code (no behavior change)
- `test` — tests
- `chore` — maintenance

Examples:
```
feat(neocolors): add hex truecolor support

fix(csvx): handle CR line endings correctly
```

Changelog policy:
- Keep CHANGELOG.md updated for releases (or use automated changelog tooling).
- For each release, document breaking changes, noteworthy features, and bug fixes.

---

## Pull Request guide & template

Create a PR from your branch against `main` (or the target release branch). Provide:

- Clear title (start with type/scope if possible): `feat(csvx): support reading BOM-prefixed CSV`
- Description including:
  - Summary of changes
  - Motivation / context
  - How to test manually
  - Any migration steps or breaking changes

Suggested PR body template:
```
## Summary
Short description of what this PR does and why.

## Changes
- Bullet points of key changes

## How to test
1. Step 1
2. Step 2

## Notes
- Any caveats, todos, or follow-up work
```

PR checklist (ensure these items are done before requesting review):
- [ ] Tests added or existing tests updated
- [ ] Linting passes (`pnpm -r run lint`)
- [ ] Formatting applied (`pnpm -r run format`)
- [ ] Code builds (`pnpm -r run build`)
- [ ] Documentation / README updated if public API changed
- [ ] Type declarations updated (if API changes affect types)

---

## Code style & linting

This repo uses standard tooling (Prettier, ESLint). Please format and lint before opening a PR.

Common commands:
```bash
# run linter across the workspace
pnpm -r run lint

# format codebase
pnpm -r run format
```

If you add ESLint or Prettier rules, include rationale in the PR and run the linter across all packages.

---

## Tests & running locally

Each package typically includes its own test scripts (Vitest).

Run all tests:
```bash
pnpm -r test
```

Run tests for a single package:
```bash
cd packages/neocolors
pnpm test
# or from root using filter:
pnpm -w -F ./packages/neocolors --filter ./packages/neocolors test
```

Tips:
- Tests should be hermetic and restore any mutated global state (for example `process.env.NO_COLOR`) so they don't affect other tests.
- Use `test.only` only when debugging locally; remove before submitting a PR.
- If a test is flaky, add details in the PR and optionally mark it as flaky with a comment.

---

## Building & publishing

Build all packages:
```bash
pnpm -r run build
```

Build a single package:
```bash
cd packages/neocolors
pnpm run build
```

Publishing guidelines:
- Ensure package `version` is updated according to semantic versioning.
- Confirm `package.json` `name`, `main`, `module`, and `types` fields are correct.
- Optionally use `pnpm pack` to inspect package contents before publishing:
  ```bash
  pnpm pack --filter ./packages/neocolors
  ```
- Prefer automation (CI) for publishing to ensure repeatability and correct tagging.

---

## Continuous Integration (CI)

CI runs for this repository should include:
- `pnpm install`
- `pnpm -r run lint`
- `pnpm -r test`
- `pnpm -r build`

CI tips:
- Cache `node_modules` and build caches to speed up runs.
- Use the Node version specified in `.node-version`.
- For release jobs: run per-package publish steps and update `CHANGELOG.md` / release notes.
- Avoid relying on environment state in tests. If a test needs to change env vars (e.g. `NO_COLOR`), restore them after the test.

---

## Types & documentation

- Keep `.d.ts` files in sync with implementation. If you change public exports, update types and declarations.
- Package READMEs should reflect public API, examples, and usage. Update `packages/<pkg>/README.md` when behaviors change.
- If you add new exports, ensure they're exported from `index.ts` (package entry) and included in `package.json` `files` if needed.

---

## Security & responsible disclosure

If you discover a security vulnerability:
- Do not open a public issue.
- Contact the repository owners privately with sufficient details (vulnerability, reproduction, potential impact).
- If the repo is on GitHub, use the private security advisory mechanism or the project's security contact in the repository settings.

---

## Code of conduct

By contributing, you agree to follow the Code of Conduct. Be respectful, constructive, and collaborative. If you encounter unacceptable behavior, report it to the maintainers.

---

## Misc / Troubleshooting

Common commands:
```bash
# clean build dir
rm -rf build/

# reinstall workspace deps
pnpm install --force
```

If you hit CI discrepancies:
- Ensure Node version matches `.node-version`
- Re-run failing tests locally in the exact command used by CI
- Check environment-specific assumptions (local intl data, ICU, etc.)

---

## Thank you!

Thanks for contributing your time and effort to useful-libs. We appreciate every improvement—no matter how small. If you have suggestions for improving this CONTRIBUTING guide, please open a PR with concrete changes.

If you'd like, I can also provide:
- a ready-to-use PR template file `.github/PULL_REQUEST_TEMPLATE.md`
- a sample GitHub Actions release workflow adapted to this monorepo
- or a checklist for maintainers to perform releases