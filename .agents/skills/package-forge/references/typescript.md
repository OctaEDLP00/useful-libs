# TypeScript and public types

Use this reference for TypeScript source, compiler configuration, type declarations, and type-level public APIs.

## 1. Compiler configuration

- Prefer strict type checking for libraries.
- Reuse a repository's shared base configuration when available.
- Keep build-specific options separate from editor or test options when their needs differ.
- Set module and resolution options to match the actual runtime and build tooling.
- Avoid options that silently weaken public API correctness.
- Do not copy a generic `tsconfig` without checking compatibility with the selected compiler and bundler.

A monorepo may use a root `tsconfig.base.json` and package-specific configurations extending it. Introduce this only when it reduces duplication and remains understandable.

## 2. Public API types

- Export only types intended for consumers.
- Keep runtime exports and type exports consistent.
- Prefer inference for local implementation details and explicit types at public boundaries.
- Avoid `any`, unnecessary assertions, and duplicated definitions.
- Ensure generic constraints express real guarantees.
- Consider whether declaration output remains usable without access to repository source files.

## 3. Declaration generation

Choose one declaration-generation strategy and verify its output. Ensure declarations:
- Are emitted to the paths declared in `package.json`.
- Resolve imports correctly for consumers.
- Do not reference private source paths that are absent from the package.
- Cover every supported subpath.
- Match the runtime API.

Test declarations from a consumer fixture when practical.

## 4. JavaScript and JSDoc

For JavaScript packages, document public APIs with JSDoc. Use `@typedef` for reusable shapes where appropriate and specify parameter and return types when inference is insufficient.

For TypeScript, use JSDoc to explain public behavior and non-obvious types, not to repeat obvious syntax.

Write developer-facing comments and documentation in English unless the project requests otherwise.

## 5. Type-level tests

When types are a meaningful part of the package contract, add tests for inference, accepted inputs, rejected inputs, and exported declarations. Use the repository's existing type-test tooling; do not introduce a new framework without need.

## 6. Validation

Run the configured typecheck and declaration build. Treat a successful JavaScript build as insufficient evidence that the published types work.
