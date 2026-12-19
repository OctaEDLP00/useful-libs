# Contributing

## Getting started

```bash
git clone https://github.com/OctaEDLP00/useful-libs.git
cd useful-libs
pnpm install
```

## Making changes

1. Create a feature branch: `feat/short-desc`, `fix/short-desc`, etc.
2. Make focused changes. Add/update tests when behavior changes.
3. Run tests: `pnpm test`
4. Build: `pnpm build`
5. Run `pnpm lint` and `pnpm format:check`.
6. Run `pnpm changeset` to declare the version bump (major/minor/patch).
7. Commit your changes and the changeset file.
8. Push and open a PR against `master`.

## Commit style

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(csvx): support BOM-prefixed CSV
fix(rl): handle terminal resize in interactive menu
```

## Release

Merging to `master` triggers CI which creates a "Version Packages" PR.  
Merge that PR to publish updated packages to npm.

## License

MIT
