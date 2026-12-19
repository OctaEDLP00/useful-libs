# @useful-libs/mime

Tiny MIME type lookup by extension and extension by MIME type. Zero dependencies, no Node APIs.

## Install

```bash
npm install @useful-libs/mime
pnpm add @useful-libs/mime
```

## Usage

```ts
import { lookup, extension } from '@useful-libs/mime'

lookup('photo.JPG') // 'image/jpeg'
lookup('/tmp/a/data.pdf') // 'application/pdf'
extension('text/html; charset=utf-8') // 'html'
```

## API

| Export | Signature | Description |
|---|---|---|
| `lookup` | `(path: string) => string \| undefined` | MIME type for an extension, filename or path (case-insensitive, last extension wins). |
| `extension` | `(mimeType: string) => string \| undefined` | Preferred extension for a MIME type (parameters ignored, first match wins). |

## License

MIT
