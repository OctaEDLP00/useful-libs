# @useful-libs/retry

Tiny retry helper with exponential backoff, jitter and per-attempt hooks. Zero dependencies.

## Install

```bash
npm install @useful-libs/retry
pnpm add @useful-libs/retry
```

## Usage

```ts
import { retry } from '@useful-libs/retry'

await retry(() => fetch('/api'), { attempts: 3, delay: 100 })

await retry(
  async attempt => {
    console.log(`try ${attempt}`)
    return fetch('/api')
  },
  {
    attempts: 5,
    delay: 100,
    backoff: 2,
    jitter: true,
    onRetry: (error, attempt) => console.warn(`retry ${attempt}`, error),
    shouldRetry: error => error instanceof TypeError,
  },
)
```

## API

### `retry<T>(fn: (attempt: number) => T | Promise<T>, options?: RetryOptions): Promise<T>`

Runs `fn` until it succeeds. The wait before retry `r` (1-based) is `delay * backoff^(r - 1)`, randomized within `[0, wait]` when `jitter` is enabled. Throws the last error when attempts run out or `shouldRetry` returns `false`.

### `RetryOptions`

| Property | Type | Default | Description |
|---|---|---|---|
| `attempts` | `number` | `3` | Total attempts including the first try (minimum `1`). |
| `delay` | `number` | `100` | Base wait in ms before the first retry. |
| `backoff` | `number` | `2` | Multiplier applied after each failure. |
| `jitter` | `boolean` | `false` | Randomize each wait within `[0, computed]`. |
| `onRetry` | `(error, attempt) => void` | — | Called before every retry. |
| `shouldRetry` | `(error, attempt) => boolean` | — | Return `false` to throw immediately. |

## License

MIT
