/**
 * ANSI-aware text utilities.
 *
 * All helpers measure and manipulate text based on its *visible* width,
 * ignoring ANSI escape sequences so styled strings align correctly.
 */

/** Escape sequence that hides the terminal cursor. */
export const HIDE_CURSOR = '\x1b[?25l'

/** Escape sequence that shows the terminal cursor. */
export const SHOW_CURSOR = '\x1b[?25h'

/**
 * Remove all ANSI SGR (colors/styles) sequences from a string.
 *
 * @param text - Text possibly containing ANSI color codes.
 * @returns Plain text without color escapes.
 *
 * @example
 * ```ts
 * stripAnsi('\x1b[36mHello\x1b[39m') // => 'Hello'
 * ```
 */
export function stripAnsi(text: string): string {
  // eslint-disable-next-line no-control-regex
  return text.replace(/\x1b\[[0-9;]*m/g, '')
}

/**
 * Pad a (possibly styled) string with trailing spaces up to `width`
 * visible characters.
 *
 * @param value - Text to pad; ANSI sequences do not count towards width.
 * @param width - Target visible width.
 * @returns The text padded with spaces.
 *
 * @example
 * ```ts
 * visiblePad('hi', 5) // => 'hi   '
 * ```
 */
export function visiblePad(value: string, width: number): string {
  return value + ' '.repeat(Math.max(0, width - stripAnsi(value).length))
}

/**
 * Truncate a (possibly styled) string to `width` visible characters,
 * appending an ellipsis when the text is cut.
 *
 * @param value - Text to truncate; ANSI sequences do not count towards width.
 * @param width - Maximum visible width.
 * @returns The original text if it fits, otherwise a truncated copy with `…`.
 *
 * @example
 * ```ts
 * truncateVisible('hello world', 8) // => 'hello w…'
 * ```
 */
export function truncateVisible(value: string, width: number): string {
  const plain = stripAnsi(value)
  if (plain.length <= width) return value
  if (width <= 1) return '…'
  return plain.slice(0, width - 1) + '…'
}

/**
 * Count how many terminal lines a (possibly styled, possibly multi-line)
 * string occupies when wrapped at `columns` columns.
 *
 * Internal helper used by interactive components to know how many lines to
 * erase before re-rendering.
 *
 * @param text - Text to measure; ANSI sequences do not count towards width.
 * @param columns - Terminal width used for wrapping.
 * @returns Number of visible lines (at least 1).
 */
export function visualLines(text: string, columns: number): number {
  let lines = 0
  for (const segment of stripAnsi(text).split('\n')) {
    lines += Math.max(1, Math.ceil((segment.length || 1) / columns))
  }
  return lines
}

/**
 * Word-wrap text into lines of at most `width` visible characters.
 * Words longer than `width` are hard-split.
 *
 * @param value - Text to wrap.
 * @param width - Maximum line width. Non-positive widths return the input as a single line.
 * @returns Array of wrapped lines.
 *
 * @example
 * ```ts
 * wrapText('the quick brown fox', 9) // => ['the quick', 'brown fox']
 * ```
 */
export function wrapText(value: string, width: number): Array<string> {
  if (width <= 0) return [value]
  const words = value.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ['']

  const lines: Array<string> = []
  let line = ''
  for (const word of words) {
    if (word.length > width) {
      if (line) {
        lines.push(line)
        line = ''
      }
      for (let i = 0; i < word.length; i += width) {
        lines.push(word.slice(i, i + width))
      }
      continue
    }

    const next = line ? `${line} ${word}` : word
    if (next.length > width) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }

  if (line) lines.push(line)
  return lines
}
