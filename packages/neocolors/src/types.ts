/** Dark foreground ANSI color names. */
const FOREGROUND_COLORS_DARK = {
  BLACK: 'black',
  BLUE: 'blue',
  CYAN: 'cyan',
  GRAY: 'gray',
  GREY: 'grey',
  GREEN: 'green',
  MAGENTA: 'magenta',
  RED: 'red',
  WHITE: 'white',
  YELLOW: 'yellow',
} as const

/** Bright foreground ANSI color names. */
const FOREGROUND_COLORS_BRIGHT = {
  BLACK_BRIGHT: 'blackBright',
  BLUE_BRIGHT: 'blueBright',
  CYAN_BRIGHT: 'cyanBright',
  GREEN_BRIGHT: 'greenBright',
  MAGENTA_BRIGHT: 'magentaBright',
  RED_BRIGHT: 'redBright',
  WHITE_BRIGHT: 'whiteBright',
  YELLOW_BRIGHT: 'yellowBright',
} as const

/** Dark background ANSI color names. */
const BACKGROUND_COLORS_DARK = {
  BG_BLACK: 'bgBlack',
  BG_BLUE: 'bgBlue',
  BG_CYAN: 'bgCyan',
  BG_GRAY: 'bgGray',
  BG_GREY: 'bgGrey',
  BG_GREEN: 'bgGreen',
  BG_MAGENTA: 'bgMagenta',
  BG_RED: 'bgRed',
  BG_WHITE: 'bgWhite',
  BG_YELLOW: 'bgYellow',
} as const

/** Bright background ANSI color names. */
const BACKGROUND_COLORS_BRIGHT = {
  BG_BLACK_BRIGHT: 'bgBlackBright',
  BG_BLUE_BRIGHT: 'bgBlueBright',
  BG_CYAN_BRIGHT: 'bgCyanBright',
  BG_GREEN_BRIGHT: 'bgGreenBright',
  BG_MAGENTA_BRIGHT: 'bgMagentaBright',
  BG_RED_BRIGHT: 'bgRedBright',
  BG_WHITE_BRIGHT: 'bgWhiteBright',
  BG_YELLOW_BRIGHT: 'bgYellowBright',
} as const

/** ANSI text modifier names. */
const MODIFIERS = {
  BLINK: 'blink',
  BOLD: 'bold',
  DIM: 'dim',
  DOUBLE_UNDERLINE: 'doubleunderline',
  FRAMED: 'framed',
  HIDDEN: 'hidden',
  INVERSE: 'inverse',
  ITALIC: 'italic',
  OVERLINED: 'overlined',
  RESET: 'reset',
  STRIKETHROUGH: 'strikethrough',
  UNDERLINE: 'underline',
} as const

/** ANSI escape codes for all colors and modifiers. */
const ANSI = {
  blink: [5, 25],
  bold: [1, 22],
  dim: [2, 22],
  doubleunderline: [4, 24],
  framed: [51, 54],
  hidden: [8, 28],
  inverse: [7, 27],
  italic: [3, 23],
  overlined: [53, 55],
  reset: [0, 0],
  strikethrough: [9, 29],
  underline: [4, 24],

  black: [30, 39],
  blue: [34, 39],
  cyan: [36, 39],
  gray: [90, 39],
  grey: [90, 39],
  green: [32, 39],
  magenta: [35, 39],
  red: [31, 39],
  white: [37, 39],
  yellow: [33, 39],

  blackBright: [90, 39],
  blueBright: [94, 39],
  cyanBright: [96, 39],
  greenBright: [92, 39],
  magentaBright: [95, 39],
  redBright: [91, 39],
  whiteBright: [97, 39],
  yellowBright: [93, 39],

  bgBlack: [40, 49],
  bgBlue: [44, 49],
  bgCyan: [46, 49],
  bgGray: [100, 49],
  bgGrey: [100, 49],
  bgGreen: [42, 49],
  bgMagenta: [45, 49],
  bgRed: [41, 49],
  bgWhite: [47, 49],
  bgYellow: [43, 49],

  bgBlackBright: [100, 49],
  bgBlueBright: [104, 49],
  bgCyanBright: [106, 49],
  bgGreenBright: [102, 49],
  bgMagentaBright: [105, 49],
  bgRedBright: [101, 49],
  bgWhiteBright: [107, 49],
  bgYellowBright: [103, 49],
} as const

export {
  BACKGROUND_COLORS_BRIGHT,
  BACKGROUND_COLORS_DARK,
  FOREGROUND_COLORS_BRIGHT,
  FOREGROUND_COLORS_DARK,
  MODIFIERS,
  ANSI,
}

export default {
  BACKGROUND_COLORS_BRIGHT,
  BACKGROUND_COLORS_DARK,
  FOREGROUND_COLORS_BRIGHT,
  FOREGROUND_COLORS_DARK,
  MODIFIERS,
  ANSI,
}
