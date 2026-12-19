import { styleText } from 'node:util'
import { HIDE_CURSOR, SHOW_CURSOR } from './utils/ansi.js'
import {
  ANSIText,
  gridToLines,
  wave,
  rainbow,
  typing,
  wipe,
  pulse,
  totalFramesFor,
  animateGrid,
  type AnsiAnimation,
  type AnimateHandle,
} from './ansi.js'
import type { BannerOptions, BannerAnimation } from './types.js'

/** Look up the animation renderer for a name. */
function animationFor(name: BannerAnimation): AnsiAnimation {
  switch (name) {
    case 'rainbow':
      return rainbow
    case 'typing':
      return typing
    case 'wipe':
      return wipe
    case 'pulse':
      return pulse
    case 'wave':
    default:
      return wave
  }
}

/** Static styled render used when the output is not a TTY or NO_COLOR is set. */
function staticBanner(
  lines: Array<string>,
  subtitle: string | undefined,
  write: (s: string) => unknown,
): void {
  write('\n')
  for (const line of lines) write(styleText(['bold', 'cyan'], line) + '\n')
  if (subtitle) write(styleText('gray', subtitle) + '\n')
  write('\n')
}

/**
 * Print an ASCII banner with a selectable animation.
 *
 * Pass either `lines` (pre-rendered art) or `text` (rendered via
 * {@link ANSIText}). Falls back to a static cyan render when the stream is not
 * a TTY or `NO_COLOR` is set. The terminal cursor is hidden during the
 * animation and restored afterwards.
 *
 * With `loop: true` and a cyclic animation (`wave`, `rainbow`, `pulse`) the
 * banner keeps animating until the process exits or you call `stop()` on the
 * returned handle; the animation then finishes in place. Typing and wipe
 * always play once regardless of `loop`.
 *
 * @param options - Banner configuration.
 * @returns A handle (when looping / animated) that can stop the banner;
 *          resolves once the banner has been printed otherwise.
 *
 * @example
 * ```ts
 * await printBanner({ text: 'autoskills', subtitle: 'v1.0.0' })
 * await printBanner({ text: 'RL', animation: 'rainbow' })
 * const loop = printBanner({ text: 'RL', animation: 'rainbow', loop: true })
 * // ... until the process ends, or:
 * loop.stop()
 * ```
 */
export async function printBanner(options: BannerOptions): Promise<AnimateHandle | void> {
  const {
    lines,
    text,
    subtitle,
    animate = true,
    animation = 'wave',
    speed,
    loop = false,
    stream = process.stdout,
  } = options

  const write = (value: string) => stream.write(value)
  const isAnimated = animate && Boolean(stream.isTTY) && !('NO_COLOR' in process.env)

  // resolve the raw lines to print
  const rawLines: Array<string> = text !== undefined ? gridToLines(ANSIText(text)) : (lines ?? [])

  if (!isAnimated) {
    staticBanner(rawLines, subtitle, write)
    return
  }

  const grid =
    text !== undefined ?
      ANSIText(text)
    : {
        rows: (lines ?? []).map(l => [...l]),
        width: Math.max(0, ...(lines ?? []).map(l => l.length)),
        height: (lines ?? []).length,
        text: '',
      }

  const renderer = animationFor(animation)
  const totalFrames = totalFramesFor(animation, grid, { speed })
  const isCyclic = animation === 'wave' || animation === 'rainbow' || animation === 'pulse'
  const shouldLoop = loop && isCyclic

  write(HIDE_CURSOR + '\n')
  const finish = (): void => {
    if (subtitle) write(styleText('gray', `   ${subtitle}`) + '\n')
    write(SHOW_CURSOR)
    write('\n')
  }

  if (!shouldLoop) {
    await animateGrid(grid, renderer, totalFrames, { stream })
    finish()
    return
  }

  const handle = await animateGrid(grid, renderer, totalFrames, { loop: true, stream })
  const originalStop = handle.stop
  handle.stop = () => {
    originalStop()
    finish()
  }
  // Restore the terminal cursor if the process exits while looping (e.g. Ctrl+C).
  const onExit = () => write(SHOW_CURSOR)
  process.once('exit', onExit)
  return handle
}
