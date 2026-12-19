# @useful-libs/fetch-retry

Tiny `fetch` wrapper with retries, exponential backoff and a status-based retry policy. Zero dependencies, works in browsers and Node.js 18+.

## Install

```bash
npm install @useful-libs/fetch-retry
pnpm add @useful-libs/fetch-retry
```

## Usage

```ts
import { fetchRetry } from '@useful-libs/fetch-retry'

const res = await fetchRetry('https://api.test/users', undefined, { attempts: 3 })
```

## API

### `fetchRetry(input, init?, options?): Promise<Response>`

Same `input`/`init` as `fetch`. Network failures always retry (rethrowing the last error when attempts run out). Received responses retry only when `retryOn` accepts them — when attempts run out the last response is returned as-is. Waits follow `delay * backoff^(r - 1)` per retry `r`, randomized within `[0, wait]` with `jitter`.

### `FetchRetryOptions`

| Property | Type | Default | Description |
|---|---|---|---|
| `attempts` | `number` | `3` | Total attempts including the first try (minimum `1`). |
| `delay` | `number` | `100` | Base wait in ms before the first retry. |
| `backoff` | `number` | `2` | Multiplier applied after each failure. |
| `jitter` | `boolean` | `false` | Randomize each wait within `[0, computed]`. |
| `retryOn` | `(response: Response) => boolean` | status `>= 500` or `429` | Which responses trigger a retry. |
| `onRetry` | `(error, response, attempt) => void` | — | Called before every retry (`error` is `null` on status retries, `response` is `null` on network errors). |

## License

MIT
