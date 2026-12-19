type ReadStream = NodeJS.ReadStream
type WriteStream = NodeJS.WriteStream

/**
 * Options for configuring the Rl instance.
 */
export interface RlOptions {
  /** Input stream (defaults to process.stdin). */
  input?: ReadStream
  /** Output stream (defaults to process.stdout). */
  output?: WriteStream
  /** Whether to keep a history of inputs (default: false). */
  history?: boolean
  /** Maximum number of history entries (default: 100). */
  historySize?: number
  /** Prompt string displayed at the start of the line (default: '> '). */
  prompt?: string
  /** Tab size in spaces (default: 4). */
  tabSize?: number
}

/**
 * Options for the `ask` method.
 */
export interface AskOptions {
  /** Default value if the user enters an empty string. */
  default?: string
  /**
   * Validation function. Return `true` if valid, or a string error message.
   * The user will be re-prompted on validation failure.
   */
  validate?: (input: string) => string | true | Promise<string | true>
  /**
   * Optional filter/transform applied to the answer before returning.
   */
  filter?: (input: string) => string | Promise<string>
}

/**
 * A single option in an interactive menu.
 */
export interface MenuOption {
  /** Display label shown to the user. */
  label: string
  /** Value returned when this option is selected. */
  value: string
  /** Optional description shown alongside the label. */
  description?: string
}

/**
 * A single option in an interactive multiselect (checkbox) list.
 */
export interface MultiselectOption {
  /** Display label shown to the user. */
  label: string
  /** Value returned when this option is selected. */
  value: string
  /** Optional description shown alongside the label. */
  description?: string
  /** Optional group header. Consecutive options in the same group share one header. */
  group?: string
  /** Optional trailing hint shown on the right (e.g. "← react"). */
  hint?: string
  /** Initial checked state for this option (default: `config.defaultChecked`). */
  checked?: boolean
  /** Whether this option is disabled (cannot be toggled). */
  disabled?: boolean
}

/**
 * A keyboard shortcut for the interactive multiselect.
 *
 * The `fn` receives all options and must return the full desired `checked`
 * array (one boolean per option, same order). Disabled options are always
 * forced to `false` after applying.
 */
export interface MultiselectShortcut {
  /** Single-character key that triggers the shortcut (e.g. `'n'`). */
  key: string
  /** Short label shown in the hints line (e.g. `'new'`). */
  label: string
  /** Computes the new checked state for every option. */
  fn: (options: Array<MultiselectOption>) => Array<boolean>
}

/**
 * Options for the `multiselect` method.
 */
export interface MultiselectConfig {
  /**
   * Default checked state for options without an explicit `checked`.
   * @default `false`
   */
  defaultChecked?: boolean
  /** Minimum number of selections required to confirm (default: 0). */
  min?: number
  /** Maximum number of selections allowed (default: Infinity). */
  max?: number
  /**
   * Whether the cursor wraps around when moving past the first/last option.
   * @default `true`
   */
  wrap?: boolean
  /**
   * Custom single-key shortcuts rendered in the hints line.
   * Matched after the built-in keys (`enter`, `ctrl-c`, `space`, `a`)
   * and before navigation keys, so a shortcut may claim `j` or `k`.
   */
  shortcuts?: Array<MultiselectShortcut>
}

/**
 * Options for the `menu` method.
 */
export interface MenuConfig {
  /**
   * Whether the cursor wraps around when moving past the first/last option.
   * @default `true`
   */
  wrap?: boolean
}

/**
 * Options for the `confirm` method.
 */
export interface ConfirmOptions {
  /** Default boolean value when the user enters an empty string (default: false). */
  default?: boolean
}

/**
 * Data about a keypress event during interactive input.
 */
export interface KeypressData {
  /** Raw sequence of characters. */
  sequence: string
  /** Parsed key name (e.g. 'up', 'down', 'return', 'c', 'backspace'). */
  name: string
  /** Whether the Ctrl modifier was pressed. */
  ctrl: boolean
  /** Whether the Meta/Alt modifier was pressed. */
  meta: boolean
  /** Whether the Shift modifier was pressed. */
  shift: boolean
}

/**
 * A hook / plugin that can intercept Rl lifecycle events.
 *
 * Register a hook via `rl.use(myHook)` and remove it via `rl.removeHook(name)`.
 */
export interface RlHook {
  /** Unique name for this hook (used for identification and removal). */
  name: string
  /**
   * Called before a question is asked. Return a modified prompt string,
   * or return `void` to leave the prompt unchanged.
   */
  onBeforeQuestion?: (prompt: string) => string | Promise<string> | void
  /**
   * Called after an answer is received (before validation/filter).
   */
  onAfterAnswer?: (answer: string, prompt: string) => void | Promise<void>
  /**
   * Called before output is written to the terminal.
   * Return modified output or `void` to leave it unchanged.
   */
  onBeforeRender?: (output: string) => string | Promise<string> | void
  /**
   * Called before the readline interface is closed.
   */
  onBeforeClose?: () => void | Promise<void>
  /**
   * Called on each keypress during interactive input (menu, password).
   */
  onKeypress?: (key: KeypressData, prompt: string) => void
}

/**
 * Internal key codes for raw-mode input handling.
 */
export const KEY_CODES = {
  UP: '\u001b[A',
  DOWN: '\u001b[B',
  RIGHT: '\u001b[C',
  LEFT: '\u001b[D',
  ENTER: '\r',
  CTRL_C: '\u0003',
  BACKSPACE: '\x7f',
  DELETE: '\u001b[3~',
} as const

/**
 * Available built-in spinner styles.
 */
export type SpinnerStyle =
  | 'npm'
  | 'docker'
  | 'line'
  | 'dots'
  | 'dots2'
  | 'bar'
  | 'bounce'
  | 'clock'
  | 'brailleFill'
  | 'custom'

/**
 * Options for {@link loading}.
 */
export interface SpinnerOptions {
  /**
   * Built-in style to use
   * @default `'npm'`.
   */
  style?: SpinnerStyle
  /** Custom frames, required when `style: 'custom'`. */
  frames?: Array<string>
  /**
   * Milliseconds between frames
   * @default `80`
   */
  interval?: number
  /**
   * Color of the spinner frame
   * @default `'cyan'`
   */
  color?: string
  /** Message shown next to the spinner. */
  text?: string
  /**
   * Number of columns used by the `brailleFill` style
   * @default `7`
   */
  columns?: number
  /**
   * Output stream
   * @default `process.stdout`.
   */
  stream?: WriteStream
  /**
   * Hide the terminal cursor while animating
   * @default `true`
   */
  hideCursor?: boolean
}

/**
 * Control handle returned by {@link loading}.
 */
export interface SpinnerHandle {
  /** Start animating. Safe to call multiple times. */
  start(): void
  /** Stop animating and clear the line. */
  stop(message?: string): void
  /** Stop and print a green checkmark + text. */
  succeed(message?: string): void
  /** Stop and print a red cross + text. */
  fail(message?: string): void
  /** Change the message while animating. */
  updateText(text: string): void
}

/**
 * Available banner animations for {@link printBanner}.
 */
export type BannerAnimation = 'wave' | 'rainbow' | 'typing' | 'wipe' | 'pulse'

/**
 * Options for {@link printBanner}.
 */
export interface BannerOptions {
  /** Big lines rendered with the wave animation (one per line). */
  lines?: Array<string>
  /**
   * Alternative to `lines`: render this text as large art via {@link ANSIText}.
   * When provided together with the `animation` option, the chosen animation
   * plays over the generated art.
   */
  text?: string
  /** Optional smaller line printed below, dimmed. */
  subtitle?: string
  /**
   * Animate the wave on TTYs. Automatically falls back to a static render
   * when the output is not a TTY or `NO_COLOR` is set.
   * @default `true`
   */
  animate?: boolean
  /**
   * Animation to play over the banner art.
   * @default `'wave'`
   */
  animation?: BannerAnimation
  /** Speed of the animation. @default `2.5` for wave. */
  speed?: number
  /**
   * Run cyclic animations (wave / rainbow / pulse) forever until the process
   * exits or the returned {@link AnimateHandle} is stopped. Typing and wipe
   * always play once, regardless of this flag.
   * @default `false`
   */
  loop?: boolean
  /** Output stream. @default `process.stdout` */
  stream?: WriteStream
}
