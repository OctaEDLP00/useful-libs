# package.json and package distribution metadata

Use this reference when creating or changing root or package manifests, dependencies, or public exports.

## 1. Select the correct manifest

- For a monorepo root, follow `monorepo.md`.
- For a standalone or publishable package, define the package's own metadata and distribution contract.
- For private applications and tooling, avoid unnecessary publication fields.

## 2. Package metadata

Consider these fields when applicable:

- `name`, `version`, `description`
- `license`
- `repository`, `homepage`, `bugs`
- `keywords`
- `engines`
- `files`
- `type`
- `main`, `module`, `types`
- `exports`
- `sideEffects`
- `scripts`
- `dependencies`, `peerDependencies`, `devDependencies`, `optionalDependencies`

Only include fields that are accurate and serve a purpose.

## 3. Example ESM TypeScript package

```json
{
  "name": "@scope/package-name",
  "version": "0.0.1",
  "description": "A concise package description",
  "type": "module",
  "license": "MIT",
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ],
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    },
    "./package.json": "./package.json"
  },
  "scripts": {
    "build": "tsdown",
    "test": "vitest run"
  }
}
```

This is illustrative. Paths must match the actual build output. Add CommonJS conditions only when CommonJS is built and tested.

## 4. Dependencies

- `dependencies`: packages required at runtime and expected to be installed with this package.
- `peerDependencies`: host or shared dependencies that the consumer is expected to provide, when that model is appropriate.
- `devDependencies`: build, test, lint, and development-only tools.
- `optionalDependencies`: dependencies whose absence is explicitly supported.

For libraries integrating with frameworks, evaluate peer dependencies and supported version ranges. Avoid bundling a host framework into a library when consumers are expected to provide it.

In a monorepo, declare a dependency in the package that imports it. Root installation or hoisting does not replace a correct package manifest.

## 5. Exports

Treat `exports` as the public API boundary.

- Expose only supported entry points.
- Provide type declarations for every public entry point.
- Keep condition order and targets compatible with the supported Node.js and bundler ecosystem.
- Ensure every target exists in the packed artifact.
- Avoid exposing internal files by broad wildcard exports unless intentional.
- Test each documented import path.

For dual-module packages, provide and test the appropriate `import` and `require` targets and matching declarations. Do not advertise dual support based only on a `type` field.

## 6. Distribution contents

Use `files` to constrain package contents where practical. Include runtime files, declarations, license, and documentation needed by consumers. Exclude tests, source maps, fixtures, local configuration, secrets, and development files unless they are intentionally part of the distribution.

Inspect `npm pack --dry-run`; do not assume `.npmignore` or `files` behaves as intended without checking the result.

## 7. Compatibility and metadata consistency

- Set `engines` only to a deliberate, supportable range.
- Use `sideEffects` only when accurate; an incorrect `false` can break consumers' applications.
- Keep `main`, `module`, `types`, and `exports` aligned with generated output.
- Do not bump versions arbitrarily.
- Verify repository URLs, license, package scope, and description before release.
