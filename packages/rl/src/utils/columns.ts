import { stdout as defaultStdout } from 'node:process'
import { visiblePad } from './ansi.js'

/**
 * Options for {@link columnsList}.
 */
export interface ColumnsListOptions {
  /**
   * Number of columns in the grid.
   * @default `3`
   */
  cols?: number
  /**
   * Spaces between columns.
   * @default `3`
   */
  gap?: number
  /**
   * Indentation prepended to every line.
   * @default `'   '`
   */
  indent?: string
  /**
   * Output stream used to read `columns` when computing the layout.
   * @default `process.stdout`
   */
  stream?: { columns?: number | undefined }
}

/**
 * Lay out items as a grid of fixed-width columns (like `ls` output).
 *
 * Column width is derived from the longest item, capped so the grid fits the
 * terminal width. Widths are measured on visible (ANSI-free) text.
 *
 * @param items - Items to display; ANSI-styled strings are supported.
 * @param options - Grid configuration.
 * @returns The grid as a multi-line string (no trailing newline).
 *
 * @example
 * ```ts
 * console.log(columnsList(['React', 'Vue', 'Svelte', 'Astro'], { cols: 2 }))
 * ```
 */
export function columnsList(items: Array<string>, options: ColumnsListOptions = {}): string {
  const { cols = 3, gap = 3, indent = '   ', stream = defaultStdout } = options
  if (items.length === 0) return ''

  const terminalWidth = stream.columns ?? defaultStdout.columns ?? 100
  const naturalWidth = Math.max(...items.map(item => item.length))
  const colWidth = Math.min(
    naturalWidth,
    Math.max(1, Math.floor((terminalWidth - indent.length - (cols - 1) * gap) / cols)),
  )

  const lines: Array<string> = []
  for (let i = 0; i < items.length; i += cols) {
    const row = items.slice(i, i + cols)
    const rendered = row.map((item, j) => {
      const isLast = i + j === items.length - 1 || j === cols - 1
      return isLast ? item : visiblePad(item, colWidth)
    })
    lines.push(indent + rendered.join(' '.repeat(gap)))
  }

  return lines.join('\n')
}
