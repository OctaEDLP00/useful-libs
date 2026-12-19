# @useful-libs/result

Tiny Rust-style `Result` (`Ok`/`Err`) type as an alternative to throwing. Zero dependencies.

## Install

```bash
npm install @useful-libs/result
pnpm add @useful-libs/result
```

## Usage

```ts
import { ok, err, unwrap, andThen, fromThrowable } from '@useful-libs/result'

const half = (n: number) => (n % 2 === 0 ? ok(n / 2) : err('odd'))
unwrap(andThen(ok(4), half)) // 2

fromThrowable(() => JSON.parse('nope')) // err(SyntaxError)
```

## API

| Export | Signature | Description |
|---|---|---|
| `ok` | `<T>(value: T) => Ok<T>` | Wraps a success value. |
| `err` | `<E>(error: E) => Err<E>` | Wraps a failure (any type). |
| `isOk` / `isErr` | `(result) => result is Ok<T> / Err<E>` | Type-guard discriminators. |
| `unwrap` | `(result) => T` | Value of `Ok`; throws the stored error of `Err`. |
| `unwrapOr` | `(result, fallback: T) => T` | Value of `Ok`, fallback for `Err`. |
| `map` / `mapErr` | `(result, fn)` | Transforms `Ok` value / `Err` error, passing the other side through. |
| `andThen` | `(result, fn: (value) => Result) => Result` | Chains, short-circuiting on `Err`. |
| `fromThrowable` | `(fn, ...args) => Result<T, unknown>` | Captures throws as `Err`. |
| `Result` / `Ok` / `Err` | types | `{ ok: true; value: T } \| { ok: false; error: E }` (default `E = Error`). |

## License

MIT
