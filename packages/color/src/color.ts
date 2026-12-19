import type { HSL, RGB } from './types.js'

function clampChannel(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)))
}

/**
 * Parses `#rgb`/`#rrggbb` hex (hash optional) into channels.
 *
 * @param hex - Hex color string.
 * @throws {Error} On anything but 3 or 6 hex digits.
 * @example
 * ```ts
 * hexToRgb('#ff0000') // { r: 255, g: 0, b: 0 }
 * ```
 */
export function hexToRgb(hex: string): RGB {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex
  const full = clean.length === 3 ? [...clean].map(c => c + c).join('') : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) throw new Error(`Invalid hex color: ${hex}`)
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

/**
 * Serializes channels to lowercase `#rrggbb` (rounds + clamps).
 *
 * @param rgb - Channel values.
 * @example
 * ```ts
 * rgbToHex({ r: 255, g: 0, b: 0 }) // '#ff0000'
 * ```
 */
export function rgbToHex({ r, g, b }: RGB): string {
  const hex = (n: number): string => clampChannel(n).toString(16).padStart(2, '0')
  return `#${hex(r)}${hex(g)}${hex(b)}`
}

/**
 * Converts RGB channels to integer HSL.
 *
 * @param rgb - Channel values.
 * @example
 * ```ts
 * rgbToHsl({ r: 255, g: 0, b: 0 }) // { h: 0, s: 100, l: 50 }
 * ```
 */
export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h =
    max === rn ? ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60
    : max === gn ? ((bn - rn) / d + 2) * 60
    : ((rn - gn) / d + 4) * 60
  return { h: Math.round(h) % 360, s: Math.round(s * 100), l: Math.round(l * 100) }
}

/**
 * Converts HSL to RGB channels (hue wraps, s/l clamp).
 *
 * @param hsl - Hue/saturation/lightness.
 * @example
 * ```ts
 * hslToRgb({ h: 0, s: 100, l: 50 }) // { r: 255, g: 0, b: 0 }
 * ```
 */
export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = (((h % 360) + 360) % 360) / 360
  const sn = Math.min(100, Math.max(0, s)) / 100
  const ln = Math.min(100, Math.max(0, l)) / 100
  if (sn === 0) {
    const v = clampChannel(ln * 255)
    return { r: v, g: v, b: v }
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q
  const channel = (t: number): number => {
    const tc =
      t < 0 ? t + 1
      : t > 1 ? t - 1
      : t
    if (tc < 1 / 6) return p + (q - p) * 6 * tc
    if (tc < 1 / 2) return q
    if (tc < 2 / 3) return p + (q - p) * (2 / 3 - tc) * 6
    return p
  }
  return {
    r: clampChannel(channel(hn + 1 / 3) * 255),
    g: clampChannel(channel(hn) * 255),
    b: clampChannel(channel(hn - 1 / 3) * 255),
  }
}

/**
 * WCAG relative luminance (`0` black … `1` white).
 *
 * @param rgb - Channel values.
 */
export function luminance({ r, g, b }: RGB): number {
  const linear = (c: number): number => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/**
 * WCAG contrast ratio (`1` identical … `21` black on white).
 *
 * @param a - First color.
 * @param b - Second color.
 * @example
 * ```ts
 * contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }) // 21
 * ```
 */
export function contrastRatio(a: RGB, b: RGB): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
