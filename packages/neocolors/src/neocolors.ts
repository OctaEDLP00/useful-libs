import { ANSI } from './types.js'

let colorEnabledOverride: boolean | null = null
let currentEnabled = isColorEnabled()

/**
 * Checks whether ANSI color output is enabled based on environment, NO_COLOR, and forced-colors.
 * @returns `true` when colors should be emitted.
 */
function isColorEnabled(): boolean {
  if (colorEnabledOverride !== null) return colorEnabledOverride

  if (typeof process !== 'undefined' && process?.env?.NO_COLOR) {
    return false
  }

  if (typeof window !== 'undefined' && 'matchMedia' in window) {
    if (window.matchMedia('(forced-colors: active)').matches) {
      return false
    }
  }

  return true
}

/**
 * Enables truecolor output when `COLORTERM` is `truecolor`/`24bit`.
 */
function getColorTerm(): void {
  const term = typeof process !== 'undefined' ? process.env.COLORTERM : undefined
  if (!term) return
  if (term === 'truecolor' || term === '24bit') {
    colorEnabledOverride = true
  }
}

/**
 * Overrides the global color-enabled state. Pass null to reset to auto-detection.
 * @param value - `true`/`false` to force, `null` to reset to auto-detection.
 */
function setColorEnabled(value: boolean | null): void {
  colorEnabledOverride = value
  currentEnabled = isColorEnabled()
}

/** Snapshot of the enabled flag at import time (kept for backward compatibility). */
const enabled = isColorEnabled()

/**
 * Wraps text with ANSI color codes using the given open/close codes.
 * @param text - Text to style.
 * @param code - `[open, close]` ANSI code pair.
 * @returns Styled text, or raw text when colors are disabled.
 */
function colorize(text: string, [open, close]: AnsiCode): string {
  if (!isColorEnabled()) return text
  return `\u001b[${open}m${text}\u001b[${close}m`
}

/**
 * Alias for {@link colorize}; wraps text with ANSI color codes.
 * @param text - Text to style.
 * @param code - `[open, close]` ANSI code pair.
 * @returns Styled text, or raw text when colors are disabled.
 */
function colorizeAnsi(text: string, [open, close]: AnsiCode): string {
  if (!isColorEnabled()) return text
  return `\u001b[${open}m${text}\u001b[${close}m`
}

/**
 * Converts a hex color string to an RGB tuple.
 * @param hex - Hex color like `'#ff00aa'`.
 * @returns `[r, g, b]` channels (0-255).
 */
function hexToRgb(hex: HexColor): [number, number, number] {
  const clean = hex.slice(1)
  if (clean.length !== 6) throw new Error('Invalid hex color')

  const num = parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

/**
 * Wraps text with a truecolor ANSI escape sequence using a hex color.
 * @param text - Text to style.
 * @param hex - Hex color like `'#ff00aa'`.
 * @param bg - When `true`, styles the background. Defaults to `false`.
 * @returns Styled text, or raw text when colors are disabled.
 */
function colorizeHex(text: string, hex: HexColor, bg = false): string {
  if (!isColorEnabled()) return text
  const [r, g, b] = hexToRgb(hex)
  const base = bg ? 48 : 38
  return `\u001b[${base};2;${r};${g};${b}m${text}\u001b[0m`
}

/**
 * Fluent API for applying ANSI colors, modifiers, and hex colors to a text string.
 *
 * Methods return `this` for chaining. The object auto-coerces to string via
 * `Symbol.toPrimitive` (no `.toString()` needed). Color methods override
 * previous colors of the same type; modifiers accumulate.
 *
 * @example
 * ```ts
 * // Chain styles — auto-coerces in string context
 * console.log(new Neocolors('hello').red().bold())
 *
 * // Later colors override earlier ones of the same type
 * new Neocolors('hello').red().white()  // white wins
 *
 * // Use in template literals
 * const msg = `Status: ${new Neocolors('OK').green()}`
 * ```
 */
class Neocolors implements NeocolorsImpl {
  /** Original unstyled text. */
  readonly raw: string
  private _fg: ColorName | null = null
  private _bg: string | null = null
  private _modifiers: Set<string> = new Set()
  private _hexFg: HexColor | null = null
  private _hexBg: HexColor | null = null
  private _customCodes: Array<AnsiCode> = []

  /** @param value - The text to style. */
  constructor(value: string) {
    this.raw = value
  }

  private setFg(name: ColorName): this {
    this._fg = name
    this._hexFg = null
    return this
  }

  private setBg(name: string): this {
    this._bg = name
    this._hexBg = null
    return this
  }

  private addModifier(name: string): this {
    this._modifiers.add(name)
    return this
  }

  /** Sets a bright background color, replacing the previous background. */
  bgBlackBright(): this {
    return this.setBg('bgBlackBright')
  }
  /** Sets a bright background color, replacing the previous background. */
  bgBlueBright(): this {
    return this.setBg('bgBlueBright')
  }
  /** Sets a bright background color, replacing the previous background. */
  bgCyanBright(): this {
    return this.setBg('bgCyanBright')
  }
  /** Sets a bright background color, replacing the previous background. */
  bgGreenBright(): this {
    return this.setBg('bgGreenBright')
  }
  /** Sets a bright background color, replacing the previous background. */
  bgMagentaBright(): this {
    return this.setBg('bgMagentaBright')
  }
  /** Sets a bright background color, replacing the previous background. */
  bgRedBright(): this {
    return this.setBg('bgRedBright')
  }
  /** Sets a bright background color, replacing the previous background. */
  bgWhiteBright(): this {
    return this.setBg('bgWhiteBright')
  }
  /** Sets a bright background color, replacing the previous background. */
  bgYellowBright(): this {
    return this.setBg('bgYellowBright')
  }

  /** Sets a background color, replacing the previous background. */
  bgBlack(): this {
    return this.setBg('bgBlack')
  }
  /** Sets a background color, replacing the previous background. */
  bgBlue(): this {
    return this.setBg('bgBlue')
  }
  /** Sets a background color, replacing the previous background. */
  bgCyan(): this {
    return this.setBg('bgCyan')
  }
  /** Sets a background color, replacing the previous background. */
  bgGray(): this {
    return this.setBg('bgGray')
  }
  /** Sets a background color, replacing the previous background. */
  bgGrey(): this {
    return this.setBg('bgGrey')
  }
  /** Sets a background color, replacing the previous background. */
  bgGreen(): this {
    return this.setBg('bgGreen')
  }
  /** Sets a background color, replacing the previous background. */
  bgMagenta(): this {
    return this.setBg('bgMagenta')
  }
  /** Sets a background color, replacing the previous background. */
  bgRed(): this {
    return this.setBg('bgRed')
  }
  /** Sets a background color, replacing the previous background. */
  bgWhite(): this {
    return this.setBg('bgWhite')
  }
  /** Sets a background color, replacing the previous background. */
  bgYellow(): this {
    return this.setBg('bgYellow')
  }

  /** Sets a bright foreground color, replacing the previous foreground. */
  blackBright(): this {
    return this.setFg('blackBright')
  }
  /** Sets a bright foreground color, replacing the previous foreground. */
  blueBright(): this {
    return this.setFg('blueBright')
  }
  /** Sets a bright foreground color, replacing the previous foreground. */
  cyanBright(): this {
    return this.setFg('cyanBright')
  }
  /** Sets a bright foreground color, replacing the previous foreground. */
  greenBright(): this {
    return this.setFg('greenBright')
  }
  /** Sets a bright foreground color, replacing the previous foreground. */
  magentaBright(): this {
    return this.setFg('magentaBright')
  }
  /** Sets a bright foreground color, replacing the previous foreground. */
  redBright(): this {
    return this.setFg('redBright')
  }
  /** Sets a bright foreground color, replacing the previous foreground. */
  whiteBright(): this {
    return this.setFg('whiteBright')
  }
  /** Sets a bright foreground color, replacing the previous foreground. */
  yellowBright(): this {
    return this.setFg('yellowBright')
  }

  /** Sets a foreground color, replacing the previous foreground. */
  black(): this {
    return this.setFg('black')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  blue(): this {
    return this.setFg('blue')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  cyan(): this {
    return this.setFg('cyan')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  gray(): this {
    return this.setFg('gray')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  grey(): this {
    return this.setFg('grey')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  green(): this {
    return this.setFg('green')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  magenta(): this {
    return this.setFg('magenta')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  red(): this {
    return this.setFg('red')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  white(): this {
    return this.setFg('white')
  }
  /** Sets a foreground color, replacing the previous foreground. */
  yellow(): this {
    return this.setFg('yellow')
  }

  /** Adds the blink modifier. */
  blink(): this {
    return this.addModifier('blink')
  }
  /** Adds the bold modifier. */
  bold(): this {
    return this.addModifier('bold')
  }
  /** Adds the dim modifier. */
  dim(): this {
    return this.addModifier('dim')
  }
  /** Adds the double-underline modifier. */
  doubleunderline(): this {
    return this.addModifier('doubleunderline')
  }
  /** Adds the framed modifier. */
  framed(): this {
    return this.addModifier('framed')
  }
  /** Adds the hidden modifier. */
  hidden(): this {
    return this.addModifier('hidden')
  }
  /** Adds the inverse modifier. */
  inverse(): this {
    return this.addModifier('inverse')
  }
  /** Adds the italic modifier. */
  italic(): this {
    return this.addModifier('italic')
  }
  /** Adds the overlined modifier. */
  overlined(): this {
    return this.addModifier('overlined')
  }
  /** Adds the reset modifier. */
  reset(): this {
    return this.addModifier('reset')
  }
  /** Adds the strikethrough modifier. */
  strikethrough(): this {
    return this.addModifier('strikethrough')
  }
  /** Adds the underline modifier. */
  underline(): this {
    return this.addModifier('underline')
  }

  /**
   * Applies a raw ANSI code pair.
   * @param code - `[open, close]` ANSI code pair.
   * @returns This instance for chaining.
   */
  custom(code: AnsiCode): this {
    this._customCodes.push(code)
    return this
  }

  /**
   * Sets the foreground color by {@link ANSI} key name, replacing the previous foreground.
   * @param name - Color name.
   * @returns This instance for chaining.
   */
  color(name: ColorName): this {
    return this.setFg(name)
  }

  /**
   * Sets the background color by {@link ANSI} key name, replacing the previous background.
   * @param name - Color name.
   * @returns This instance for chaining.
   */
  bg(name: ColorName): this {
    return this.setBg(name)
  }

  /**
   * Sets a truecolor foreground, replacing the previous foreground.
   * @param color - Hex color like `'#ff00aa'`.
   * @returns This instance for chaining.
   */
  hex(color: HexColor): this {
    this._hexFg = color
    this._fg = null
    return this
  }

  /**
   * Sets a truecolor background, replacing the previous background.
   * @param color - Hex color like `'#ff00aa'`.
   * @returns This instance for chaining.
   */
  hexBg(color: HexColor): this {
    this._hexBg = color
    this._bg = null
    return this
  }

  /**
   * Renders the styled string.
   * @returns Styled text, or raw text when colors are disabled.
   */
  toString(): string {
    if (!isColorEnabled()) return this.raw

    let result = this.raw

    // Apply foreground color (named takes precedence, hex overrides)
    if (this._hexFg) {
      result = colorizeHex(result, this._hexFg)
    } else if (this._fg) {
      result = colorize(result, ANSI[this._fg])
    }

    // Apply background color
    if (this._hexBg) {
      result = colorizeHex(result, this._hexBg, true)
    } else if (this._bg) {
      result = colorize(result, ANSI[this._bg as ColorName])
    }

    // Apply modifiers
    this._modifiers.forEach(mod => {
      result = colorize(result, ANSI[mod as ColorName])
    })

    // Apply custom codes
    this._customCodes.forEach(code => {
      result = colorize(result, code)
    })

    return result
  }

  /** Auto-coerce to string in template literals and string contexts. */
  [Symbol.toPrimitive](hint: string): string {
    void hint
    return this.toString()
  }
}

export {
  Neocolors,
  enabled,
  currentEnabled,
  colorize,
  colorizeAnsi,
  colorizeHex,
  hexToRgb,
  setColorEnabled,
  isColorEnabled,
  getColorTerm,
}
export default {
  Neocolors,
  enabled,
  colorize,
  colorizeAnsi,
  colorizeHex,
  hexToRgb,
  setColorEnabled,
  isColorEnabled,
  getColorTerm,
}
