/** Red/green/blue channels, `0`–`255`. */
interface RGB {
  r: number
  g: number
  b: number
}

/** Hue (`0`–`360`), saturation and lightness (`0`–`100`). */
interface HSL {
  h: number
  s: number
  l: number
}

export type { RGB, HSL }
