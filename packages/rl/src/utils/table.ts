import { styleText } from 'node:util'
import { stdout as defaultStdout } from 'node:process'
import { visiblePad, truncateVisible, wrapText } from './ansi.js'

/**
 * Options for {@link table}.
 */
export interface TableOptions {
  /** Column headers. */
  headers: Array<string>
  /** Row cells; each row must have the same length as `headers`. */
  rows: Array<Array<string>>
  /**
   * Total width available for the table.
   * @default `stdout.columns || 100`
   */
  width?: number
  /**
   * Output stream used to read `columns` when `width` is not given.
   * @default `process.stdout`
   */
  stream?: { columns?: number | undefined }
}

/**
 * Render an aligned ASCII table with borders, sized to the terminal.
 *
 * Cells are truncated to fit their column and long content is word-wrapped
 * onto continuation rows. Widths are computed on visible (ANSI-free) text, so
 * styled cells align correctly.
 *
 * @param options - Headers, rows and optional width/stream.
 * @returns The table as a multi-line string (no trailing newline).
 *
 * @example
 * ```ts
 * console.log(table({
 *   headers: ['Skill', 'Status'],
 *   rows: [['react-best-practices', 'ok']],
 * }))
 * ```
 */
export function table(options: TableOptions): string {
  const { headers, rows } = options
  const terminalWidth = options.width ?? options.stream?.columns ?? defaultStdout.columns ?? 100

  // " | " between cells + "| " leading + " |" trailing
  const fixedOverhead = headers.length * 3 + 2
  const contentWidth = Math.max(20, terminalWidth - fixedOverhead)

  // Start from natural widths (capped), then shrink proportionally if needed.
  const widths = headers.map((h, i) => {
    const cells = [h, ...rows.map(row => row[i] ?? '')]
    return Math.min(34, Math.max(5, ...cells.map(cell => cell.length)))
  })

  const totalNatural = widths.reduce((a, b) => a + b, 0)
  if (totalNatural > contentWidth) {
    const scale = contentWidth / totalNatural
    for (let i = 0; i < widths.length; i++) {
      widths[i] = Math.max(5, Math.floor(widths[i] * scale))
    }
  }

  const line = (cells: Array<string>): string =>
    `| ${cells.map((cell, i) => visiblePad(truncateVisible(cell, widths[i]), widths[i])).join(' | ')} |`

  const divider = `| ${widths.map(w => '-'.repeat(w)).join(' | ')} |`

  const out: Array<string> = [line(headers), divider]

  for (const row of rows) {
    // Wrap every cell first so all columns stay in sync across continuation lines.
    const wrapped = row.map((cell, i) => wrapText(cell ?? '', widths[i]))
    const height = Math.max(1, ...wrapped.map(lines => lines.length))
    for (let lineIdx = 0; lineIdx < height; lineIdx++) {
      out.push(line(wrapped.map(lines => lines[lineIdx] ?? '')))
    }
  }

  return styleText('gray', out.join('\n'))
}
