# @useful-libs/cookie

Tiny cookie parser and serializer (unsigned). Zero dependencies.

## Install

```bash
npm install @useful-libs/cookie
pnpm add @useful-libs/cookie
```

## Usage

```ts
import { parse, serialize } from '@useful-libs/cookie'

parse('a=1; b=2') // { a: '1', b: '2' }
serialize('id', '7', { maxAge: 3600, path: '/' })
// 'id=7; Max-Age=3600; Path=/'
```

## API

### `parse(header: string): Record<string, string>`

Parses a `Cookie` header. Segments without `=` are skipped, the first duplicate wins, values are percent-decoded with raw fallback on malformed input.

### `serialize(name: string, value: string, options?: CookieOptions): string`

Builds a `Set-Cookie` value with percent-encoded value. `SameSite=None` forces `Secure`.

### `CookieOptions`

| Property | Type | Description |
|---|---|---|
| `maxAge` | `number` | Lifetime in seconds (floored). |
| `expires` | `Date` | Absolute expiry date (UTC). |
| `path` | `string` | Cookie path. |
| `domain` | `string` | Cookie domain. |
| `sameSite` | `'Strict' \| 'Lax' \| 'None'` | `SameSite` policy. |
| `secure` | `boolean` | Adds `Secure`. |
| `httpOnly` | `boolean` | Adds `HttpOnly`. |

## License

MIT
