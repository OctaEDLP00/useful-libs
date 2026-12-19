# Documentation

Use this reference when creating or updating package or repository documentation.

## 1. Package README

Include relevant sections such as:
- Purpose and features.
- Requirements and compatibility.
- Installation.
- Quick start and usage.
- Public API and supported subpath imports.
- Configuration.
- Error behavior.
- Examples.
- Contributing and development.
- License.

Do not add empty sections. Document only behavior that exists.

## 2. Examples

Keep examples:
- Consistent with actual exports and types.
- Minimal but useful.
- Valid for the stated runtime and module system.
- Copyable where practical.

Verify examples against the implementation when feasible.

## 3. Monorepo documentation

Use repository-level documentation for workspace setup, common commands, contribution workflow, architecture conventions, and release process.

Keep package-level README files focused on that package's users and API. Avoid copying the same long instructions into every package; link to canonical repository guidance where appropriate.

## 4. API changes

Update documentation when public behavior, types, entry points, compatibility, or installation requirements change. Keep changelog updates aligned with the repository's release conventions.
