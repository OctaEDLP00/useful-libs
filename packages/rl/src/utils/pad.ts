/**
 * Padding generators.
 *
 * `padStart` and `padEnd` return a run of whitespace characters (spaces or
 * tabs) that can be prefixed/appended to a line, so you don't hand-count
 * indentation. The character used is chosen via the `style` option.
 */

/**
 * Options for {@link padStart} / {@link padEnd}.
 */
export interface PadOptions {
  /**
   * Which whitespace character to produce.
   * - `'space'`: repeat a single space (default)
   * - `'tab'`: repeat a single tab
   * @default `'space'`
   */
  style?: 'space' | 'tab'
}

/**
 * Build a left padding string of `count` whitespace characters.
 *
 * @param count - Number of whitespace characters to produce.
 * @param options - Padding options (space or tab).
 * @returns A string of whitespace of `count` length.
 *
 * @example
 * ```ts
 * padStart(4)              // => '    '
 * padStart(4, { style: 'tab' }) // => '\t\t\t\t'
 * console.log(`${padStart(4, { style: 'tab' })}${line}`)
 * ```
 */
export function padStart(count: number, options: PadOptions = {}): string {
  const ch = options.style === 'tab' ? '\t' : ' '
  return count > 0 ? ch.repeat(count) : ''
}

/**
 * Build a right padding string of `count` whitespace characters.
 *
 * @param count - Number of whitespace characters to produce.
 * @param options - Padding options (space or tab).
 * @returns A string of whitespace of `count` length.
 *
 * @example
 * ```ts
 * padEnd(3)               // => '   '
 * padEnd(2, { style: 'tab' }) // => '\t\t'
 * console.log(`${line}${padEnd(4)}done`)
 * ```
 */
export function padEnd(count: number, options: PadOptions = {}): string {
  return padStart(count, options)
}
