/**
 * ANSI text-art utilities.
 *
 * `ANSIText` renders any string as large "block" terminal art (letra por
 * letra desde un font), and the animation functions paint color / reveal
 * effects over the resulting grid. Everything works on visible characters
 * and emits only raw ANSI SGR escapes (no external dependencies).
 */

/**
 * A font maps a single character to its rasterized rows. Every row of every
 * glyph must have the same width so letters can be joined horizontally.
 */
export type AnsiFont = Record<string, Array<string>>

/**
 * A rectangular grid of character cells produced by {@link ANSIText}.
 */
export interface AnsiTextGrid {
  /** Rows of raw glyph characters (pre join, before any color). */
  rows: Array<Array<string>>
  /** Number of columns in the grid. */
  width: number
  /** Number of rows in the grid. */
  height: number
  /** The original input string rendered. */
  text: string
}

/**
 * Options for {@link ANSIText}.
 */
export interface AnsiTextOptions {
  /**
   * Font to use. Defaults to the built-in `block` font.
   */
  font?: AnsiFont
  /**
   * Number of space columns inserted between rendered letters.
   * @default `1`
   */
  gap?: number
}

/**
 * The built-in "block" font: chunky 3-row block letters mixing square and
 * rounded corners. Every glyph is 3 rows tall; widths vary per letter.
 *
 * The keys are lowercase; {@link ANSIText} lowercases input before lookup.
 */
export const BlockFont: AnsiFont = {
  a: ['╭─╮', '├─┤', '┴ ┴'], // esta bien
  b: ['┌─╮', '├─┤', '└─╯'], // esta bien
  c: ['┌─┐', '│', '└─┘'], // esta bien
  d: ['┌─┐', '│ │', '└─┘'], // esta bien
  e: ['┌─┐', '├─', '└─┘'], // esta bien
  f: ['┌─┐', '├─', '┴  '], // esta bien
  g: ['┌─┐', '└─┤', '──┘'], // esta bien
  h: ['┬ ┬', '├─┤', '┴ ┴'], // esta bien
  i: [' ┬ ', ' │ ', ' ┴ '], // esta bien
  j: ['  ┬', '  │', '└─┘'], // esta bien
  k: ['┬┌─', '├┴┐', '┴ ┴'], // esta bien
  l: ['┬', '│', '┴─┘'], // esta bien
  m: ['┌┬ ┬┐', '││ ││', '┴┴ ┴┴'],
  n: ['┌┐ ┌┐', '│├─┤│', '┴┘ └┘'],
  o: ['┌─┐', '│ │', '└─┘'], // esta bien
  p: ['┌─┐', '├─┘', '┴ '], // esta bien
  q: ['┌─┐', '└─┤', '  ┴'], // esta bien
  r: ['┬─ ', '│  ', '┴  '], // esta bien
  s: ['┌─┐', '└─┐', '└─┘'], // esta bien
  t: ['┌┬┐', ' │ ', ' ┴ '], // esta bien
  u: ['┬ ┬', '│ │', '╰─╯'], // esta bien
  v: ['┌ ┐', '│ │', '└┬┘'],
  w: ['┬ ┬ ┬', '│ │ │', '┴─┴─┴'], // esta bien
  x: ['┐ ┌ ┐', '├ ┼ ┤', '┘ └ ┘'], // esta bien
  y: ['┬ ┬', '└┬┘', ' │ '], // esta bien
  z: ['──┐', ' ╱ ', '└──'], // unica forma de la z
  '0': ['┌─┐', '│ │', '└─┘'], // esta bien
  '1': [' ┬ ', ' │ ', ' ┴ '], // esta bien
  '2': ['┌─┐', '┌─┘', '└─┘'], // esta bien
  '3': ['┌─┐', ' ─┤', '└─┘'], // esta bien
  '4': ['┬ ┬', '└─┤', '  ┴'], // esta bien
  '5': ['┌─┐', '└─┐', '└─┘'], // esta bien
  '6': ['┌─┐', '├─┐', '└─┘'], // esta bien
  '7': ['┌─┐', '  │', '  ┘'], // esta bien
  '8': ['┌─┐', '├─┤', '└─┘'], // esta bien
  '9': ['┌─┐', '└─┤', '└─┘'], // esta bien
  ' ': [' ', ' ', ' '],
  '.': ['', '', '.'],
  '-': ['', '──', ''],
  _: ['', '', '──'],
  '!': ['│', '│', ' '],
  '?': ['┌─┐', ' ─┤', '   '],
}

/** Width of a glyph (number of columns), from the widest row. */
function glyphWidth(rows: Array<string>): number {
  return Math.max(1, ...rows.map(r => r.length))
}

/**
 * Render a string as a big text-art grid using an {@link AnsiFont}.
 *
 * Letters are looked up by their lowercase form; unknown characters fall back
 * to a space. A configurable gap separates letters.
 *
 * @param text - The text to render (e.g. `'autoskills'`).
 * @param options - Rendering options.
 * @returns The resulting {@link AnsiTextGrid}.
 *
 * @example
 * ```ts
 * const grid = ANSIText('hi')
 * grid.rows // [['┬',' ','┬',' ',' ','┬',' '], ['├','─','┤',' ',' ','│',' '], ...]
 * ```
 */
export function ANSIText(text: string, options: AnsiTextOptions = {}): AnsiTextGrid {
  const font = options.font ?? BlockFont
  const gap = options.gap ?? 1
  const chars = [...text]

  const cols = [] as Array<{ rows: Array<string>; w: number }>
  for (const ch of chars) {
    const key = String(ch).toLowerCase()
    const rows = font[key] ?? font[' '] ?? [' ', ' ', ' ']
    cols.push({ rows, w: glyphWidth(rows) })
  }

  const height = text.length === 0 ? 0 : 3
  const width = cols.reduce((sum, c, i) => sum + c.w + (i < cols.length - 1 ? gap : 0), 0)

  const gridRows: Array<Array<string>> = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ' '),
  )

  let x = 0
  for (const c of cols) {
    for (let y = 0; y < 3; y++) {
      const glyphRow = c.rows[y] ?? ''
      for (let dx = 0; dx < glyphRow.length; dx++) {
        gridRows[y][x + dx] = glyphRow[dx]
      }
    }
    x += c.w + gap
  }

  return { rows: gridRows, width, height, text }
}

/**
 * Renders a grid back to raw (uncolored) string lines.
 *
 * @param grid - The grid produced by {@link ANSIText}.
 * @returns One string per grid row.
 */
export function gridToLines(grid: AnsiTextGrid): Array<string> {
  return grid.rows.map(row => row.join(''))
}

/**
 * A frame renderer: given a grid and a normalized progress (0..1) / frame
 * number, returns the lines with color escapes applied.
 */
export type AnsiAnimation = (grid: AnsiTextGrid, frame: number) => Array<string>

/** True-Color escape for a given (r,g,b) color. */
function trueColor(r: number, g: number, b: number, text: string): string {
  return `\x1b[38;2;${Math.max(0, Math.min(255, Math.round(r)))};${Math.max(0, Math.min(255, Math.round(g)))};${Math.max(0, Math.min(255, Math.round(b)))}m${text}\x1b[39m`
}

/** Convert an HSL (h in 0..360, s/l in 0..1) color to an RGB triple. */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const hp = h / 60
  const x = c * (1 - Math.abs((hp % 2) - 1))
  let r: number
  let g: number
  let b: number
  if (hp < 1) [r, g, b] = [c, x, 0]
  else if (hp < 2) [r, g, b] = [x, c, 0]
  else if (hp < 3) [r, g, b] = [0, c, x]
  else if (hp < 4) [r, g, b] = [0, x, c]
  else if (hp < 5) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  const m = l - c / 2
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255]
}

/** Paint every visible cell with a flat color; spaces stay untouched. */
function paintGrid(
  grid: AnsiTextGrid,
  perCell: (row: number, col: number) => string,
): Array<string> {
  const out: Array<string> = []
  for (let y = 0; y < grid.height; y++) {
    let line = ''
    for (let x = 0; x < grid.width; x++) {
      const ch = grid.rows[y][x]
      if (ch === ' ') line += ' '
      else line += perCell(y, x)
    }
    out.push(line)
  }
  return out
}

/**
 * Wave animation: a diagonal brightness wave sweeps from top-left to
 * bottom-right, brightening characters from dark gray to near-white.
 *
 * @param grid - The grid to render.
 * @param frame - Current frame number.
 * @returns Colored lines for this frame.
 */
export function wave(grid: AnsiTextGrid, frame: number): Array<string> {
  const speed = 2.5
  const waveFront = frame * speed
  return paintGrid(grid, (row, col) => {
    const distance = col + row * 2
    const progress = Math.max(0, Math.min(1, (waveFront - distance) / 10))
    const grayValue = Math.round(63 + progress * (244 - 63))
    const g = trueColor(grayValue, grayValue, grayValue, grid.rows[row][col])
    return g
  })
}

/**
 * Rainbow animation: each column gets an HSL hue that shifts over time,
 * producing a flowing rainbow that scrolls across the text.
 *
 * @param grid - The grid to render.
 * @param frame - Current frame number.
 * @param speed - Hue shift per frame (default: `6`).
 * @returns Colored lines for this frame.
 */
export function rainbow(grid: AnsiTextGrid, frame: number, speed = 6): Array<string> {
  return paintGrid(grid, (_row, col) => {
    const hue = (frame * speed + col * 12) % 360
    const [r, g, b] = hslToRgb(hue, 0.9, 0.55)
    return trueColor(r, g, b, grid.rows[_row][col])
  })
}

/**
 * Typing animation: characters reveal left-to-right, one column width per
 * frame, until the whole grid is visible. `frame` ranges 0..width.
 *
 * @param grid - The grid to render.
 * @param frame - Current frame number (revealed columns).
 * @returns Colored lines for this frame.
 */
export function typing(grid: AnsiTextGrid, frame: number): Array<string> {
  const out: Array<string> = []
  for (let y = 0; y < grid.height; y++) {
    let line = ''
    for (let x = 0; x < grid.width; x++) {
      const ch = grid.rows[y][x]
      if (x < frame) {
        line += ch === ' ' ? ' ' : trueColor(200, 200, 200, ch)
      } else {
        line += ' '
      }
    }
    out.push(line)
  }
  return out
}

/**
 * Wipe / slide animation: the whole grid slides in from the right edge,
 * reaching its final position once `frame` equals the grid width.
 *
 * @param grid - The grid to render.
 * @param frame - Current frame number.
 * @returns Colored lines for this frame.
 */
export function wipe(grid: AnsiTextGrid, frame: number): Array<string> {
  const out: Array<string> = []
  for (let y = 0; y < grid.height; y++) {
    let line = ''
    for (let x = 0; x < grid.width; x++) {
      const srcX = x + (grid.width - frame)
      const ch = srcX >= 0 && srcX < grid.width ? grid.rows[y][srcX] : ' '
      line += ch === ' ' ? ' ' : trueColor(220, 220, 220, ch)
    }
    out.push(line)
  }
  return out
}

/**
 * Pulse animation: the whole grid breathes between dim and fully bright,
 * using a sine wave over `frame` so the color oscillates smoothly.
 *
 * @param grid - The grid to render.
 * @param frame - Current frame number.
 * @returns Colored lines for this frame.
 */
export function pulse(grid: AnsiTextGrid, frame: number): Array<string> {
  const t = (frame % 20) / 20
  const brightness = Math.round(80 + (1 - Math.abs(t * 2 - 1)) * 160)
  const hue = 200
  const [r, g, b] = hslToRgb(hue, 0.7, 0.6)
  const k = brightness / 255
  return paintGrid(grid, (row, col) => trueColor(r * k, g * k, b * k, grid.rows[row][col]))
}

/**
 * Compute the number of frames a given animation needs to complete based on
 * the grid dimensions. Wave and typing cover the diagonal/width; slide covers
 * the width plus an entry offset.
 *
 * @param animation - One of the exported animation names.
 * @param grid - The grid to frame.
 * @param options - Optional speed override matching the animation's `speed` argument.
 * @returns The number of frames needed to complete the animation.
 */
export function totalFramesFor(
  animation: 'wave' | 'rainbow' | 'typing' | 'wipe' | 'pulse',
  grid: AnsiTextGrid,
  options: { speed?: number } = {},
): number {
  switch (animation) {
    case 'wave': {
      const speed = options.speed ?? 2.5
      return Math.ceil((grid.width + grid.height * 2 + 10) / speed) + 1
    }
    case 'rainbow': {
      const speed = options.speed ?? 6
      return Math.ceil(360 / speed) + 1
    }
    case 'typing':
      return grid.width + 1
    case 'wipe':
      return grid.width + 1
    case 'pulse':
      return 20
    default:
      return 1
  }
}

/** Playback options for {@link animateGrid}. */
export interface AnimateGridOptions {
  /** Milliseconds between frames. @default `28` */
  frameDelay?: number
  /** Stream writer to output to (defaults to `process.stdout`). */
  stream?: {
    write: (s: string) => unknown
  }
  /**
   * Keep looping forever (used by cyclic animations like wave / rainbow /
   * pulse) instead of stopping after `totalFrames`. Uses an internal
   * `setInterval`; the returned handle's `stop()` clears it.
   * @default `false`
   */
  loop?: boolean
}

/** Handle returned by {@link animateGrid} / {@link printBanner} when looping. */
export interface AnimateHandle {
  /** Stop a looping animation. */
  stop(): void
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Play an animation over a grid on an output stream, re-rendering in place by
 * moving the cursor up `height` rows each frame.
 *
 * With `loop: false` (default) it plays exactly `totalFrames` frames and the
 * returned promise resolves once playback finishes. With `loop: true` it
 * resolves immediately with a handle and keeps re-rendering in the background
 * until the handle's `stop()` is called (or the process exits).
 *
 * @param grid - The grid to animate.
 * @param animation - The frame renderer (e.g. {@link wave}).
 * @param totalFrames - Total number of frames to render (ignored when looping).
 * @param options - Playback options.
 * @returns A promise that resolves to a handle ({@link AnimateHandle}).
 */
export function animateGrid(
  grid: AnsiTextGrid,
  animation: AnsiAnimation,
  totalFrames: number,
  options: AnimateGridOptions = {},
): Promise<AnimateHandle> {
  const frameDelay = options.frameDelay ?? 28
  // Keep the method bound to its stream: detaching `.write` loses `this`,
  // which breaks real streams (`this._writableState` becomes undefined).
  const stream = options.stream ?? process.stdout
  const write = (value: string) => stream.write(value)
  const loop = options.loop === true

  return new Promise<AnimateHandle>(resolve => {
    write('\n')

    let frame = 0
    let timer: ReturnType<typeof setInterval> | null = null

    const stop = (): void => {
      if (timer) clearInterval(timer)
    }

    if (loop) {
      // Background loop until stop() is called.
      timer = setInterval(() => {
        const lines = animation(grid, frame)
        write(lines.join('\n'))
        write('\n')
        frame++
        write(`\x1b[${grid.height}A\r`)
      }, frameDelay)
      resolve({ stop })
      return
    }

    // Finite playback: render one frame, then schedule the next.
    const render = (): void => {
      const lines = animation(grid, frame)
      write(lines.join('\n'))
      write('\n')
      frame++
      if (frame >= totalFrames) {
        resolve({ stop })
        return
      }
      write(`\x1b[${grid.height}A\r`)
      setTimeout(render, frameDelay)
    }
    render()
  })
}
