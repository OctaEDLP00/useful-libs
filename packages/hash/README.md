# @useful-libs/hash

Tiny hashing helpers (SHA-1/256/384/512 hex digests) on the Web Crypto API. Zero dependencies.

## Install

```bash
npm install @useful-libs/hash
pnpm add @useful-libs/hash
```

## Usage

```ts
import { hash, sha256 } from '@useful-libs/hash'

await hash('abc') // 'ba7816bf...' (SHA-256)
await sha256(new Uint8Array([97, 98, 99])) // same
```

Strings are UTF-8 encoded. Requires a secure context in browsers (`crypto.subtle`); always available in Node.js.

## API

| Export | Signature | Description |
|---|---|---|
| `hash` | `(data: string \| Uint8Array, algorithm?: HashAlgorithm) => Promise<string>` | Lowercase hex digest (`SHA-256` by default). |
| `sha1` | `(data: string \| Uint8Array) => Promise<string>` | SHA-1 shortcut. |
| `sha256` | `(data: string \| Uint8Array) => Promise<string>` | SHA-256 shortcut. |
| `HashAlgorithm` | type | `'SHA-1' \| 'SHA-256' \| 'SHA-384' \| 'SHA-512'`. |

## License

MIT
