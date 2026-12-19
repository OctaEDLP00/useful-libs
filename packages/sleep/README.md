# @useful-libs/sleep

Dependency-free promise-based delay utility with optional callback and timeout error.

## Install

```bash
npm install @useful-libs/sleep
pnpm add @useful-libs/sleep
```

## Usage

```ts
import { sleep } from '@useful-libs/sleep'

// Wait 1 second
await sleep(1000)

// Wait, then run a callback
await sleep(1000, { fn: () => setup() })

// Async callback — resolves with its awaited result
const data = await sleep(1000, { fn: async () => fetch('/api') })

// Safety timeout — rejects if the sleep takes too long
await sleep(5000, { timeout: 3000 }) // rejects after 3s with "Sleep timed out after 3000ms"
```

## API

### `sleep<T>(ms: number, options?: SleepOptions): Promise<SleepResult<T>>`

Returns a promise that resolves after at least `ms` milliseconds. When `fn`
is provided it runs after the delay and its (awaited) result is the resolved
value.

### `SleepOptions`

| Property | Type | Description |
| --- | --- | --- |
| `fn` | `() => unknown` | Callback executed after the delay; its result is the resolved value. May be sync or async. |
| `timeout` | `number` | If the delay hasn't resolved after this many ms, the promise rejects with `Error("Sleep timed out after ${timeout}ms")`. |

### `SleepResult<T>`

Resolves to the awaited return type of `fn`, or `undefined` when no callback
is given. If `fn` throws (or rejects), the sleep promise rejects with that
error.

## Notes

- Without a callback, the promise resolves to `undefined`.
- The callback can be synchronous or async — a returned `Promise` is awaited.
- If the callback throws, the sleep promise rejects with that error.

## License

MIT
