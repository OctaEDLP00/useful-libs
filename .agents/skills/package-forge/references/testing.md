# Testing and validation

Use this reference when adding tests, coverage, or validation workflows.

## 1. Test the contract

Prioritize tests for:
- Public API behavior.
- Normal and boundary inputs.
- Invalid inputs and error behavior.
- Runtime-specific behavior.
- Supported import paths.
- Type inference and declaration usability, where relevant.
- Integrations and adapters, when present.

Avoid tests that merely duplicate implementation details unless they protect a meaningful invariant.

## 2. Reuse existing tooling

Inspect the repository's test framework and scripts first. Keep configuration shared only where the packages genuinely share requirements. Do not add a second test framework without a clear reason.

## 3. Monorepo testing

Support both focused package tests and repository-level orchestration when useful. Ensure commands target the intended workspaces. If tests require built dependencies, run the appropriate dependency-aware build first.

Do not assume all packages have identical test scripts or environments.

## 4. Useful checks

Run applicable checks from the repository's actual scripts, such as:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm --filter @scope/package-name test
```

Adapt commands to the package manager and scripts in use.

## 5. Honest reporting

Never claim a check passed unless it was executed and passed. Report skipped checks, environmental blockers, flaky tests, and known limitations. After fixing a failure, rerun the affected check.
