# @useful-libs/throttle

Dependency-free throttle and debounce utilities for rate-limiting function calls.

## Install

```bash
npm install @useful-libs/throttle
pnpm add @useful-libs/throttle
```

## Usage

```ts
import { throttle, debounce } from '@useful-libs/throttle'

// Throttle — fires on the leading edge, then blocks for `wait` ms
const onScroll = throttle(() => console.log('scroll'), 100)
window.addEventListener('scroll', onScroll)
onScroll.cancel() // reset throttle state

// Debounce — fires only after `wait` ms of inactivity
const onSearch = debounce(() => api.fetch(), 300)
input.addEventListener('input', onSearch)
onSearch.cancel() // cancel pending invocation
```

## API

### `throttle<F extends AnyFunction>(fn: F, wait?: number): (...args: Parameters<F>) => void & { cancel(): void }`

Returns a throttled version of `fn` that executes **at most once** every `wait` ms (default `100`).

- Executes immediately on the first call (leading edge).
- Subsequent calls within the `wait` window are ignored.
- Forwards the arguments of the executing call.
- Returns `void` — the result of `fn` is discarded.

#### `.cancel()`

Resets the internal timer, allowing the next call to execute immediately.

### `debounce<F extends AnyFunction>(fn: F, wait?: number): (...args: Parameters<F>) => void & { cancel(): void }`

Returns a debounced version of `fn` that executes only after `wait` ms (default `100`) of inactivity since the last call.

- Does **not** execute immediately — always waits for the quiet period.
- Each call resets the timer; only the latest call's arguments are used.
- Returns `void` — the result of `fn` is discarded.

#### `.cancel()`

Cancels any pending invocation. The function will not execute until called again and the quiet period elapses.

### `AnyFunction`

```ts
type AnyFunction = (...args: never[]) => unknown
```

Constraint type for functions that can be throttled or debounced.

## Notes

- Both `throttle` and `debounce` are synchronous wrappers returning `void`.
- `throttle` is leading-edge only (no trailing call). `debounce` is trailing-edge only.

## License

MIT
