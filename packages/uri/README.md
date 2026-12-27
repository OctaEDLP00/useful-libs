# @useful-libs/uri

Chainable URL manipulation wrapper around the native `URL` API.

## Install

```bash
npm install @useful-libs/uri
pnpm add @useful-libs/uri
```

## Usage

```ts
import { URLManager } from '@useful-libs/uri'

const url = new URLManager('https://www.Example.com/PATH?utm_source=ad&id=123')
  .normalize()
  .clearTracking()
  .setParams({ lang: 'en', theme: 'dark' })
  .toString()
// https://example.com/path?id=123&lang=en&theme=dark
```

Throws `URLParserError` on invalid input:

```ts
import { URLManager, URLParserError } from '@useful-libs/uri'

try {
  new URLManager('not-a-url')
} catch (err) {
  if (err instanceof URLParserError) console.error(err.message)
}
```

## API

### `new URLManager(url: string | URL)`

Creates a manager around a native `URL`. Throws `URLParserError` when the
input cannot be parsed.

### Readers

| Method | Signature | Description |
| --- | --- | --- |
| `getProtocol` | `getProtocol(): string` | Protocol without `:` (`'https'`, `'http'`) |
| `getHostname` | `getHostname(): string` | Full hostname (`'sub.example.com'`) |
| `getPort` | `getPort(): string` | Port (`''` when default) |
| `getPath` | `getPath(): string` | Pathname (`'/user/42'`) |
| `getHash` | `getHash(replacer?: boolean): string` | Fragment with `#` by default; pass `true` to omit it (`''` when absent) |
| `getParams` | `getParams(): Record<string, string>` | All search params as a plain object |
| `getParam` | `getParam(key: string): string \| null` | Single param value or `null` |
| `getNumericParam` | `getNumericParam(key: string, defaultValue?: number): number` | Param parsed as `number`; `defaultValue` (default `0`) when missing/NaN |
| `getDomain` | `getDomain(): string` | Root domain (`sub.example.com` → `example.com`) |
| `toString` | `toString(): string` | Final URL as a string |

### Writers (chainable, return `this`)

| Method | Signature | Description |
| --- | --- | --- |
| `setParams` | `setParams(params: URLParams): this` | Set multiple params; `null`/`undefined` deletes the key |
| `toggleParam` | `toggleParam(key: string, value: string): this` | Delete when the current value matches, otherwise set |
| `removeParam` | `removeParam(key: string): this` | Delete a single param |
| `clearTracking` | `clearTracking(...trackings: string[]): this` | Remove built-in, registered and supplied tracking params |
| `normalize` | `normalize(options?: NormalizeOptions): this` | Lowercase (`lowercase: true`), remove `www.` (`removeWWW: true`), manage trailing slash (`trailingSlash: false`) |

`addTracking(tracking: string): void` registers a custom parameter name for
`clearTracking()` to remove.

```ts
new URLManager('https://example.com?a=1&b=2').setParams({ a: null }) // deletes `a`
new URLManager('https://example.com?view=grid').toggleParam('view', 'grid') // deletes `view`
new URLManager('https://WWW.Example.com/Path/').normalize() // https://example.com/path
new URLManager('https://example.com#section').getHash() // '#section'
new URLManager('https://example.com#section').getHash(true) // 'section'
new URLManager('https://example.com?ref=partner').clearTracking('ref') // removes `ref`
```

### Matchers

| Method | Signature | Description |
| --- | --- | --- |
| `isSecure` | `isSecure(): boolean` | `true` when protocol is `https:` |
| `isInternal` | `isInternal(baseDomain: string): boolean` | `true` when hostname equals or ends with `.${baseDomain}` |
| `matchPath` | `matchPath(pattern: string): MatchPathResult` | Match pathname against `/user/:id` patterns; returns `{ matches, params }` |
| `static joinPath` | `static joinPath(...segments: string[]): string` | Join path fragments without double slashes or a trailing slash |

```ts
new URLManager('https://blog.example.com').isInternal('example.com') // true
new URLManager('https://example.com/user/42').matchPath('/user/:id')
// { matches: true, params: { id: '42' } }
URLManager.joinPath('a/', '/b/') // 'a/b'
```

### Types

| Type | Definition | Description |
| --- | --- | --- |
| `URLParams` | `Record<string, string \| number \| boolean \| null \| undefined>` | Input for `setParams` |
| `NormalizeOptions` | `{ removeWWW?: boolean; trailingSlash?: boolean; lowercase?: boolean }` | Options for `normalize` |
| `MatchPathResult` | `{ readonly matches: boolean; readonly params: Record<string, string> }` | Return of `matchPath` |

### `URLParserError`

```ts
class URLParserError extends Error
```

Thrown by the `URLManager` constructor on invalid input. Import it to narrow
catch blocks.

## License

MIT
