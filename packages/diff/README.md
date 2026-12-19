# @useful-libs/diff

Tiny object and line diffs with patch application. Zero dependencies.

## Install

```bash
npm install @useful-libs/diff
pnpm add @useful-libs/diff
```

## Usage

```ts
import { diffObjects, applyPatch, diffLines, applyLinePatch } from '@useful-libs/diff'

const ops = diffObjects({ a: 1, b: 2 }, { a: 1, b: 3 })
applyPatch({ a: 1, b: 2 }, ops) // { a: 1, b: 3 } (input never mutated)

applyLinePatch(['a', 'b'], diffLines('a\nb', 'a\nc')) // ['a', 'c']
```

## API

| Export | Signature | Description |
|---|---|---|
| `diffObjects` | `(before: unknown, after: unknown) => ObjectDiff[]` | Structural diff: plain objects recurse by key, arrays compare index-wise, everything else replaces on `Object.is` inequality. Array removals emit descending so application never shifts pending indices. |
| `applyPatch` | `<T>(target: T, ops: ObjectDiff[]) => T` | Rebuilds onto a structural clone (mismatched application throws naturally). |
| `diffLines` | `(before: string, after: string) => LineDiff[]` | LCS line diff as a forward edit script (`unchanged` keeps the cursor aligned). |
| `applyLinePatch` | `(lines: string[], ops: LineDiff[]) => string[]` | Rebuilds text; throws on mismatch. |

### Types

`ObjectDiff` (`added` / `removed` / `changed` with `path: Array<string | number>`), `LineDiff` (`added` with new-text index / `removed` with old-text index / `unchanged`), `PathSegment`.

## License

MIT
