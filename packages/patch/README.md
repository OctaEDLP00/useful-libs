# @useful-libs/patch

Tiny JSON Patch (RFC 6902) and JSON Merge Patch (RFC 7386) implementation. Zero dependencies.

## Install

```bash
npm install @useful-libs/patch
pnpm add @useful-libs/patch
```

## Usage

```ts
import { applyJsonPatch, applyMergePatch } from '@useful-libs/patch'

applyJsonPatch({ a: 1 }, [{ op: 'add', path: '/b', value: 2 }])
// { a: 1, b: 2 }

applyMergePatch({ a: 'b', c: { d: 'e', f: 'g' } }, { a: 'z', c: { f: null } })
// { a: 'z', c: { d: 'e' } }
```

Both return new values — inputs are never mutated.

## API

### `applyJsonPatch<T>(target: T, patch: JsonPatchOp[]): T`

Supports `add` (objects, array insert, `-` append, root replace), `remove`, `replace` (must exist), `move` (never into its own descendant), `copy` and `test` (deep equality, key-order insensitive). Pointers follow RFC 6901 (`~0`/`~1` escapes, `''` = whole document). Missing paths throw.

### `applyMergePatch<T>(target: T, patch: unknown): T`

Objects merge recursively (`null` deletes keys, arrays replace wholesale); anything else replaces the target outright.

### Types

`JsonPatchOp` (6-op union), `PointerSegment`.

## License

MIT
