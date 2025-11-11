import type {
  BACKGROUND_COLORS_BRIGHT,
  BACKGROUND_COLORS_DARK,
  FOREGROUND_COLORS_BRIGHT,
  FOREGROUND_COLORS_DARK,
  MODIFIERS,
} from './types.const.ts'

type ForegroundColorsDark =
  (typeof FOREGROUND_COLORS_DARK)[keyof typeof FOREGROUND_COLORS_DARK]
type ForegroundColorsBright =
  (typeof FOREGROUND_COLORS_BRIGHT)[keyof typeof FOREGROUND_COLORS_BRIGHT]
type BackgroundColorsDark =
  (typeof BACKGROUND_COLORS_DARK)[keyof typeof BACKGROUND_COLORS_DARK]
type BackgroundColorsBright =
  (typeof BACKGROUND_COLORS_BRIGHT)[keyof typeof BACKGROUND_COLORS_BRIGHT]

export type Modifiers = (typeof MODIFIERS)[keyof typeof MODIFIERS]

export type ForegroundColors = ForegroundColorsDark | ForegroundColorsBright
export type BackgroundColors = BackgroundColorsDark | BackgroundColorsBright

export type Styles =
  | ForegroundColors
  | BackgroundColors
  | Modifiers
  | Array<ForegroundColors | BackgroundColors | Modifiers>

declare global {
  interface String {}
}

interface Neocolors {
  bgBlackBright: string
  bgBlueBright: string
  bgCyanBright: string
  bgGreenBright: string
  bgMagentaBright: string
  bgRedBright: string
  bgWhiteBright: string
  bgYellowBright: string

  bgBlack: string
  bgBlue: string
  bgCyan: string
  bgGray: string
  bgGrey: string
  bgGreen: string
  bgMagenta: string
  bgRed: string
  bgWhite: string
  bgYellow: string

  blackBright: string
  blueBright: string
  cyanBright: string
  greenBright: string
  magentaBright: string
  redBright: string
  whiteBright: string
  yellowBright: string

  black: string
  blue: string
  cyan: string
  gray: string
  grey: string
  green: string
  magenta: string
  red: string
  white: string
  yellow: string

  /* Modifiers */
  blink: string
  bold: string
  dim: string
  doubleunderline: string
  framed: string
  hidden: string
  inverse: string
  italic: string
  overlined: string
  reset: string
  strikethrough: string
  underline: string

  custom: (text: string) => string
}
