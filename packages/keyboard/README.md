# @useful-libs/keyboard

Tiny keyboard shortcut utility with cross-platform `Mod` handling. Zero dependencies, no DOM lib required (works against a structural event/target surface).

## Install

```bash
npm install @useful-libs/keyboard
pnpm add @useful-libs/keyboard
```

## Usage

```ts
import { createKeyboard } from '@useful-libs/keyboard'

const keyboard = createKeyboard()
keyboard.on('Mod+Shift+K', () => console.log('palette'))
keyboard.on('Escape', () => console.log('close'))
```

`Mod` resolves to `Meta` on macOS, `Ctrl` elsewhere (overridable with `isMac`). Matching is exact on modifiers and case-insensitive on keys; `preventDefault` runs on match by default.

## API

| Export | Signature | Description |
|---|---|---|
| `createKeyboard` | `(options?: KeyboardOptions) => Keyboard` | Registry on `target` (`globalThis` by default). |
| `on` | `(combo, handler) => () => void` | Registers, returns unsubscribe. |
| `off` | `(combo, handler?) => void` | Removes one handler or the whole combo. |
| `destroy` | `() => void` | Clears handlers and detaches. |
| `parseShortcut` | `(combo: string) => ParsedShortcut` | Parses `Ctrl+Shift+K` style combos (`Space` = `' '`; `Mod` excluded — throws). |
| `matchShortcut` | `(event, shortcut) => boolean` | Exact-modifier, case-insensitive-key test. |

### Types

`ShortcutEvent` (structural `key`/`ctrlKey`/`shiftKey`/`altKey`/`metaKey`/`preventDefault` — real `KeyboardEvent` fits), `ParsedShortcut`, `KeyboardTarget`, `KeyboardOptions` (`target?`, `isMac?`, `preventDefault?` default `true`), `ShortcutHandler`, `Keyboard`.

## License

MIT
