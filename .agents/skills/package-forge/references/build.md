# Build configuration and output

Use this reference when selecting or modifying the build system, module formats, or distribution layout.

## 1. Inspect before choosing

Prefer existing repository tooling. Consider the package's runtime targets, output formats, declaration needs, and compatibility requirements before selecting a bundler.

Do not migrate build tools merely for stylistic preference.

## 2. Define the output contract

Document and verify:
- Entry points.
- ESM, CommonJS, or dual output.
- Declaration output.
- Source maps, if required.
- Runtime target.
- External dependencies.
- Subpath entry points.
- Files included in the published package.

The generated files must match the manifest's `exports`, `main`, `module`, and `types` fields.

## 3. Bundling and dependencies

Decide deliberately which dependencies are bundled and which remain external. Frameworks and host-provided libraries commonly require special treatment. Avoid bundling dependencies in ways that create duplicate runtimes or violate peer dependency expectations.

Preserve package boundaries in monorepos. A package should consume another workspace package through its public API, not by reaching into private source files.

## 4. Environment compatibility

Do not assume Node.js and browser builds are interchangeable. Avoid importing Node-only modules into browser entry points unless guarded and supported. Use conditional exports or separate entry points only when the package genuinely supports distinct environments.

## 5. Build ordering

In a monorepo, identify whether a package needs another package's generated output. If so, use dependency-aware build ordering or an explicit orchestration strategy. Validate clean builds, not only incremental builds that may rely on stale artifacts.

## 6. Validation

- Remove generated output and perform a clean build.
- Verify every declared entry point exists.
- Test imports from the built package.
- Verify declaration output.
- Check that external dependencies are resolvable.
- Inspect the packed artifact when publishing is intended.

A successful bundler exit code alone does not establish that the package is consumable.
