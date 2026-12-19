---
title: Getting Started
description: Install and use any @useful-libs package.
---

Each package in this monorepo is published independently to npm under the `@useful-libs` scope. Install only what you need — every package solves a single concern with a well-typed API and zero or minimal dependencies.

## Install a package

```bash
npm install @useful-libs/sleep
# or
pnpm add @useful-libs/sleep
```

## Use it

```ts
import { sleep } from '@useful-libs/sleep'

await sleep(1000)
```

That's the whole pattern: every package documents its own `Usage` and `API` sections on its page. Browse the **Packages** section in the sidebar to find the right tool.

## Monorepo layout

```text
useful-libs/
├── packages/<name>/   # one standalone ESM library per directory
│   ├── src/           # implementation
│   ├── tests/         # vitest suite
│   ├── README.md      # canonical per-package docs
│   └── package.json
└── examples/          # runnable demos per package
```

## Development

```bash
pnpm install
pnpm test   # run all package tests
pnpm build  # build all packages
```

Build output goes to `build/<name>/` (ESM `.js` + `.d.ts`).

## Releases

This repo uses [Changesets](https://github.com/changesets/changesets):

1. Run `pnpm changeset` to declare changed packages and the bump.
2. Commit the generated `.md` file and push to `master`.
3. CI opens a "Version Packages" PR; merging it publishes to npm.
