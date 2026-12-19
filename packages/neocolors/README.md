# @useful-libs/neocolors

Lightweight ANSI color helpers with truecolor (hex) support.

## Install

```bash
npm install @useful-libs/neocolors
pnpm add @useful-libs/neocolors
```

## Usage

```ts
import { Neocolors, setColorEnabled } from '@useful-libs/neocolors'

// Chain styles — auto-coerces to string (no .toString() needed)
console.log(new Neocolors('hello').red().bold())
console.log(new Neocolors('hello').bgBlue().white().bold())

// Later colors override earlier colors of the same type
new Neocolors('hello').red().white()   // white wins (not red)

// Use in template literals directly
const msg = `Status: ${new Neocolors('OK').green()}`

// Toggle colors
setColorEnabled(false)
new Neocolors('plain').red()  // => 'plain' (no ANSI codes)

setColorEnabled(null)  // auto-detect
```

## API

- `new Neocolors(text: string)` — chainable style wrapper (`raw` holds the original text)
- `.red()`, `.green()`, `.blue()`, `.cyan()`, `.magenta()`, `.yellow()`, `.white()`, `.black()`, `.gray()` / `.grey()` — foreground colors (and `*Bright` variants: `.redBright()`, etc.)
- `.bgRed()`, `.bgBlue()`, etc. — background colors, incl. `.bgGray()` / `.bgGrey()` and `*Bright` variants (later bg overrides earlier bg)
- `.bold()`, `.italic()`, `.underline()`, `.doubleunderline()`, `.dim()`, `.strikethrough()`, `.blink()`, `.inverse()`, `.hidden()`, `.framed()`, `.overlined()`, `.reset()` — modifiers (accumulate)
- `.hex('#rrggbb')` — truecolor foreground (overrides previous fg)
- `.hexBg('#rrggbb')` — truecolor background (overrides previous bg)
- `.custom([open, close])` — raw ANSI code pair
- `.color(name)` / `.bg(name)` — apply by ANSI table key name (`ColorName`)
- `toString()` — explicit conversion to string (optional; auto-coerces via `Symbol.toPrimitive`)

### Utilities

| Export | Signature | Description |
|---|---|---|
| `colorize` | `colorize(text: string, [open, close]: AnsiCode): string` | Low-level ANSI wrapping |
| `colorizeAnsi` | `colorizeAnsi(text: string, [open, close]: AnsiCode): string` | Alias for `colorize` |
| `colorizeHex` | `colorizeHex(text: string, hex: HexColor, bg?: boolean): string` | Low-level truecolor wrapping |
| `hexToRgb` | `hexToRgb(hex: HexColor): [number, number, number]` | `#rrggbb` → `[r, g, b]` (throws `Error('Invalid hex color')` unless 6 digits) |
| `setColorEnabled` | `setColorEnabled(value: boolean \| null): void` | Force on/off (`true`/`false`) or auto-detect (`null`) |
| `isColorEnabled` | `isColorEnabled(): boolean` | Current effective state |
| `getColorTerm` | `getColorTerm(): void` | Enables color when `COLORTERM` is `truecolor`/`24bit` |
| `enabled` | `boolean` | Enabled flag captured at import time (legacy) |
| `currentEnabled` | `boolean` | Enabled flag refreshed on each `setColorEnabled()` call |

Types: `ColorName` (`keyof typeof ANSI`), `HexColor` (`` `#${string}${string}${string}${string}${string}${string}` ``), `AnsiCode` (`readonly [open: number, close: number]`), `NeocolorsImpl`.

Respects `NO_COLOR` env var and `forced-colors` media query.

## License

MIT
