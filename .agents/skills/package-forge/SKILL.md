---
name: package-forge
description: Create, configure, develop, test, document, and prepare production-ready npm packages. Use when building a new npm package, scaffolding a library, configuring package exports, setting up TypeScript builds, or improving an existing package for publication. Supports standalone packages and multi-package monorepos.
---

# Package Forge

Design, implement, validate, document, and prepare npm packages for distribution. Support both standalone packages and multi-package repositories without imposing unnecessary tooling or structure.

## Operating procedure

1. Inspect the repository before changing it. Read its instructions, manifests, lockfile, scripts, and existing conventions.
2. Determine whether the task concerns a standalone package, a multi-package monorepo, or an application monorepo.
3. Clarify only decisions that materially affect architecture, compatibility, or publication. Do not block on details that can safely follow existing conventions.
4. Plan the package boundary, public API, module format, dependencies, build, tests, and release model.
5. Read only the relevant files in `references/` using the routing guide below.
6. Implement the smallest coherent change that meets the requirements.
7. Run the applicable checks and report exactly what passed, failed, or was not run.

## Reference routing

Read `references/architecture.md` for every new package or significant restructuring task.

Then load references as needed:

| Task                                                            | Reference                     |
| --------------------------------------------------------------- | ----------------------------- |
| Creating or modifying a monorepo, workspace, or root manifest   | `references/monorepo.md`      |
| Creating or changing package metadata, dependencies, or exports | `references/package-json.md`  |
| TypeScript configuration, public types, or declarations         | `references/typescript.md`    |
| Build tooling, output formats, or distribution layout           | `references/build.md`         |
| Tests, coverage, or validation strategy                         | `references/testing.md`       |
| README, API documentation, or repository documentation          | `references/documentation.md` |
| Versioning, changelogs, or publishing                           | `references/release.md`       |
| Evaluating architectural patterns from React, Zod, or Zustand   | `references/examples.md`      |

For a straightforward task, do not load every reference. For a full package creation, load the references that correspond to the selected architecture and requested deliverables.

## Core requirements

- Prefer simple, maintainable designs over unnecessary abstractions.
- Use strict TypeScript when applicable and avoid `any`.
- Keep public APIs intentional, documented, and compatible with their declared runtime behavior.
- Minimize runtime dependencies and side effects.
- Respect the repository's package manager, tooling, and conventions.
- Do not create empty, redundant, or unused files.
- Do not claim tests, builds, or publication checks passed unless they were actually executed.
- Do not publish or perform an irreversible release action without explicit authorization.

## Completion criteria

A task is complete when its requested implementation and documentation are in place, relevant validation has been run, and remaining limitations are reported. Publication readiness additionally requires checking the packed distribution and confirming that package metadata and generated artifacts agree.
