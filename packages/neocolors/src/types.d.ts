declare global {
  const FOREGROUND_COLORS_DARK: {
    readonly BLACK: 'black'
    readonly BLUE: 'blue'
    readonly CYAN: 'cyan'
    readonly GRAY: 'gray'
    readonly GREY: 'grey'
    readonly GREEN: 'green'
    readonly MAGENTA: 'magenta'
    readonly RED: 'red'
    readonly WHITE: 'white'
    readonly YELLOW: 'yellow'
  }

  const FOREGROUND_COLORS_BRIGHT: {
    readonly BLACK_BRIGHT: 'blackBright'
    readonly BLUE_BRIGHT: 'blueBright'
    readonly CYAN_BRIGHT: 'cyanBright'
    readonly GREEN_BRIGHT: 'greenBright'
    readonly MAGENTA_BRIGHT: 'magentaBright'
    readonly RED_BRIGHT: 'redBright'
    readonly WHITE_BRIGHT: 'whiteBright'
    readonly YELLOW_BRIGHT: 'yellowBright'
  }

  const BACKGROUND_COLORS_DARK: {
    readonly BG_BLACK: 'bgBlack'
    readonly BG_BLUE: 'bgBlue'
    readonly BG_CYAN: 'bgCyan'
    readonly BG_GRAY: 'bgGray'
    readonly BG_GREY: 'bgGrey'
    readonly BG_GREEN: 'bgGreen'
    readonly BG_MAGENTA: 'bgMagenta'
    readonly BG_RED: 'bgRed'
    readonly BG_WHITE: 'bgWhite'
    readonly BG_YELLOW: 'bgYellow'
  }

  const BACKGROUND_COLORS_BRIGHT: {
    readonly BG_BLACK_BRIGHT: 'bgBlackBright'
    readonly BG_BLUE_BRIGHT: 'bgBlueBright'
    readonly BG_CYAN_BRIGHT: 'bgCyanBright'
    readonly BG_GREEN_BRIGHT: 'bgGreenBright'
    readonly BG_MAGENTA_BRIGHT: 'bgMagentaBright'
    readonly BG_RED_BRIGHT: 'bgRedBright'
    readonly BG_WHITE_BRIGHT: 'bgWhiteBright'
    readonly BG_YELLOW_BRIGHT: 'bgYellowBright'
  }

  const MODIFIERS: {
    readonly BLINK: 'blink'
    readonly BOLD: 'bold'
    readonly DIM: 'dim'
    readonly DOUBLE_UNDERLINE: 'doubleunderline'
    readonly FRAMED: 'framed'
    readonly HIDDEN: 'hidden'
    readonly INVERSE: 'inverse'
    readonly ITALIC: 'italic'
    readonly OVERLINED: 'overlined'
    readonly RESET: 'reset'
    readonly STRIKETHROUGH: 'strikethrough'
    readonly UNDERLINE: 'underline'
  }
  // @ts-ignore
  type ValueOf<T> = T[keyof T]

  type Keyof<T> = keyof T

  type ForegroundColors =
    | ValueOf<typeof FOREGROUND_COLORS_DARK>
    | ValueOf<typeof FOREGROUND_COLORS_BRIGHT>

  type BackgroundColors =
    | ValueOf<typeof BACKGROUND_COLORS_DARK>
    | ValueOf<typeof BACKGROUND_COLORS_BRIGHT>

  type Modifiers = ValueOf<typeof MODIFIERS>

  type StyleName =
    | ForegroundColors
    | BackgroundColors
    | Modifiers
    | Array<ForegroundColors | BackgroundColors | Modifiers>

  type AnsiCode = readonly [open: number, close: number]

  const ANSI: {
    readonly blink: [5, 25]
    readonly bold: [1, 22]
    readonly dim: [2, 22]
    readonly doubleunderline: [4, 24]
    readonly framed: [51, 54]
    readonly hidden: [8, 28]
    readonly inverse: [7, 27]
    readonly italic: [3, 23]
    readonly overlined: [53, 55]
    readonly reset: [0, 0]
    readonly strikethrough: [9, 29]
    readonly underline: [4, 24]

    readonly black: [30, 39]
    readonly blue: [34, 39]
    readonly cyan: [36, 39]
    readonly gray: [90, 39]
    readonly grey: [90, 39]
    readonly green: [32, 39]
    readonly magenta: [35, 39]
    readonly red: [31, 39]
    readonly white: [37, 39]
    readonly yellow: [33, 39]

    readonly blackBright: [90, 39]
    readonly blueBright: [94, 39]
    readonly cyanBright: [96, 39]
    readonly greenBright: [92, 39]
    readonly magentaBright: [95, 39]
    readonly redBright: [91, 39]
    readonly whiteBright: [97, 39]
    readonly yellowBright: [93, 39]

    readonly bgBlack: [40, 49]
    readonly bgBlue: [44, 49]
    readonly bgCyan: [46, 49]
    readonly bgGray: [100, 49]
    readonly bgGrey: [100, 49]
    readonly bgGreen: [42, 49]
    readonly bgMagenta: [45, 49]
    readonly bgRed: [41, 49]
    readonly bgWhite: [47, 49]
    readonly bgYellow: [43, 49]

    readonly bgBlackBright: [100, 49]
    readonly bgBlueBright: [104, 49]
    readonly bgCyanBright: [106, 49]
    readonly bgGreenBright: [102, 49]
    readonly bgMagentaBright: [105, 49]
    readonly bgRedBright: [101, 49]
    readonly bgWhiteBright: [107, 49]
    readonly bgYellowBright: [103, 49]
  }

  type ColorName = Keyof<typeof ANSI>

  /* 
  type HexDigit =
    | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
    | 'a' | 'b' | 'c' | 'd' | 'e' | 'f'
    | 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
  */

  type HexColor = `#${string}${string}${string}${string}${string}${string}`

  interface NeocolorsImpl {
    readonly raw: string

    bgBlackBright(): NeocolorsImpl
    bgBlueBright(): NeocolorsImpl
    bgCyanBright(): NeocolorsImpl
    bgGreenBright(): NeocolorsImpl
    bgMagentaBright(): NeocolorsImpl
    bgRedBright(): NeocolorsImpl
    bgWhiteBright(): NeocolorsImpl
    bgYellowBright(): NeocolorsImpl

    bgBlack(): NeocolorsImpl
    bgBlue(): NeocolorsImpl
    bgCyan(): NeocolorsImpl
    bgGray(): NeocolorsImpl
    bgGrey(): NeocolorsImpl
    bgGreen(): NeocolorsImpl
    bgMagenta(): NeocolorsImpl
    bgRed(): NeocolorsImpl
    bgWhite(): NeocolorsImpl
    bgYellow(): NeocolorsImpl

    blackBright(): NeocolorsImpl
    blueBright(): NeocolorsImpl
    cyanBright(): NeocolorsImpl
    greenBright(): NeocolorsImpl
    magentaBright(): NeocolorsImpl
    redBright(): NeocolorsImpl
    whiteBright(): NeocolorsImpl
    yellowBright(): NeocolorsImpl

    black(): NeocolorsImpl
    blue(): NeocolorsImpl
    cyan(): NeocolorsImpl
    gray(): NeocolorsImpl
    grey(): NeocolorsImpl
    green(): NeocolorsImpl
    magenta(): NeocolorsImpl
    red(): NeocolorsImpl
    white(): NeocolorsImpl
    yellow(): NeocolorsImpl

    /* Modifiers */
    blink(): NeocolorsImpl
    bold(): NeocolorsImpl
    dim(): NeocolorsImpl
    doubleunderline(): NeocolorsImpl
    framed(): NeocolorsImpl
    hidden(): NeocolorsImpl
    inverse(): NeocolorsImpl
    italic(): NeocolorsImpl
    overlined(): NeocolorsImpl
    reset(): NeocolorsImpl
    strikethrough(): NeocolorsImpl
    underline(): NeocolorsImpl

    custom: (code: AnsiCode) => NeocolorsImpl

    /** ANSI predefined */
    color(name: ColorName): NeocolorsImpl
    bg(name: ColorName): NeocolorsImpl

    /** Truecolor */
    hex(color: HexColor): NeocolorsImpl
    hexBg(color: HexColor): NeocolorsImpl

    toString(): string
  }
}

export {}
