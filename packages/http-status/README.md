# @useful-libs/http-status

Tiny HTTP status code enums and helpers: named codes, reason phrases and class checks.

## Install

```bash
npm install @useful-libs/http-status
pnpm add @useful-libs/http-status
```

## Usage

```ts
import { HttpStatus, getReasonPhrase, isSuccess } from '@useful-libs/http-status'

HttpStatus.NotFound // 404
getReasonPhrase(404) // 'Not Found'
isSuccess(201) // true
```

## API

| Export | Signature | Description |
|---|---|---|
| `HttpStatus` | `const` object | Standard codes by name (`OK: 200`, `NotFound: 404`, …). |
| `HttpStatusCode` | type | Union of all standard codes. |
| `getReasonPhrase` | `(code: number) => string \| undefined` | Standard reason phrase, `undefined` for unknown codes. |
| `createCustomReasonPhrase` | `(code: HttpStatusCodeInput, msg: string) => string \| undefined` | Registers a custom phrase (overrides standard or adds unofficial codes); returns the previous phrase. |
| `HttpStatusCode` | type | Union of standard codes (autocomplete source). |
| `HttpStatusCodeInput` | type | `HttpStatusCode \| (number & {})` — any code with autocomplete for standard ones. |
| `isInformational` | `(code: number) => boolean` | `1xx`. |
| `isSuccess` | `(code: number) => boolean` | `2xx`. |
| `isRedirection` | `(code: number) => boolean` | `3xx`. |
| `isClientError` | `(code: number) => boolean` | `4xx`. |
| `isServerError` | `(code: number) => boolean` | `5xx`. |

## License

MIT
