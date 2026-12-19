# Versioning and publication

Use this reference when preparing versions, changelogs, release automation, or npm publication.

## 1. Establish the release model

Determine whether the project uses:
- Independent package versions.
- Fixed or synchronized versions.
- Private packages only.
- A mixture of public and private workspaces.

Do not assume a monorepo implies a particular release model.

## 2. Versioning

Apply semantic versioning according to the impact on the documented public API:
- Patch for compatible fixes.
- Minor for backward-compatible functionality.
- Major for incompatible changes.

Consider runtime behavior, types, exports, dependency requirements, and supported environments when assessing compatibility. Do not change versions arbitrarily.

## 3. Changelog and release tooling

Follow existing release tooling. If none exists, choose tooling only after understanding the project's versioning and publishing needs. For multi-package repositories, ensure the tool supports the selected release model and handles workspace dependencies correctly.

Update changelogs according to repository conventions.

## 4. Publication checks

Before publishing:
- Run relevant tests, type checks, lint, and clean builds.
- Verify package metadata and public exports.
- Inspect `npm pack --dry-run`.
- Confirm required files and declarations are included.
- Check that no secrets or development artifacts are included.
- Verify internal workspace dependency ranges will be valid after publication.
- Confirm registry, access, tag, and provenance settings where applicable.

When practical, test the packed artifact in a clean consumer environment.

## 5. Authorization

Preparing a release is not the same as publishing it. Never publish, create an irreversible release, or push release changes without explicit user authorization. Report the exact actions completed and those still pending.
