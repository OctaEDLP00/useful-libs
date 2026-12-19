# Examples

Run from the repository root. Both scripts (`serve-example.sh` for bash, `serve-example.ps1` for PowerShell) are supported.

There is also an interactive launcher built with `@useful-libs/rl`:

```bash
bash scripts/serve-example-rl.sh       # bash
./scripts/serve-example-rl.ps1         # PowerShell
```

It shows a loading spinner while scanning, then lets you pick an example from an interactive menu and runs it. It loads `@useful-libs/rl` from source via `tsx`, so no build is required. You can also skip the menu:

```bash
pnpm serve-example-rl --list                  # list every example
pnpm serve-example-rl <example> [script]      # run one directly
pnpm serve-example-rl rl-example basic
```

The script also runs with `node scripts/serve-example-rl.ts` on Node versions with built-in TypeScript type stripping.

## Web (Vite)

Starts a Vite dev server with automatic port forwarding in Codespaces.

```bash
bash scripts/serve-example.sh <name>
# or build/preview directly:
bash scripts/serve-example.sh <name> build
bash scripts/serve-example.sh <name> preview
```

| Example | Default script |
|---|---|
| csvx-example | `dev` |
| date-example | `dev` |
| dom-example | `dev` |
| intl-example | `dev` |
| keyboard-example | `dev` |
| magnifying-glass-example | `dev` |
| permissions-example | `dev` |
| storage-example | `dev` |
| uri-example | `dev` |
| utils-example | `dev` |
| vanilla-i18n-example | `dev` |

## CLI (terminal)

Examples with multiple scripts show a prompt; specify the suffix to pick one.

```bash
bash scripts/serve-example.sh <name> [script]
```

| Example | Scripts |
|---|---|
| assert-example | `example` |
| async-pool-example | `example` |
| b2-example | `example` |
| cache-example | `example` |
| case-convert-example | `example` |
| codec-example | `example` |
| color-example | `example` |
| commands-example | `example` |
| compose-example | `example` |
| cookie-example | `example` |
| deep-merge-example | `example` |
| diff-example | `example` |
| emitter-example | `example` |
| falsify-example | `example` |
| fetch-retry-example | `example` |
| geo-example | `example` |
| graph-example | `example` |
| hash-example | `example` |
| http-status-example | `example` |
| id-example | `example` |
| logger-example | `example` |
| logic-example | `example` |
| mime-example | `example` |
| morph-example | `example` |
| mutex-example | `example` |
| neocolors-example | `example` |
| option-example | `example` |
| patch-example | `example` |
| promise-example | `example` |
| query-cast-example | `example` |
| queue-example | `example` |
| regex-builder-example | `example` |
| repeat-example | `example` |
| result-example | `example` |
| retry-example | `example` |
| rl-example | `basic`, `installer`, `loading`, `autoskills` |
| seedrandom-example | `example` |
| semaphore-example | `example` |
| slugify-example | `example` |
| state-machine-example | `example` |
| tree-example | `example` |
| trie-example | `example` |
| truncate-example | `example` |
| types-example | `example` |

### rl-example

```bash
bash scripts/serve-example.sh rl-example basic        # runs example:basic
bash scripts/serve-example.sh rl-example installer    # runs example:installer
bash scripts/serve-example.sh rl-example loading      # runs example:loading (spinners)
bash scripts/serve-example.sh rl-example autoskills   # runs example:autoskills (pass -d for demo)
```

### neocolors-example

```bash
bash scripts/serve-example.sh neocolors-example example  # runs example
```

### b2-example

```bash
bash scripts/serve-example.sh b2-example example   # runs example
```

### deep-merge-example

```bash
bash scripts/serve-example.sh deep-merge-example example   # runs example
```

### falsify-example

```bash
bash scripts/serve-example.sh falsify-example example   # runs example
```

### query-cast-example

```bash
bash scripts/serve-example.sh query-cast-example example   # runs example
```

### morph-example

```bash
bash scripts/serve-example.sh morph-example example   # runs example
```
