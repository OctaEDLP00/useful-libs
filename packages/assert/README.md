# @useful-libs/assert

Tiny assertion helpers with descriptive messages for tests and runtime checks. Assertion functions narrow types on success.

## Install

```bash
npm install @useful-libs/assert
pnpm add @useful-libs/assert
```

## Usage

```ts
import { assert, assertDefined } from '@useful-libs/assert'

assert(user != null, 'user must exist')
const name = assertDefined(process.env.NAME) // string, throws when missing
```

## API

| Export | Signature | Description |
|---|---|---|
| `assert` | `(condition: unknown, message?: string) => asserts condition` | Throws `AssertionError` when falsy. Default message `'Assertion failed'`. |
| `assertDefined` | `<T>(value: T, message?: string) => asserts value is NonNullable<T>` | Throws when `null`/`undefined`. Default message `'Expected a defined value'`. |
| `AssertionError` | `class extends Error` | Thrown on failed assertions (`name: 'AssertionError'`). |

## License

MIT
