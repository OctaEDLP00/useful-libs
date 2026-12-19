# @useful-libs/option

Tiny Option/Maybe monad (`Some`/`None`) for nullable values — an alternative to `null`/`undefined` that forces explicit handling. Zero dependencies.

## Install

```bash
npm install @useful-libs/option
pnpm add @useful-libs/option
```

## Usage

```ts
import { fromNullable, andThen, unwrapOr } from '@useful-libs/option'

const half = (n: number) => (n % 2 === 0 ? some(n / 2) : none())
unwrapOr(andThen(fromNullable(input), half), 0)
```

## API

| Export | Signature | Description |
|---|---|---|
| `some` | `<T>(value: T) => Some<T>` | Wraps a present value. |
| `none` | `() => None` | Builds the absent value. |
| `isSome` / `isNone` | `(option) => option is Some<T> / None` | Type-guard discriminators. |
| `unwrap` | `(option) => T` | Value of `Some`; throws on `None`. |
| `unwrapOr` | `(option, fallback: T) => T` | Value of `Some`, fallback for `None`. |
| `map` | `(option, fn)` | Transforms `Some`, passing `None` through. |
| `andThen` | `(option, fn: (value) => Option) => Option` | Chains, short-circuiting on `None`. |
| `fromNullable` | `(value) => Option<NonNullable<T>>` | `Some` for defined, `None` for `null`/`undefined`. |
| `Option` / `Some` / `None` | types | `{ some: true; value: T } \| { some: false }`. |

## License

MIT
