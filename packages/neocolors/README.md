<details>
<summary>Quick navigation 🎨</summary>

- [Installation](#installation)
- [Quick usage](#quick-usage)
- [API](#api)
  - [Class: Neocolors](#class-neocolors)
  - [Utilities](#utilities)
- [Methods & Signatures](#methods--signatures)
- [Exhaustive Types (from `types.d.ts`)](#exhaustive-types-from-typesdts)
- [NO_COLOR & Runtime Behavior](#no_color--runtime-behavior)
- [Notes & Recommendations](#notes--recommendations)
- [Contributing](#contributing)
- [License](#license)

</details>

# Neocolors ✨

Tiny, zero-dependency helpers for applying ANSI colors and text modifiers to strings. Includes a chainable `Neocolors` class, truecolor (hex) support, and runtime controls for enabling/disabling color output.

<a id="installation"></a>
## 📦 Installation

```bash
# npm
npm install @useful-libs/meocolors

# pnpm
pnpm add @useful-libs/meocolors

# yarn
yarn add @useful-libs/meocolors
```

> [!NOTE]
> The package.json in this repository currently lists the name `@useful-libs/meocolors` (typo). Verify the package name before publishing or installing.

<a id="quick-usage"></a>
## 🚀 Quick usage

```js
import { Neocolors, setColorEnabled } from '@useful-libs/meocolors'

const c = new Neocolors('hello').red().bold()
console.log(c.toString())

setColorEnabled(false)
console.log(new Neocolors('plain').red().toString()) // => 'plain'

setColorEnabled(null) // clear override and use automatic detection
```

<a id="api"></a>
## 📚 API

Public exports:
- `Neocolors` — chainable class wrapper for strings.
- `enabled` — exported boolean snapshot (kept for backward compatibility).
- `colorize(text: string, code: AnsiCode): string`
- `colorizeAnsi(text: string, code: AnsiCode): string`
- `hexToRgb(hex: HexColor): [number, number, number]`
- `colorizeHex(text: string, hex: HexColor, bg?: boolean): string`
- `setColorEnabled(value: boolean | null): void` — programmatic override (true = force on, false = force off, null = auto).
- `isColorEnabled(): boolean` — current effective color enabled state.

<a id="class-neocolors"></a>
### Class: `Neocolors`

Constructor
```ts
new Neocolors(value: string)
```

Purpose: Wraps a string and provides chainable style methods. All chainable style methods return a new `Neocolors` instance (immutable style).

Representative usage:
```js
new Neocolors('OK').green().bold().toString()
new Neocolors('Image').hex('#ff8800').toString()
new Neocolors('BG').hexBg('#002244').toString()
```

<a id="utilities"></a>
### Utilities

- `colorize(text, code)` — low-level ANSI wrapping using an open/close code pair.
- `colorizeAnsi(text, code)` — helper used internally to apply named ANSI codes.
- `colorizeHex(text, hex, bg?)` — apply 24-bit truecolor sequences (foreground or background).
- `hexToRgb(hex)` — converts `#rrggbb` to `[r, g, b]`.

<a id="methods--signatures"></a>
## 🧾 Methods & Signatures

Class methods (representative) — all return `Neocolors` unless noted:

| Method | Parameters | Returns | Description |
|---|---:|---:|---|
| `constructor` | `value: string` | `Neocolors` | Create wrapper for `value`. |
| `toString()` | — | `string` | Returns final string (ANSI codes applied if enabled). |
| Foreground color methods | — | `Neocolors` | `black()`, `red()`, `green()`, `yellow()`, `blue()`, `magenta()`, `cyan()`, `white()` |
| Bright foregrounds | — | `Neocolors` | `blackBright()`, `redBright()`, `greenBright()`, `yellowBright()`, `blueBright()`, `magentaBright()`, `cyanBright()`, `whiteBright()` |
| Background methods | — | `Neocolors` | `bgBlack()`, `bgRed()`, `bgGreen()`, `bgBlue()`, `bgYellow()`, `bgMagenta()`, `bgCyan()`, `bgWhite()` |
| Bright backgrounds | — | `Neocolors` | `bgBlackBright()`, `bgRedBright()`, `bgGreenBright()`, `bgBlueBright()`, `bgYellowBright()`, `bgMagentaBright()`, `bgCyanBright()`, `bgWhiteBright()` |
| Modifiers | — | `Neocolors` | `bold()`, `dim()`, `italic()`, `underline()`, `strikethrough()`, `hidden()`, `inverse()`, `blink()` |
| `custom` | `code: AnsiCode` | `Neocolors` | Apply custom ANSI open/close pair. |
| `color(name)` | `name: ColorName` | `Neocolors` | Apply color by name from ANSI table. |
| `bg(name)` | `name: ColorName` | `Neocolors` | Apply background by name. |
| `hex(color)` | `color: HexColor` | `Neocolors` | Apply truecolor foreground. |
| `hexBg(color)` | `color: HexColor` | `Neocolors` | Apply truecolor background. |

Utilities:

| Export | Signature | Returns | Description |
|---|---|---:|---|
| `colorize` | `(text: string, code: AnsiCode)` | `string` | Apply open/close ANSI pair (respects enablement). |
| `colorizeAnsi` | `(text: string, code: AnsiCode)` | `string` | Alias used internally for named colors. |
| `colorizeHex` | `(text: string, hex: HexColor, bg?: boolean)` | `string` | Apply 24-bit (truecolor) ANSI wrap. |
| `hexToRgb` | `(hex: HexColor)` | `[number, number, number]` | Convert hex to RGB tuple. |
| `setColorEnabled` | `(value: boolean | null)` | `void` | Force enable/disable or `null` for auto detect. |
| `isColorEnabled` | `()` | `boolean` | Returns effective enabled state. |
| `enabled` | `boolean` | snapshot | Backwards-compatible exported snapshot (may be maintained for legacy users). |

<a id="exhaustive-types-from-typesdts"></a>
## 🧾 Exhaustive Types (from `src/types.d.ts`)

This library ships TypeScript declarations. Below are the main type definitions and the lists of named styles as declared.

Type primitives:

- `type AnsiCode = readonly [open: number, close: number]`
- `type HexColor = \`#${string}${string}${string}${string}${string}${string}\`` (e.g. `#ff00aa`)
- `type ColorName = Keyof<typeof ANSI>`

Named style groups (as declared):

Foreground colors (dark)
- `black`, `blue`, `cyan`, `gray`, `grey`, `green`, `magenta`, `red`, `white`, `yellow`

Foreground bright variants
- `blackBright`, `blueBright`, `cyanBright`, `greenBright`, `magentaBright`, `redBright`, `whiteBright`, `yellowBright`

Background colors (dark)
- `bgBlack`, `bgBlue`, `bgCyan`, `bgGray`, `bgGrey`, `bgGreen`, `bgMagenta`, `bgRed`, `bgWhite`, `bgYellow`

Background bright variants
- `bgBlackBright`, `bgBlueBright`, `bgCyanBright`, `bgGreenBright`, `bgMagentaBright`, `bgRedBright`, `bgWhiteBright`, `bgYellowBright`

Modifiers
- `blink`, `bold`, `dim`, `doubleunderline`, `framed`, `hidden`, `inverse`, `italic`, `overlined`, `reset`, `strikethrough`, `underline`

The exported `ANSI` table maps these names to their `[open, close]` numeric code pairs, for example:
- `bold: [1,22]`
- `red: [31,39]`
- `bgBlue: [44,49]`
- etc.

Interface: `NeocolorsImpl` (excerpt)
- `readonly raw: string`
- Chainable style methods that return `NeocolorsImpl` for all colors and modifiers.
- `custom(code: AnsiCode): NeocolorsImpl`
- `color(name: ColorName): NeocolorsImpl`
- `bg(name: ColorName): NeocolorsImpl`
- `hex(color: HexColor): NeocolorsImpl`
- `hexBg(color: HexColor): NeocolorsImpl`
- `toString(): string`

> [!NOTE]
> For exact TypeScript signatures and the complete `ANSI` mapping consult `src/types.d.ts` which is distributed with the package.

<a id="no_color--runtime-behavior"></a>
## 🌐 NO_COLOR & Runtime Behavior

Behavior:
- The library respects the `NO_COLOR` environment variable (Node/Bun/Deno) at runtime detection. When `process.env.NO_COLOR` is present the library will suppress ANSI output.
- In browsers the library checks `window.matchMedia('(forced-colors: active)')` to prefer accessibility settings.
- Programmatic override: `setColorEnabled(true|false|null)`:
  - `true` — force colors on
  - `false` — force colors off
  - `null` — clear override and use automatic detection

> [!CAUTION]
> If tests or other code mutate `process.env.NO_COLOR`, ensure tests clean up the environment variable after the test to avoid cross-test side effects. Alternatively use `setColorEnabled(false)` and `setColorEnabled(null)` to control behavior without touching environment variables.

<a id="notes--recommendations"></a>
## 📝 Notes & Recommendations

> [!TIP]
> Chain styles freely. Each style returns a new `Neocolors` instance, so chains are immutable and safe to reuse.

> [!WARNING]
> `Neocolors` returns raw strings — terminals or sinks that do not support ANSI will display escape sequences if colors are not disabled. Prefer disabling colors for logs or non-terminal outputs.

> [!NOTE]
> For complex color formatting in UIs or frameworks that render HTML, prefer CSS-based styling rather than ANSI sequences.

Performance:
- The implementation uses simple string concatenation for ANSI wrapping. For extremely hot paths consider minimizing re-wrapping or caching formatted results.

<a id="contributing"></a>
## 🤝 Contributing

Contributions welcome:
- Add new named styles or correct ANSI code pairs if needed.
- Add tests for hex/truecolor behavior and NO_COLOR handling.
- If you add public API changes, update `src/types.d.ts` and this README.

When opening a PR:
1. Keep changes focused.
2. Add tests for behavior changes.
3. Update README examples if public behavior or method names change.

<a id="license"></a>
## 📄 License

MIT