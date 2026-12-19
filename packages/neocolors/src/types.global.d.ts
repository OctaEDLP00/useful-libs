import type { ANSI } from './types.js'

declare global {
  /** A foreground or background color name from the ANSI table. */
  type ColorName = keyof typeof ANSI

  /** A hex color string, e.g. `#ff00aa`. */
  type HexColor = `#${string}${string}${string}${string}${string}${string}`

  /** ANSI open/close escape code pair. */
  type AnsiCode = readonly [open: number, close: number]

  interface NeocolorsImpl {
    /** Original unstyled text. */
    readonly raw: string

    /** @returns this instance for chaining. */
    bgBlackBright(): this
    bgBlueBright(): this
    bgCyanBright(): this
    bgGreenBright(): this
    bgMagentaBright(): this
    bgRedBright(): this
    bgWhiteBright(): this
    bgYellowBright(): this

    bgBlack(): this
    bgBlue(): this
    bgCyan(): this
    bgGray(): this
    bgGrey(): this
    bgGreen(): this
    bgMagenta(): this
    bgRed(): this
    bgWhite(): this
    bgYellow(): this

    blackBright(): this
    blueBright(): this
    cyanBright(): this
    greenBright(): this
    magentaBright(): this
    redBright(): this
    whiteBright(): this
    yellowBright(): this

    black(): this
    blue(): this
    cyan(): this
    gray(): this
    grey(): this
    green(): this
    magenta(): this
    red(): this
    white(): this
    yellow(): this

    /* Modifiers — accumulate */
    blink(): this
    bold(): this
    dim(): this
    doubleunderline(): this
    framed(): this
    hidden(): this
    inverse(): this
    italic(): this
    overlined(): this
    reset(): this
    strikethrough(): this
    underline(): this

    /** Applies a raw ANSI code pair. @returns this instance for chaining. */
    custom(code: AnsiCode): this

    /** Sets the foreground color by name. @returns this instance for chaining. */
    color(name: ColorName): this
    /** Sets the background color by name. @returns this instance for chaining. */
    bg(name: ColorName): this

    /** Sets a truecolor foreground. @returns this instance for chaining. */
    hex(color: HexColor): this
    /** Sets a truecolor background. @returns this instance for chaining. */
    hexBg(color: HexColor): this

    /** Renders the styled string. */
    toString(): string
    /** Auto-coerces to string in template literals and string contexts. */
    [Symbol.toPrimitive](hint: string): string
  }
}

export {}
