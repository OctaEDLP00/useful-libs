# @useful-libs/truncate

Tiny utility to truncate strings with an ellipsis. Length is counted in code points, so emoji count as one instead of breaking surrogate pairs.

## Install

```bash
npm install @useful-libs/truncate
pnpm add @useful-libs/truncate
```

## Usage

```ts
import { truncate } from '@useful-libs/truncate'

truncate('Hello world', 8) // 'Hello w…'
truncate('Hello world', 8, { wordBoundary: true }) // 'Hello…'
truncate('😀😀😀😀', 3) // '😀😀…'
```

## API

### `truncate(text: string, maxLength: number, options?: TruncateOptions): string`

Returns the original text when it fits within `maxLength`; otherwise the cut text plus the omission marker (`maxLength` includes the omission).

### `TruncateOptions`

| Property | Type | Default | Description |
|---|---|---|---|
| `omission` | `string` | `'…'` | String appended to truncated text. |
| `wordBoundary` | `boolean` | `false` | Cut at the last space within the limit (hard cut when there is no space). |

## License

MIT
