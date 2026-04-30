<details>
<summary>Quick navigation 📚</summary>

- [Project Overview](#project-overview)
- [Packages](#packages)
- [Install](#install)
- [Quick Examples](#quick-examples)
  - [Logger](#logger)
  - [Neocolors](#neocolors)
  - [Magnifying Glass (web component)](#magnifying-glass-web-component)
- [Development](#development)
  - [Environment setup](#environment-setup)
  - [Build (root / per-package)](#build-root--per-package)
  - [Run tests](#run-tests)
  - [Lint & format](#lint--format)
- [Repository structure](#repository-structure)
- [Publishing & changelog](#publishing--changelog)
- [Contributing](#contributing)
- [Where to find more docs](#where-to-find-more-docs)
- [License](#license)

</details>

# useful-libs ⚙️

A small monorepo of focused, lightweight JavaScript / TypeScript utility packages. Each package aims to solve a single concern with clear, well-typed APIs and minimal dependencies.

This README is the entry point — individual packages include their own README with package-specific API and examples under `packages/<package>/README.md`.

---

<a id="project-overview"></a>
## Project overview

This repository contains multiple packages developed together for convenience and shared tooling (CI, linting, tests). Packages can be built, tested and released independently. The design goals:

- Minimal, focused packages.
- Good TypeScript typings and small runtime surface.
- Clear README and examples per package.
- Monorepo layout to share development tooling and CI.

---

<a id="packages"></a>
## Packages

Brief list of the packages in this monorepo:

- `@useful-libs/dom` — DOM helper utilities (create, query, append, events).
- `@useful-libs/logger` — Lightweight console logger with styled prefixes.
- `@useful-libs/falsify` — Rich falsy/truthy heuristics utility.
- `@useful-libs/magnifying-glass` — Image magnifier function + `<magnifying-glass>` web component.
- `@useful-libs/csvx` — Tiny CSV parser / serializer and `CSVTable` helper.
- `@useful-libs/intl` — Thin wrappers around `Intl` for currency / date formatting.
- `@useful-libs/neocolors` — ANSI color helpers with truecolor (hex) support.
- `@useful-libs/vanilla-react-hook` — Minimal hook-like utilities (`useState`, `useEffect`) for small utilities/tests.

Each package lives under `packages/<package-name>/`. See their individual README files for full API docs and examples.

---

<a id="install"></a>
## Install

You typically install individual packages (when published). Example:

```bash
# npm
npm install @useful-libs/logger

# pnpm
pnpm add @useful-libs/logger

# yarn
yarn add @useful-libs/logger
```

When developing locally in the monorepo use the workspace tooling (pnpm is recommended for this repo).

---

<a id="quick-examples"></a>
## Quick examples

These short examples show common usage. For full details and additional examples, open the package README.

<a id="logger"></a>
### Logger

```js
import { Logger } from '@useful-libs/logger'

const logger = Logger.getInstance()
logger.info('Server started on port', 3000)
logger.warn('Cache size high')
logger.error('Unexpected error', new Error('boom'))
```

- Toggle logging off/on with: `Logger.getInstance().toggleLogging = false`.

<a id="neocolors"></a>
### Neocolors

```js
import { Neocolors, setColorEnabled } from '@useful-libs/neocolors'

console.log(new Neocolors('hello').red().bold().toString()) // colored output
setColorEnabled(false)
console.log(new Neocolors('plain').red().toString()) // prints 'plain' without ANSI sequences
setColorEnabled(null) // revert to automatic detection
```

- The package respects `NO_COLOR` and offers `setColorEnabled()` for programmatic control.

<a id="magnifying-glass-web-component"></a>
### Magnifying Glass (web component)

Programmatic:

```js
import { magnifyingGlass } from '@useful-libs/magnifying-glass'
const img = document.querySelector('img#hero')
const instance = magnifyingGlass(img, { zoom: 2, lensSize: 150 })
// when done:
instance.destroy()
```

Web component (declarative):

```html
<script type="module">
  import '@useful-libs/magnifying-glass/component/magnifying-glass'
</script>

<magnifying-glass src="/photo.jpg" zoom="2" lens-size="150"></magnifying-glass>
```

---

<a id="development"></a>
## Development

The following covers typical local development tasks: installing dependencies, building packages, running tests and linting.

<a id="environment-setup"></a>
### Environment setup

- Install Node.js (use the version specified in `.node-version`).
- Install pnpm (recommended for workspaces) or use npm/yarn workspaces if preferred.
- From repository root:

```bash
pnpm install
```

<a id="build-root--per-package"></a>
### Build (root / per-package)

Build all packages:

```bash
pnpm -r run build
```

Build a single package:

```bash
cd packages/neocolors
pnpm run build
```

Notes:
- The monorepo build convention often writes compiled output to a top-level `build/<package>/` folder. See `BUILD_STRUCTURE.md` for details.
- Ensure package `package.json` scripts follow the convention (`build` script, `test`, etc.).

<a id="run-tests"></a>
### Run tests

Run all tests across the workspace:

```bash
pnpm -r test
```

Run tests for a single package:

```bash
cd packages/neocolors
pnpm test
```

Testing tips:
- Tests should be isolated and restore mutated globals (example: restore `process.env.NO_COLOR` after changing it).
- Use `pnpm -r test` to reproduce CI behavior locally.

<a id="lint--format"></a>
### Lint & format

Run lint across workspace:

```bash
pnpm -r run lint
```

Format code:

```bash
pnpm -r run format
```

Follow the project ESLint / Prettier rules. If you add new rules, document the rationale in a PR.

---

<a id="repository-structure"></a>
## Repository structure

High-level structure:

```
/ (repo root)
├── packages/           # package workspaces
│   ├── dom/
│   ├── logger/
│   ├── falsify/
│   └── ...
├── build/              # compiled output (generated)
├── examples/           # demo projects
├── .github/            # CI workflows
├── CONTRIBUTING.md
├── BUILD_STRUCTURE.md
├── CHANGELOG.md
└── README.md
```

---

<a id="publishing--changelog"></a>
## Publishing & changelog

- Keep `CHANGELOG.md` up-to-date for release notes, or maintain per-package changelogs if you prefer.
- Recommended release flow:
  1. Update code and tests.
  2. Update `CHANGELOG.md` and bump the package `version`.
  3. Build the package.
  4. Publish via CI or `npm publish` from the package folder.
- Prefer automated release tooling for consistent releases (tagging, changelog generation).

---

<a id="contributing"></a>
## Contributing

See `CONTRIBUTING.md` for contribution guidelines, commit message style, PR checklist and CI expectations.

Short version:
- Fork, branch, implement small focused changes.
- Add tests for new behavior.
- Update docs and types when public APIs change.
- Run lint/tests locally before opening a PR.

---

<a id="where-to-find-more-docs"></a>
## Where to find more docs

- Package READMEs: `packages/<package>/README.md`
- Build layout: `BUILD_STRUCTURE.md`
- Contribution guide: `CONTRIBUTING.md`
- Changelog: `CHANGELOG.md`

If you'd like, I can generate a release draft or a changelog summary from recent commits — indicate the last published tag and I can prepare a draft for review.

---

<a id="license"></a>
## License

MIT — see `LICENSE` in the repository root.
