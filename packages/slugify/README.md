# @useful-libs/slugify

Tiny utility to generate URL-friendly slugs from strings: accents removed, case folded, runs of symbols collapsed into a separator.

## Install

```bash
npm install @useful-libs/slugify
pnpm add @useful-libs/slugify
```

## Usage

```ts
import { slugify } from '@useful-libs/slugify'

slugify('Canción Española!') // 'cancion-espanola'
slugify('Hello World', { separator: '_' }) // 'hello_world'
slugify('日本語 テスト', { strict: false }) // '日本語-テスト'
```

## API

### `slugify(text: string, options?: SlugifyOptions): string`

Normalizes unicode (`NFD`, diacritics stripped, so `é`/`ñ` become `e`/`n`), optionally lowercases, then replaces runs of non-alphanumeric characters with the separator — collapsing repeats and trimming the ends. Returns `''` when nothing alphanumeric remains.

### `SlugifyOptions`

| Property | Type | Default | Description |
|---|---|---|---|
| `separator` | `string` | `'-'` | Replacement for runs of non-alphanumeric characters. |
| `lowercase` | `boolean` | `true` | Lowercase the output. |
| `strict` | `boolean` | `true` | Only ASCII letters/numbers survive; when `false`, unicode letters/numbers are kept too. |

## License

MIT
