# Multi-package monorepos

Use this reference when creating or modifying a repository with multiple workspace packages.

## 1. Responsibilities

Keep responsibilities separate:

- **Root manifest:** repository identity, workspace-wide development dependencies, and orchestration scripts.
- **Workspace configuration:** which directories belong to the workspace.
- **Package manifest:** package identity, dependencies, exports, files, and package-specific scripts.
- **Release configuration:** versioning and publication policy for the packages that are actually released.

Do not copy a publishable package manifest to the root.

## 2. Root package.json

For pnpm, a minimal starting point may look like:

```json
{
  "name": "my-monorepo",
  "private": true,
  "packageManager": "pnpm@<supported-version>",
  "scripts": {
    "build": "pnpm -r --if-present run build",
    "test": "pnpm -r --if-present run test",
    "lint": "pnpm -r --if-present run lint",
    "typecheck": "pnpm -r --if-present run typecheck"
  },
  "devDependencies": {}
}
```

Adapt the example to the repository. Do not add scripts for commands that do not exist or are not desired.

Rules:
- Set `private: true` to prevent accidental publication of the workspace root.
- Pin or otherwise declare the package-manager version when the project relies on it.
- Put shared tooling in root `devDependencies` only when it is genuinely shared.
- Keep runtime dependencies in the packages that use them.
- Use root scripts for orchestration, not as a substitute for package scripts.
- Do not add `main`, `module`, `types`, or public `exports` to a private root unless the root is intentionally a consumable package.
- Add release tooling only after choosing a release model.
- Keep root metadata useful and accurate; avoid placeholder publication fields.

## 3. pnpm workspace

A typical `pnpm-workspace.yaml`:

```yaml
packages:
  - 'packages/*'
  - 'apps/*'
```

Include only the patterns that exist in the repository. If the repository uses npm or Yarn, use that package manager's workspace mechanism instead. Do not maintain competing workspace definitions.

## 4. Package manifests

Every package should own a `package.json`. For a publishable package, see `package-json.md`. For private apps, mark them private and include only the fields and scripts they need.

Declare an internal dependency in the consuming package, using the actual workspace package name and a workspace protocol supported by the package manager and release process. Do not rely on hoisting or undeclared root dependencies.

Example:

```json
{
  "name": "@scope/consumer",
  "dependencies": {
    "@scope/core": "workspace:*"
  }
}
```

The example is pnpm-oriented. Verify how the chosen publishing workflow rewrites or resolves workspace ranges before release.

## 5. Build ordering and scripts

If a package imports generated output from another workspace package, ensure the dependency is built first. Use dependency-aware workspace commands where available. Do not assume a generic recursive command always guarantees the required order.

Use package-level scripts for package-specific work and root-level scripts to coordinate them. Allow missing scripts only when that is an intentional repository convention.

## 6. Shared configuration

Usually root-level:
- Workspace configuration and lockfile.
- Shared lint and formatting configuration.
- Shared TypeScript base configuration.
- Shared test defaults, if genuinely common.
- CI and release orchestration.
- Repository contribution documentation.

Usually package-level:
- `package.json`.
- Public API and package README.
- Package-specific build configuration.
- Tests and fixtures.
- TypeScript overrides.
- Package-specific distribution metadata.

Prefer extending shared configuration over copying it into every package. Keep exceptions explicit.

## 7. Validation

Validate:
- Workspace membership and package names.
- Internal dependency declarations.
- No accidental package-name collisions.
- No circular dependencies.
- Root scripts and package scripts.
- Dependency-aware build order.
- Package-specific tests and types.
- Packed contents for every package intended for publication.

Do not assume that a successful root command means every package was checked; inspect the command's actual behavior and exit status.
