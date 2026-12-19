# @useful-libs/color

Tiny color math: hex/RGB/HSL conversions and WCAG contrast. Zero dependencies. (For terminal output see `@useful-libs/neocolors`.)

## Install

```bash
npm install @useful-libs/color
pnpm add @useful-libs/color
```

## Usage

```ts
import { hexToRgb, rgbToHsl, contrastRatio } from '@useful-libs/color'

rgbToHsl(hexToRgb('#ff0000')) // { h: 0, s: 100, l: 50 }
contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }) // 21
```

## API

| Export | Signature | Description |
|---|---|---|
| `hexToRgb` | `(hex: string) => RGB` | `#rgb`/`#rrggbb` (hash optional); throws on invalid. |
| `rgbToHex` | `(rgb: RGB) => string` | Lowercase `#rrggbb` (rounds + clamps). |
| `rgbToHsl` | `(rgb: RGB) => HSL` | Integer HSL. |
| `hslToRgb` | `(hsl: HSL) => RGB` | Hue wraps, s/l clamp. |
| `luminance` | `(rgb: RGB) => number` | WCAG relative luminance (`0`…`1`). |
| `contrastRatio` | `(a: RGB, b: RGB) => number` | WCAG ratio (`1` identical … `21` black on white). |
| `RGB` / `HSL` | types | `{ r, g, b }` 0–255 · `{ h }` 0–360, `{ s, l }` 0–100. |

## License

MIT
