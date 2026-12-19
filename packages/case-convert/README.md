# @useful-libs/case-convert

Tiny utilities to convert strings between `camelCase`, `PascalCase`, `snake_case`, `kebab-case` and `CONSTANT_CASE`.

## Install

```bash
npm install @useful-libs/case-convert
pnpm add @useful-libs/case-convert
```

## Usage

```ts
import { toCamel, toSnake, convertCase } from '@useful-libs/case-convert'

toCamel('foo-bar_baz qux') // 'fooBarBazQux'
toSnake('FooBar') // 'foo_bar'
convertCase('foo bar', 'kebab') // 'foo-bar'
```

## API

| Function | Signature | Description |
|---|---|---|
| `toCamel` | `(text: string): string` | Converts to `camelCase`. |
| `toPascal` | `(text: string): string` | Converts to `PascalCase`. |
| `toSnake` | `(text: string): string` | Converts to `snake_case`. |
| `toKebab` | `(text: string): string` | Converts to `kebab-case`. |
| `toConstant` | `(text: string): string` | Converts to `CONSTANT_CASE`. |
| `convertCase` | `(text: string, style: CaseStyle): string` | Converts to the given style. |

Word boundaries are detected across separators (`-`, `_`, spaces) and camel humps, including acronyms (`HTMLParser` → `htmlParser`).

### `CaseStyle`

`'camel' | 'pascal' | 'snake' | 'kebab' | 'constant'`

## License

MIT
