# Architecture and repository selection

Use this reference before creating a package or changing package boundaries.

## 1. Identify the repository model

Choose the model that matches the actual requirement:

- **Standalone package:** one npm package, typically with its own repository and release lifecycle.
- **Multi-package monorepo:** several packages share a repository and workspace tooling.
- **Application monorepo:** applications and packages coexist; some or all workspaces may be private.
- **Existing repository:** an established structure and toolchain already exist and should normally be preserved.

Do not introduce a monorepo merely because more than one directory exists. A monorepo is justified when shared development, coordinated changes, or cross-package dependencies provide concrete value.

## 2. Decide package boundaries

Create a separate package when it has a meaningful independent responsibility, public API, dependency boundary, or release need.

Avoid:
- Splitting every module into a package.
- Circular package dependencies.
- Importing another package's private source files.
- Duplicating shared behavior without evaluating whether it belongs in a dependency.
- Creating abstraction packages used by only one consumer without a clear benefit.

Represent dependencies explicitly and keep the dependency graph acyclic whenever possible.

## 3. Decide the release model

Before configuring versions or automation, establish whether packages are:
- Independently versioned and released.
- Versioned together.
- Private and never published.
- A mixture of publishable and private packages.

Do not assume that a monorepo necessarily uses a single version or a single release.

## 4. Design the public API

For each package, identify:
- Its primary import path.
- Any supported subpath imports.
- Runtime and type-level public exports.
- Supported environments and module formats.
- Compatibility expectations.
- APIs that are internal and must remain unexported.

Treat package consumers as external users. Validate the API through the built package rather than relying exclusively on source-level tests.

## 5. Architecture references

Use `examples.md` as a source of patterns when helpful. Extract the smallest applicable lesson; do not copy another project's structure or API wholesale.

## 6. Existing repositories

Inspect instructions and current configuration first. Preserve established choices unless there is a concrete requirement to change them. Explain material trade-offs before performing broad migrations.
