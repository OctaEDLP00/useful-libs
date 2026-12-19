# AGENTS.md

## Monorepo

- `pnpm` workspaces (`pnpm-workspace.yaml`): `packages/*` + `examples/*`. No `.node-version` file — the root requires `node >= 22.18` (build tooling floor; individual packages may declare a different runtime baseline), `packageManager: pnpm@12.21.0`, `engine-strict=true` (`.npmrc`). `pnpm-lock.yaml` is gitignored.
- 58 packages under `packages/<name>/` — each is a standalone ESM library (`"type": "module"`). Shared root config: `tsconfig.json` (strict, `moduleResolution: node16`), `vitest.config.ts`, `eslint.config.mjs`, `.prettierrc`.
- Path alias: `@useful-libs/*` → `./packages/*/src` (root `tsconfig.json` `paths`). Works for TS + `tsdown`/`vitest` without extra aliasing.

## Commands

```bash
pnpm install
pnpm test                          # all packages (root script: pnpm -r --filter="./packages/*" run test)
pnpm --filter @useful-libs/<name> test        # single package, e.g. @useful-libs/morph
pnpm --filter morph-example example           # run a CLI example
pnpm build                         # all packages (tsdown -> build/<name>/)
pnpm -r --filter="./packages/*" run build    # explicit recursive build
pnpm lint                          # eslint across packages
pnpm -r --filter="./packages/*" run format   # prettier per package
pnpm changeset                     # declare version bump (required before PR)
```

- Per-package scripts are uniform: `build` (`tsdown`), `test` (bare `vitest`), `coverage` (`vitest run --coverage`). Run from repo root via `pnpm --filter` or `pnpm -r exec`.
- Typecheck a package in isolation: `npx tsc -p packages/<name>/tsconfig.build.json --noEmit`. Most packages have `tsconfig.build.json` extending root. `csvx` additionally has `tsconfig.json` (dev/editor) that includes `tests/` — run `npx tsc -p packages/csvx/tsconfig.json --noEmit` for editor scope.

## Build quirks

- Every package has a `tsdown.config.ts` (`entry`, `format: ['esm']`, `dts: true`, `outDir: '../../build/<name>'`, `outExtensions` forcing `.js`/`.d.ts`) and its `build` script is just `tsdown`. Keep build flags in the config, not in `package.json`.
- `tsdown` emits ESM + `.d.ts` to `build/<name>/` (e.g. `build/morph/index.js`). Older `dist/` is moved to `build/` by `scripts/organize-build.js`. Do not commit `build/` or `dist/`.
- **TypeScript pinned to 6.0.3** (`package.json` devDep). `typescript@7` (native/Corsa preview) breaks `tsdown --dts` (`ts.sys.useCaseSensitiveFileNames` missing). Do not bump without verifying `pnpm build`.
- **Publish staging**: `exports`/`files` reference root-level artifacts (`index.js`, `index.d.ts`) that only exist after build. `prepack`/`postpack` run `scripts/stage-publish.js`, which copies missing `files` entries from `build/<name>/` (following relative imports transitively for shared chunks) and removes them afterwards. It fails loudly on missing build output or staged files not covered by `files`. `csvx` builds each entry as its own single-entry config (`codeSplitting: false`, only valid for one input) so `index.js`/`node.js` stay self-contained instead of emitting shared hashed chunks.

## Package structure

- `index.ts` at package root re-exports the public API. Uniform manifest contract: `main: ./index.js`, `types: ./index.d.ts`, `exports` with `types` first then `import` plus a `./package.json` subpath, `files: ["index.js", "index.d.ts", "src/", "README.md", "CHANGELOG.md", "LICENSE"]`. Multi-entry packages add root entry shims + matching subpaths (see `csvx` `./node`, `storage` `./zod|./valibot|./arktype`).
- Source layout varies by age: newer packages use `src/<name>.ts` + `src/index.d.ts`; older ones use `src/types.ts` (+ `src/const.ts` for constants). `morph` splits features into `src/<feature>/index.ts` + `src/<feature>/libs/<helper>.ts` — keep helpers private to `libs/`.

## Tests

- `vitest` per package (`vitest.config.ts` at package root — except `b2`/`query-cast` — with `setupFiles: ['./tests/setup.ts']`). Most use `environment: 'node'`; `dom`, `magnifying-glass` and `vanilla-i18n` use `jsdom`.
- Single file: `pnpm --filter @useful-libs/<name> exec vitest run tests/<file>.test.ts`.

## Examples

- Two kinds in `examples/` (see `examples/README.md`): 11 **Web (Vite)** (`csvx`, `date`, `dom`, `intl`, `keyboard`, `magnifying-glass`, `permissions`, `storage`, `uri`, `utils`, `vanilla-i18n` — `index.html` + `src/main.ts`, script `dev`) and 44 **CLI (tsx)** (`src/example.ts`, script `example`, scoped `tsconfig.json` excluding `../../packages/**/*`; `rl-example` has multiple `example:*` scripts).
- `utils-example` groups libs without standalone examples (`sleep`, `memoize`, `throttle`, `deep-equal`). Every package now has example coverage.
- When adding a new example, update the static lists in `scripts/serve-example.sh` (`VITE_EXAMPLES`/`CLI_EXAMPLES`) and `scripts/serve-example.ps1` (`$ViteExamples`/`$CliExamples`), plus the `examples/README.md` table. `scripts/serve-example-rl.ts` discovers examples dynamically, so it needs no list changes. Run `pnpm install` after adding `workspace:*` deps.
- Launchers: `pnpm serve-example-rl` (interactive, via `scripts/serve-example-rl.sh`/`.ps1`), `pnpm serve-example-rl --list`, or `pnpm serve-example-rl <example> [script]` to skip the menu.

## Style & workflow

- **Conventional Commits** required (see `CONTRIBUTING.md`): `feat(scope): ...` / `fix(scope): ...`. Branch naming: `feat/short-desc`, `fix/...`.
- Prettier: `singleQuote`, `semi: false`, `printWidth: 100`, `lf`, 2-space. ESLint: `typescript-eslint` + `prettier`, warns on `array-type: generic` and `semi: single`.
- Release via **Changesets**: `pnpm changeset` → commit `.changeset/*.md` → PR to `master` → CI opens "Version Packages" PR → merge to publish.
