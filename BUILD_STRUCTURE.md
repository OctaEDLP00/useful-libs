# Build Structure & Release Notes 🚧

<details>
<summary>Quick navigation 🧭</summary>

- [Overview](#overview)
- [Build workflow](#build-workflow)
- [Output layout (build/)](#output-layout-build)
- [Per-package artifacts](#per-package-artifacts)
- [Types & source maps](#types--source-maps)
- [Monorepo scripts & recommended commands](#monorepo-scripts--recommended-commands)
- [Publishing & release notes](#publishing--release-notes)
- [CI considerations](#ci-considerations)
- [Cleaning & troubleshooting](#cleaning--troubleshooting)
- [FAQ](#faq)

</details>

<a id="overview"></a>
## Overview

This document describes how the repository's build process organizes compiled artifacts, TypeScript declarations, and auxiliary files under the `build/` folder. The monorepo builds packages independently and then collects their outputs into a centralized `build/` directory for easier publishing, verification, and distribution.

> [!NOTE]
> The build system is intentionally simple and deterministic: each package compiles into a consistent layout that makes publishing to npm (or similar registries) straightforward.

<a id="build-workflow"></a>
## Build workflow ⚙️

High-level flow:
1. Build each package (transpile TypeScript → ESM, produce `.d.ts` files).
2. Collect outputs into `build/<package-name>/`.
3. Run organization or verification steps (optional linting of artifacts, size checks, etc.).

Typical commands (run from repository root):

```/dev/null/build.sh#L1-6
# Install workspace deps (if not already installed)
pnpm install

# Build all packages (recommended)
pnpm -r run build

# Optionally run a post-build organize/verify script
pnpm run build:organize
```

> [!TIP]
> Use `pnpm -r` (recursive) or your workspace manager equivalent to build packages in parallel where supported.

<a id="output-layout-build"></a>
## Output layout (build/) 📁

After a successful build, you should see a top-level `build/` directory with per-package subfolders:

```
build/
├── csvx/
│   ├── index.js
│   ├── index.d.ts
│   └── index.d.ts.map
├── date/
│   ├── index.js
│   ├── index.d.ts
│   └── index.d.ts.map
├── dom/
├── falsify/
├── intl/
├── logger/
├── magnifying-glass/
├── neocolors/
└── vanilla-react-hook/
```

Each package folder contains the minimal set of files required to publish and consume the package (ESM entry, types).

<a id="per-package-artifacts"></a>
## Per-package artifacts 🔎

Standard artifact set produced by our build:

- `index.js` — compiled ESM entrypoint (transpiled JS).
- `index.d.ts` — TypeScript declarations for consumers.
- `index.d.ts.map` — optional declaration maps to help editors trace types.
- (Optional) Additional files such as `component/` built outputs, README copies, or bundled assets if the package requires them.

Example per-package structure:

```
build/<package-name>/
├── index.js          # ESM module
├── index.d.ts        # TS declarations
├── index.d.ts.map    # declaration source map
├── README.md         # (optional) packaged README
└── package.json      # (optional) trimmed package metadata for publishing
```

> [!NOTE]
> If you want to include non-code assets (CSS, images, web component bundles), ensure your package's `files` field in `package.json` and your build script include them.

<a id="types--source-maps"></a>
## Types & source maps 🧾

- Type declarations (`.d.ts`) are crucial for TypeScript consumers. Ensure the build step uses `--declaration` and emits `.d.ts` files.
- Declaration maps (`index.d.ts.map`) help editors map generated declarations back to source when diagnosing type issues.
- If you use sourcemaps for JS, keep them relative and do not include absolute local paths.

> [!WARNING]
> Mismatched `.d.ts` and compiled JS (e.g., different exports) will cause consumer type errors. Always validate exported signatures after build.

<a id="monorepo-scripts--recommended-commands"></a>
## Monorepo scripts & recommended commands 🧰

Common package.json scripts expected in the monorepo root and in each package:

- Root scripts:
  - `pnpm -r run build` — build all packages.
  - `pnpm -r test` — run tests across the monorepo.
  - `pnpm -r run lint` — run linters across packages.

- Package-level typical scripts:
  - `"build": "tsup index.ts --format esm --dts --outDir ../../build/<pkg>"` (example)
  - `"test": "vitest"`
  - `"pack": "..."` (optional packaging helper)

Example (how to build just one package):

```/dev/null/package-build.sh#L1-4
# Build only the 'neocolors' package
pnpm -w -F ./packages/neocolors --filter ./packages/neocolors run build
# or, from package folder
cd packages/neocolors
pnpm run build
```

<a id="publishing--release-notes"></a>
## Publishing & release notes 🚀

Recommended flow for publishing a single package:

1. Build the package (ensure updated types and README are included).
2. Validate `package.json` fields (`name`, `version`, `main` / `module` / `types`).
3. Optionally run `pnpm pack` to inspect the tarball contents.
4. Publish to the registry (e.g., `npm publish --access public`) from the package directory or via automation.

Changelog and release notes:
- Keep `CHANGELOG.md` at repo root or per-package changelogs.
- When publishing, reference changelog entries and include release notes in the release description.

> [!TIP]
> Use automated CI releases when possible: tag commits, generate changelog from commits, and publish artifacts in a controlled pipeline.

<a id="ci-considerations"></a>
## CI considerations 🧪

- CI should run:
  - `pnpm install`
  - `pnpm -r run lint`
  - `pnpm -r test`
  - `pnpm -r build`
- Cache node_modules and build caches between runs for speed.
- For release jobs:
  - Ensure Node's ICU (if locale-dependent) is available for tests that assert localization output.
  - Run `pnpm -r --filter="./packages/*" run build` to parallelize compilation.

> [!NOTE]
> If tests mutate environment variables (e.g. `NO_COLOR`), ensure tests restore the original env to avoid cross-test pollution in CI.

<a id="cleaning--troubleshooting"></a>
## Cleaning & troubleshooting 🧹

Clean build artifacts:

```/dev/null/clean.sh#L1-4
# Remove the compiled build directory
rm -rf build/
# Optionally run per-package clean scripts
pnpm -r run clean
```

Common build issues and how to approach them:
- Missing types: check `tsconfig.json` and build flags (`declaration`).
- Wrong exports: inspect compiled `index.js` in `build/<pkg>` and compare to source.
- CI failures due to Node versions: ensure CI uses the Node version in `.node-version` or `.nvmrc`.
- Locale-sensitive test failures: run tests with a known ICU configuration or adjust assertions.

<a id="faq"></a>
## FAQ ❓

Q: Should `build/` be committed?
A: No. `build/` is typically generated and should be included in `.gitignore`. Keep the repository focused on source; CI or release pipelines should publish built artifacts.

Q: How to verify what goes into the published package?
A: Use `pnpm pack` (or `npm pack`) in the package directory and inspect the generated tarball to verify files included.

Q: How to include README and types in published package?
A: Ensure `files` in `package.json` includes `index.js`, `index.d.ts`, `README.md`, and any assets. The build collection step may copy README into `build/<pkg>/` before publishing.

---

If you want, I can:
- generate or update `CHANGELOG.md` with existing package versions,
- produce `CONTRIBUTING.md` improvements (PR template, branch rules),
- or create CI release job examples for this build layout.
