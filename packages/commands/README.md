# @useful-libs/commands

Fluent, chainable command-line builders for `git`, `npm`, `pnpm`, `yarn`, `bun`, `docker` and `gh` (GitHub CLI).

## Install

```bash
npm install @useful-libs/commands
pnpm add @useful-libs/commands
```

## Usage

```ts
import { Git } from '@useful-libs/commands'

await Git.init().remote().commit('example commit').push()
```

Each method runs immediately, chained after the previous one — no terminal `.run()` call needed. Awaiting (or `.catch()`) settles with the **last** step's result; a rejected step skips the rest of the chain:

```ts
import { Npm, Docker } from '@useful-libs/commands'

await Npm.install().run('build', ['--watch'])
await Docker.build('.', { tag: 'app:latest' }).run('app:latest')

const { stdout } = await Git.status('--short')
```

Chains are independent: every top-level call (e.g. `Git.push()`) starts a
fresh chain, so a handled failure never poisons later uses of the tool.
Always `await` (or `.catch()`) a chain — unobserved rejections from floating
chains surface as `unhandledRejection` warnings, like any promise.

## API

All tools share the `Chainable` handle (`then`/`catch`/`finally` over the last step's `CommandResult`). Methods take positional args plus small option objects; `options: string[]` params are passed through verbatim.

### `Git`

`init(dir?)`, `clone(repo, dir?)`, `add(...files)`, `status(...args)`, `diff(...args)`, `commit(message, { amend?, allowEmpty?, noVerify? })`, `push(remote?, branch?, { force?, forceWithLease?, tags?, setUpstream? })`, `pull(remote?, branch?, { rebase? })`, `fetch(remote?, { prune?, tags? })`, `checkout(branch, { create? })`, `branch(name?)`, `branchDelete(name, { force? })`, `merge(branch, { noFf?, noCommit? })`, `remote()`, `remoteAdd(name, url)`, `remoteRemove(name)`, `remoteSetUrl(name, url)`, `tag(name?, options?)`, `tagList()`, `log(...args)` (defaults to `--oneline -n 20`), `reset(mode?, commit?)`, `stashPush(message?, options?)`, `stashPop()`, `stashList()`.

### `Npm` / `Pnpm` / `Yarn` / `Bun`

`install`, `add` (`uninstall` on npm), `remove` (pnpm/yarn/bun), `update` (`upgrade` on yarn), `run(script, args?, options?)`, `list`, `outdated`, `exec`, `publish`, `test`, `ci`, plus `init` (npm), `dlx` (pnpm), `pm(...)` and `x` (`bunx`) (bun).

Notes:
- `run()` inserts `--` before script args on npm/pnpm/bun (`npm run build -- --watch`). Yarn passes them through directly (v1 compat).
- `Yarn.install(options?)` runs plain `yarn install`; use `Yarn.add(...)` for packages (previously conflated).
- `ci()` runs `npm ci`, or the `install --frozen-lockfile` equivalent on pnpm/bun.

### `Docker`

`build(context?, { tag?, file?, args? })`, `run`, `stop`, `remove`, `ps`, `images`, `exec`, `logs`, `pull`, `push`, `tag`, `rmi`, `inspect`, `networkCreate`/`networkRemove`/`networkList`, `volumeCreate`/`volumeRemove`/`volumeList`, `compose(action, options?)`, `info`.

Note: `compose()` uses the modern `docker compose` form (the standalone `docker-compose` binary is EOL).

### `Gh`

`authStatus()`, `repoClone(repo, dir?)`, `repoCreate(name, { private?, public?, description?, clone? })`, `repoView(repo?)`, `prCreate({ title?, body?, base?, head? })`, `prList(options?)`, `prMerge(number?, { merge?, squash?, rebase? })`, `prStatus()`, `issueCreate({ title, body? })`, `issueList(options?)`, `releaseCreate(tag, { title?, notes? })`.

### Core

- `CommandExecutor.spawn(command, args?, options?)` — low-level spawn returning `Promise<CommandResult>` (`{ stdout, stderr }`). No shell on POSIX (Windows keeps it so `.cmd` shims resolve); pass `{ shell: true }` explicitly if you need shell features.
- `CommandError` — thrown on failure, with `code` (`null` when the binary never spawned), `stdout` and `stderr`.
- `CommandResult`, `Chainable` — public types.
