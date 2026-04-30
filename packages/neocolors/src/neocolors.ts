import { ANSI } from './types.js'

let colorEnabledOverride: boolean | null = null
let enabled = isColorEnabled()

function isColorEnabled(): boolean {
  // allow explicit override first
  if (colorEnabledOverride !== null) return colorEnabledOverride

  // 1. NO_COLOR standard (Node, Bun, Deno, browsers via env injection)
  if (typeof process !== 'undefined' && process?.env?.NO_COLOR) {
    return false
  }

  // 2. Browser: forced colors / accessibility
  if (typeof window !== 'undefined' && 'matchMedia' in window) {
    if (window.matchMedia('(forced-colors: active)').matches) {
      return false
    }
  }

  // 3. Default: enabled
  return true
}

function setColorEnabled(value: boolean | null) {
  // store override and keep exported `enabled` in sync for backward compatibility
  colorEnabledOverride = value
  enabled = isColorEnabled()
}

function colorize(text: string, [open, close]: AnsiCode): string {
  if (!isColorEnabled()) return text
  return `\u001b[${open}m${text}\u001b[${close}m`
}

function colorizeAnsi(text: string, [open, close]: AnsiCode): string {
  if (!isColorEnabled()) return text
  return `\u001b[${open}m${text}\u001b[${close}m`
}

function hexToRgb(hex: HexColor): [number, number, number] {
  const clean = hex.slice(1)
  if (clean.length !== 6) throw new Error('Invalid hex color')

  const num = parseInt(clean, 16)
  return [
    (num >> 16) & 255, // r
    (num >> 8) & 255, // g
    num & 255, // b
  ]
}

function colorizeHex(text: string, hex: HexColor, bg = false): string {
  if (!isColorEnabled()) return text
  const [r, g, b] = hexToRgb(hex)
  const base = bg ? 48 : 38
  return `\u001b[${base};2;${r};${g};${b}m${text}\u001b[0m`
}

class Neocolors implements NeocolorsImpl {
  readonly raw: string

  constructor(value: string) {
    this.raw = value
  }

  private wrap(value: string): Neocolors {
    return new Neocolors(value)
  }

  private apply(color: ColorName): Neocolors {
    return new Neocolors(colorize(this.raw, ANSI[color]))
  }

  bgBlackBright(): NeocolorsImpl {
    return this.apply('bgBlackBright')
  }

  bgBlueBright(): NeocolorsImpl {
    return this.apply('bgBlueBright')
  }

  bgCyanBright(): NeocolorsImpl {
    return this.apply('bgCyanBright')
  }

  bgGreenBright(): NeocolorsImpl {
    return this.apply('bgGreenBright')
  }

  bgMagentaBright(): NeocolorsImpl {
    return this.apply('bgMagentaBright')
  }

  bgRedBright(): NeocolorsImpl {
    return this.apply('bgRedBright')
  }

  bgWhiteBright(): NeocolorsImpl {
    return this.apply('bgWhiteBright')
  }

  bgYellowBright(): NeocolorsImpl {
    return this.apply('bgYellowBright')
  }

  bgBlack(): NeocolorsImpl {
    return this.apply('bgBlack')
  }

  bgBlue(): NeocolorsImpl {
    return this.apply('bgBlue')
  }

  bgCyan(): NeocolorsImpl {
    return this.apply('bgCyan')
  }

  bgGray(): NeocolorsImpl {
    return this.apply('bgGray')
  }

  bgGrey(): NeocolorsImpl {
    return this.apply('bgGrey')
  }

  bgGreen(): NeocolorsImpl {
    return this.apply('bgGreen')
  }

  bgMagenta(): NeocolorsImpl {
    return this.apply('bgMagenta')
  }

  bgRed(): NeocolorsImpl {
    return this.apply('bgRed')
  }

  bgWhite(): NeocolorsImpl {
    return this.apply('bgWhite')
  }

  bgYellow(): NeocolorsImpl {
    return this.apply('bgYellow')
  }

  blackBright(): NeocolorsImpl {
    return this.apply('blackBright')
  }

  blueBright(): NeocolorsImpl {
    return this.apply('blueBright')
  }

  cyanBright(): NeocolorsImpl {
    return this.apply('cyanBright')
  }

  greenBright(): NeocolorsImpl {
    return this.apply('greenBright')
  }

  magentaBright(): NeocolorsImpl {
    return this.apply('magentaBright')
  }

  redBright(): NeocolorsImpl {
    return this.apply('redBright')
  }

  whiteBright(): NeocolorsImpl {
    return this.apply('whiteBright')
  }

  yellowBright(): NeocolorsImpl {
    return this.apply('yellowBright')
  }

  black(): NeocolorsImpl {
    return this.apply('black')
  }

  blue(): NeocolorsImpl {
    return this.apply('blue')
  }

  cyan(): NeocolorsImpl {
    return this.apply('cyan')
  }

  gray(): NeocolorsImpl {
    return this.apply('gray')
  }

  grey(): NeocolorsImpl {
    return this.apply('grey')
  }

  green(): NeocolorsImpl {
    return this.apply('green')
  }

  magenta(): NeocolorsImpl {
    return this.apply('magenta')
  }

  red(): NeocolorsImpl {
    return this.apply('red')
  }

  white(): NeocolorsImpl {
    return this.apply('white')
  }

  yellow(): NeocolorsImpl {
    return this.apply('yellow')
  }

  blink(): NeocolorsImpl {
    return this.apply('blink')
  }

  bold(): NeocolorsImpl {
    return this.apply('bold')
  }

  dim(): NeocolorsImpl {
    return this.apply('dim')
  }

  doubleunderline(): NeocolorsImpl {
    return this.apply('doubleunderline')
  }

  framed(): NeocolorsImpl {
    return this.apply('framed')
  }

  hidden(): NeocolorsImpl {
    return this.apply('hidden')
  }

  inverse(): NeocolorsImpl {
    return this.apply('inverse')
  }

  italic(): NeocolorsImpl {
    return this.apply('italic')
  }

  overlined(): NeocolorsImpl {
    return this.apply('overlined')
  }

  reset(): NeocolorsImpl {
    return this.apply('reset')
  }

  strikethrough(): NeocolorsImpl {
    return this.apply('strikethrough')
  }

  underline(): NeocolorsImpl {
    return this.apply('underline')
  }

  custom(code: AnsiCode): NeocolorsImpl {
    return new Neocolors(colorize(this.raw, code))
  }

  color(name: ColorName): NeocolorsImpl {
    return this.wrap(colorizeAnsi(this.raw, ANSI[name]))
  }

  bg(name: ColorName): NeocolorsImpl {
    return this.wrap(colorizeAnsi(this.raw, ANSI[name]))
  }

  hex(color: HexColor): NeocolorsImpl {
    return this.wrap(colorizeHex(this.raw, color))
  }

  hexBg(color: HexColor): NeocolorsImpl {
    return this.wrap(colorizeHex(this.raw, color, true))
  }

  toString(): string {
    return this.raw
  }
}

export {
  Neocolors,
  enabled,
  colorize,
  colorizeAnsi,
  hexToRgb,
  colorizeHex,
  setColorEnabled,
  isColorEnabled,
}
export default {
  Neocolors,
  enabled,
  colorize,
  colorizeAnsi,
  hexToRgb,
  colorizeHex,
  setColorEnabled,
  isColorEnabled,
}
