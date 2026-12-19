import { styleText, type InspectColor } from 'node:util'

/** Style format name accepted by Node's `styleText`. */
export type StyleFormat = InspectColor

/**
 * Apply one or more text styles using Node's built-in `styleText`.
 * Formats are applied left-to-right; later styles may override earlier ones.
 *
 * @param text - The raw text to style.
 * @param formats - One or more style format names such as `'cyan'`, `'bold'`, `'red'`.
 * @returns The styled string.
 *
 * @example
 * ```ts
 * stylize('Hello', 'cyan', 'bold') // => '\x1b[36;1mHello\x1b[22;39m'
 * ```
 */
function stylize(text: string, ...formats: Array<StyleFormat>): string {
  if (formats.length === 0) return text
  if (formats.length === 1) return styleText(formats[0], text)
  return styleText(formats, text)
}

/**
 * Create a styled question-mark label, useful as a prompt prefix.
 *
 * @param text - The label text following the question mark.
 * @param color - Color for the question mark symbol (default: `'cyan'`).
 * @returns The styled label string.
 *
 * @example
 * ```ts
 * questionMark('What is your name?') // => '? What is your name?'
 * questionMark('Continue?', 'yellow')
 * ```
 */
function questionMark(text: string, color: StyleFormat = 'cyan'): string {
  return `${styleText(color, '?')} ${styleText('bold', text)}`
}

/**
 * Create a styled bracket prefix like `[LABEL]`.
 *
 * @param label - The text inside the brackets.
 * @param color - Color for the label (default: `'cyan'`).
 * @param bracketColor - Color for the brackets (defaults to `color`).
 * @returns The styled prefix string.
 *
 * @example
 * ```ts
 * prefix('INPUT')             // => '[INPUT]'  (both cyan)
 * prefix('WARN', 'yellow')    // => '[WARN]'   (yellow)
 * prefix('ERR', 'red', 'gray') // => '[ERR]'   (red text, gray brackets)
 * ```
 */
function prefix(
  label: string,
  color: StyleFormat = 'cyan',
  bracketColor: StyleFormat = color,
): string {
  return `${styleText(bracketColor, '[')}${styleText(color, label)}${styleText(bracketColor, ']')}`
}

export { stylize, questionMark, prefix }
