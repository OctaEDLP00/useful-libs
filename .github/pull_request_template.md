<!--
Pull Request Template for useful-libs

Please fill out the sections below. Provide the package name(s) affected and link to related issues.
This helps reviewers quickly understand scope, tests required, and release notes.
-->

# Pull Request

## Packages Affected
(Which package(s) does this change affect? e.g. `@useful-libs/neocolors`, `@useful-libs/csvx`)
```
Package: @useful-libs/
```

## Type of change
Choose one or more:
- [ ] feat: a new feature
- [ ] fix: a bug fix
- [ ] docs: documentation only changes
- [ ] refactor: non-functional code change
- [ ] perf: performance improvement
- [ ] test: adding or updating tests
- [ ] chore: build or tooling changes
- [ ] ci: CI configuration or scripts

## Related issue
If this PR fixes or addresses an issue, reference it here. Use closing keywords if appropriate:
```
Closes #<issue-number>
Related: #<issue-number>
```

## Summary
A concise description of the change and why it is needed. Explain the user-visible behavior and the internal change at a high level.

## Motivation & Context
Why is this change necessary? What problem does it solve? Include links to design discussions, RFCs, or other PRs if relevant.

---

## Implementation notes
Give implementation details that reviewers should be aware of (algorithms, new modules, design decisions, trade-offs).

---

## How to test
Step-by-step instructions to verify the change locally. Include commands to run tests and expected results, example:

```bash
# Install dependencies
pnpm install

# Run package tests
cd packages/<package>
pnpm test

# Build the package
pnpm run build
```

If manual testing is needed (web component, browser example), include exact steps and sample inputs.

---

## Checklist
Make sure the PR satisfies the repository requirements:

- [ ] The code follows repository style and lint rules (`pnpm -r run lint`)
- [ ] Tests added/updated for new behavior
- [ ] All tests pass locally (`pnpm -r test`)
- [ ] Documentation / README updated if public API changed
- [ ] TypeScript definitions updated if API changed (`.d.ts`)
- [ ] Build passes (`pnpm -r run build`)
- [ ] CHANGELOG updated or a changelog entry included (see `CHANGELOG.md`)

---

## Release notes / Changelog entry (short)
One-line summary suitable for changelog or release notes. Use Conventional Commit style if possible:

Example:
- `feat(neocolors): add hex truecolor support`

---

## Breaking changes
Does this PR introduce breaking changes? If yes, explain how to migrate:

- [ ] Yes — describe migration steps:
  - ...
- [ ] No

---

## Security considerations
Are there any security implications? (e.g. user input handling, new network calls, dependencies)
If yes, describe mitigations and testing done.

---

## Additional information
Any additional context (screenshots, benchmarks, log excerpts, related PRs).

---

## Reviewers / Maintainers
(Optionally suggest reviewers or areas of the codebase for review.)

---

Thank you for contributing to useful-libs! Please ensure CI passes and add maintainers as reviewers where appropriate.
