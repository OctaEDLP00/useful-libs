# @useful-libs/compose

Tiny function composition utilities: data-first `pipe`, right-to-left `compose` and left-to-right `flow`.

## Install

```bash
npm install @useful-libs/compose
pnpm add @useful-libs/compose
```

## Usage

```ts
import { pipe, compose, flow } from '@useful-libs/compose'

pipe(2, (n) => n + 1, (n) => n * 3) // 9

const f = compose((n: number) => n * 3, (n) => n + 1)
f(2) // 9

const g = flow((n: number) => n + 1, (n) => n * 3)
g(2) // 9
```

## API

| Function | Signature | Description |
|---|---|---|
| `pipe` | `(value, ...fns)` | Threads a value through functions left to right. |
| `compose` | `(...fns)` | Returns a function applying them right to left (outermost first). |
| `flow` | `(...fns)` | Returns a function applying them left to right. |

Overloads preserve types through up to 5 functions; beyond that the fallback returns `unknown`/`any`.

## License

MIT
