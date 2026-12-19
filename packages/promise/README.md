# @useful-libs/promise

Tiny promise helpers: externally settled `deferred`, `timeout` with timer cleanup, and an `isPromise` guard. Zero dependencies.

## Install

```bash
npm install @useful-libs/promise
pnpm add @useful-libs/promise
```

## Usage

```ts
import { deferred, timeout, isPromise } from '@useful-libs/promise'

const d = deferred<string>()
d.resolve('hi')
await d.promise // 'hi'

await timeout(fetch('/api'), 5000) // throws TimeoutError past deadline
isPromise(fetch('/api')) // true
```

## API

| Export | Signature | Description |
|---|---|---|
| `deferred` | `<T>() => Deferred<T>` | `{ promise, resolve, reject }` settled from outside. |
| `timeout` | `(promise, ms, message?) => Promise<T>` | Races against a deadline (clears the timer either way); throws `TimeoutError`. |
| `isPromise` | `(value: unknown) => value is Promise<unknown>` | True for promises and thenables. |
| `TimeoutError` | `class extends Error` | Thrown by `timeout` (`name: 'TimeoutError'`). |
| `Deferred` | type | `{ promise, resolve, reject }`. |

## License

MIT
