# @useful-libs/regex-builder

Tiny composable builder for readable regular expressions. Chain units and quantifiers; quantifiers wrap composite parts in `(?:…)` so the meaning stays correct. Produces a standard `RegExp`. Zero dependencies.

## Install

```bash
npm install @useful-libs/regex-builder
pnpm add @useful-libs/regex-builder
```

## Usage

```ts
import { regex } from '@useful-libs/regex-builder'

const pattern = regex().start().oneOf('user', 'admin').literal('-').digits().range(3, 6).end()

pattern.source // '^(?:user|admin)-\\d{3,6}$'
pattern.build().test('user-123') // true
```

## API

| Method                                                        | Description                                                          |
| ------------------------------------------------------------- | -------------------------------------------------------------------- |
| `regex()`                                                     | Starts a new `RegexBuilder` chain.                                   |
| `start()` / `end()`                                           | Anchors `^` / `$`.                                                   |
| `literal(text)`                                               | Escaped text.                                                        |
| `raw(pattern)`                                                | Unescaped passthrough.                                               |
| `digits()` / `word()` / `whitespace()`                        | `\d` / `\w` / `\s`.                                                  |
| `group(inner)`                                                | Non-capturing `(?:…)` from a builder or raw pattern.                 |
| `capture(inner, name?)`                                       | Capturing `(…)` or named `(?<name>…)`.                               |
| `oneOf(...choices)`                                           | Alternation `(?:a\|b)` from builders or raw patterns.                |
| `exactly(n)` / `atLeast(n)` / `atMost(n)` / `range(min, max)` | `{n}` / `{n,}` / `{0,n}` / `{min,max}` (`RangeError` on bad counts). |
| `optional()` / `oneOrMore()` / `zeroOrMore()`                 | `?` / `+` / `*`.                                                     |
| `source`                                                      | Pattern built so far.                                                |
| `build(flags?)`                                               | Compiles `new RegExp(source, flags)`.                                |

## License

MIT
