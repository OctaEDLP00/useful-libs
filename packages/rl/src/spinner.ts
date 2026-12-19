import { styleText } from 'node:util'
import { stdout as defaultStdout } from 'node:process'
import type { StyleFormat } from './color.js'
import type { SpinnerOptions, SpinnerStyle, SpinnerHandle } from './types.js'

/**
 * Braille levels used by the `brailleFill` style, from base to full.
 */
export const BRAILLE_LEVELS = ['⣀', '⣤', '⣶', '⣿'] as const

/**
 * Create a random Braille equalizer frame generator.
 *
 * Each generated frame is a bracket-wrapped row of `columns` characters that
 * start at the base level `⣀` and randomly climb towards the full level `⣿`,
 * resetting once a column fills up.
 *
 * @param columns - Number of columns in each frame (default: `7`).
 * @returns A function that produces the next frame string on every call.
 *
 * @example
 * ```ts
 * const next = createRandomBrailleGenerator(7)
 * next() // => '[⣀ ⣀ ⣤ ⣀ ⣀ ⣶ ⣀]'
 * ```
 */
export function createRandomBrailleGenerator(columns = 7): () => string {
  const levels = new Array<number>(columns).fill(0)

  return () => {
    for (let i = 0; i < columns; i++) {
      if (Math.random() < 0.25) {
        levels[i] = Math.min(levels[i] + 1, BRAILLE_LEVELS.length - 1)
      }
      if (levels[i] === BRAILLE_LEVELS.length - 1 && Math.random() < 0.3) {
        levels[i] = 0
      }
    }

    const row = levels.map(level => BRAILLE_LEVELS[level]).join(' ')
    return `[${row}]`
  }
}

/**
 * Predefined spinner frame sets, keyed by style name.
 */
export const SPINNERS: Record<SpinnerStyle, Array<string>> = {
  /** npm-style braille dots. */
  npm: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  /** Docker container loading bar. */
  docker: [
    '[=    ]',
    '[==   ]',
    '[===  ]',
    '[==== ]',
    '[=====]',
    '[ ====]',
    '[  ===]',
    '[   ==]',
    '[    =]',
  ],
  /** Classic line spinner. */
  line: ['-', '\\', '|', '/'],
  /** Braille dots. */
  dots: ['⠁', '⠂', '⠄', '⡀', '⢀', '⠠', '⠐', '⠈'],
  /** Dense braille dots. */
  dots2: ['⣾', '⣽', '⣻', '⢿', '⡿', '⣟', '⣯', '⣷'],
  /** Vertical bar. */
  bar: ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█', '▇', '▆', '▅', '▄', '▃', '▂', '▁'],
  /** Bouncing dot. */
  bounce: ['⠁', '⠂', '⠄', '⠂'],
  /** Clock emoji. */
  clock: ['🕛', '🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚'],
  /** Random Braille equalizer; frames are generated dynamically at render time. */
  brailleFill: [],
  /** Custom frames; must be provided via `frames` option. */
  custom: [],
}

/**
 * Start an animated loading spinner.
 *
 * @param options - Spinner configuration.
 * @returns A handle with `start`, `stop`, `succeed`, `fail`, and `updateText`.
 *
 * @example
 * ```ts
 * const spin = loading({ text: 'Installing...', style: 'docker' })
 * spin.start()
 * // ... do work ...
 * spin.succeed()
 * ```
 */
export function loading(options: SpinnerOptions = {}): SpinnerHandle {
  const {
    style = 'npm',
    frames,
    interval = 80,
    color = 'cyan',
    text = '',
    stream = defaultStdout,
    hideCursor = true,
    columns = 7,
  } = options

  const activeFrames = frames ?? SPINNERS[style]
  const nextBrailleFrame = style === 'brailleFill' ? createRandomBrailleGenerator(columns) : null
  let currentText = text
  let index = 0
  let timer: ReturnType<typeof setInterval> | null = null
  let isActive = false

  const render = () => {
    const frame = nextBrailleFrame ? nextBrailleFrame() : activeFrames[index % activeFrames.length]
    index++
    stream.write(`\r\x1B[K${styleText(color as StyleFormat, frame)} ${currentText}`)
  }

  const start = () => {
    if (isActive) return
    isActive = true
    if (hideCursor) stream.write('\x1B[?25l')
    render()
    timer = setInterval(render, interval)
  }

  const stop = (message?: string) => {
    if (!isActive) return
    isActive = false
    if (timer) clearInterval(timer)
    timer = null
    if (hideCursor) stream.write('\x1B[?25h')
    stream.write('\r\x1B[K')
    if (message) stream.write(`${message}\n`)
  }

  const succeed = (message?: string) => {
    stop(`${styleText('green', '✔')} ${currentText}${message ? ` ${message}` : ''}`)
  }

  const fail = (message?: string) => {
    stop(`${styleText('red', '✖')} ${currentText}${message ? ` ${message}` : ''}`)
  }

  const updateText = (nextText: string) => {
    currentText = nextText
  }

  return { start, stop, succeed, fail, updateText }
}
