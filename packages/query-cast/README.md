# @useful-libs/query-cast

Parse URL query parameters and cast them to native JavaScript types, and vice versa.

## Install

```bash
npm install @useful-libs/query-cast
```

```bash
pnpm add @useful-libs/query-cast
```

```bash
yarn add @useful-libs/query-cast
```

## Usage

### 1. Implicit automatic parsing

```ts
import { queryCast } from '@useful-libs/query-cast'

const params = queryCast('/search?q=react&limit=50&active=true&tags=js,ts')
// { q: 'react', limit: 50, active: true, tags: ['js', 'ts'] }
```

Accepts `string`, `URL` or `URLSearchParams`:

```ts
queryCast('https://example.com/?a=1&b=2')
queryCast(new URL('https://example.com/?a=1&b=2'))
queryCast(new URLSearchParams('a=1&b=2'))
```

### 2. Strict typing with generics

```ts
interface SearchQuery {
  q: string
  limit: number
  offset: number
}

const params = queryCast<SearchQuery>('/search?q=react&limit=50&offset=4')
// typeof params.limit -> "number"
```

### 3. Custom transformers using `schema`

```ts
const params = queryCast('/events?date=2026-08-17', {
  schema: {
    date: val => new Date(val as string),
  },
})
// { date: Date }
```

### 4. Default values

```ts
interface SearchQuery {
  a: number
  page: number
  limit: number
}

const params = queryCast<SearchQuery>('/?a=1', { defaults: { page: 1, limit: 10 } })
// { a: 1, page: 1, limit: 10 }
```

### 5. Reverse serialization (`stringify`)

```ts
import { stringify } from '@useful-libs/query-cast'

stringify({ q: 'react', limit: 50, tags: ['js', 'ts'] })
// => 'q=react&limit=50&tags=js%2Cts'

stringify({ a: undefined, b: 1 }, { skipUndefined: true })
// => 'b=1'
```

## API

### `queryCast<T>(input: string | URL | URLSearchParams, options?: QueryCastOptions<T>): T`

Parses the query string and casts values to native types. Repeated keys
(`?tag=a&tag=b`) become arrays. Fragments (`#...`) are stripped.

### `QueryCastOptions<T>`

| Option           | Type                                                       | Default | Description                                                                                    |
| ---------------- | ---------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `autoCast`       | `boolean`                                                  | `true`  | Cast strings to native types (`number`, `boolean`, `null`, `undefined`)                        |
| `schema`         | `{ [K in keyof T]?: (value: string \| string[]) => T[K] }` | —       | Per-key transformers (run before auto-casting)                                                 |
| `parseArrays`    | `boolean`                                                  | `true`  | Split comma-separated values into arrays                                                       |
| `arrayDelimiter` | `string`                                                   | `','`   | Delimiter used to split array values                                                           |
| `strictNumbers`  | `boolean`                                                  | `false` | Only plain decimals (`42`, `-3.5`) become numbers; leaves `1e5`, `0x10`, `Infinity` as strings |
| `defaults`       | `Partial<T>`                                               | —       | Default values for keys missing from the query                                                 |

### `stringify(params: Record<string, unknown>, options?: QueryStringifyOptions): string`

Serializes an object to a query string without a leading `?`. Arrays are
joined with `arrayDelimiter`. `Date` values serialize as ISO strings.

### `QueryStringifyOptions`

| Option           | Type      | Default | Description                                  |
| ---------------- | --------- | ------- | -------------------------------------------- |
| `arrayDelimiter` | `string`  | `','`   | Delimiter used to join array values          |
| `skipUndefined`  | `boolean` | `false` | Skip keys whose value is `undefined`         |
| `skipNull`       | `boolean` | `false` | Skip keys whose value is `null`              |
| `encode`         | `boolean` | `true`  | Encode keys/values with `encodeURIComponent` |

### `castPrimitive(value: string, strictNumbers?: boolean): unknown`

Casts a single string to its primitive (`true`/`false`, `null`, `undefined`,
numbers, otherwise the original string).

```ts
import { castPrimitive } from '@useful-libs/query-cast'

castPrimitive('42') // => 42
castPrimitive('true') // => true
castPrimitive('null') // => null
castPrimitive('hello') // => 'hello'
castPrimitive('1e5', true) // => '1e5' (strict mode)
```

## License

MIT
