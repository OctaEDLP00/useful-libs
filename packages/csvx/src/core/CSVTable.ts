import type { CSVRow, ToTableOptions } from './types.js'
import { CSVParser } from './CSVParser.js'
import { CSVSerializer } from './CSVSerializer.js'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export class CSVTable<T extends CSVRow = CSVRow> {
  private rows: Array<T>

  /** Creates a table wrapping the given rows. */
  constructor(rows: Array<T>) {
    this.rows = rows
  }

  /**
   * Creates a table by parsing CSV text.
   *
   * @param text - The CSV content to parse.
   * @returns A new table holding the parsed rows.
   * @example
   * ```ts
   * CSVTable.fromCSV('a,b\n1,2').toJSON() // [{ a: '1', b: '2' }]
   * ```
   */
  static fromCSV<T extends CSVRow = CSVRow>(text: string): CSVTable<T> {
    return new CSVTable(CSVParser.parse(text) as Array<T>)
  }

  /**
   * Serializes the table back to CSV text.
   *
   * @returns CSV text (`''` when the table is empty).
   */
  toCSV(): string {
    return CSVSerializer.stringify(this.rows)
  }

  /**
   * Returns the underlying row objects.
   *
   * @returns The table rows.
   */
  toJSON(): Array<T> {
    return this.rows
  }

  /**
   * Serialize rows to an HTML `<table>` string, ready for `innerHTML`
   * in the browser (or SSR/email templates in Node).
   *
   * Headers and cells are HTML-escaped by default.
   *
   * @param options - Caption, table class, header toggle and escaping.
   * @returns The `<table>` HTML string (`<table></table>` when empty).
   *
   * @example
   * ```ts
   * const html = CSVTable.fromCSV('name,age\nAlice,30').toTable()
   * document.querySelector('#out')!.innerHTML = html
   * ```
   */
  toTable(options: ToTableOptions = {}): string {
    if (!this.rows.length) return '<table></table>'

    const { caption, tableClass, header = true, escape = true } = options
    const headers = Object.keys(this.rows[0])
    const esc = (value: string): string => (escape ? escapeHtml(value) : value)

    const head =
      header ? `<thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : ''
    const body = `<tbody>${this.rows
      .map(row => `<tr>${headers.map(h => `<td>${esc(row[h] ?? '')}</td>`).join('')}</tr>`)
      .join('')}</tbody>`

    const attrs = tableClass ? ` class="${escapeHtml(tableClass)}"` : ''
    const captionHtml = caption ? `<caption>${esc(caption)}</caption>` : ''
    return `<table${attrs}>${captionHtml}${head}${body}</table>`
  }

  /**
   * Maps each row to a new row, returning a new table.
   *
   * @param fn - Mapping applied to each row.
   * @returns A new table with the mapped rows.
   */
  map(fn: (row: T) => T): CSVTable<T> {
    return new CSVTable(this.rows.map(fn))
  }

  /**
   * Filters rows by predicate, returning a new table.
   *
   * @param fn - Predicate applied to each row.
   * @returns A new table with only the matching rows.
   */
  filter(fn: (row: T) => boolean): CSVTable<T> {
    return new CSVTable(this.rows.filter(fn))
  }

  /**
   * Sums the numeric values of a column, starting from 0.
   *
   * @param field - Column whose values are coerced with `Number`.
   * @returns The column sum.
   */
  addition(field: keyof T): number {
    return this.rows.reduce((acc, r) => acc + Number(r[field] ?? 0), 0)
  }

  /**
   * Subtracts each numeric column value from 0 in row order.
   *
   * @param field - Column whose values are coerced with `Number`.
   * @returns `0` minus each value in order (e.g. `-55` for `30, 25`).
   */
  substraction(field: keyof T): number {
    return this.rows.reduce((acc, r) => acc - Number(r[field] ?? 0), 0)
  }

  /**
   * Multiplies each numeric column value starting from 0.
   *
   * @param field - Column whose values are coerced with `Number`.
   * @returns `0` for any non-empty table, since accumulation starts at 0.
   */
  multiplication(field: keyof T): number {
    return this.rows.reduce((acc, r) => acc * Number(r[field] ?? 0), 0)
  }

  /**
   * Divides 0 by each numeric column value in row order.
   *
   * @param field - Column whose values are coerced with `Number`.
   * @returns `0` divided by each value in order.
   * @throws Error when a column value is `0`.
   */
  division(field: keyof T): number {
    return this.rows.reduce((acc, r) => {
      const value = Number(r[field] ?? 0)
      if (value === 0) {
        throw new Error(`Division by zero for field: ${String(field)}`)
      }
      return acc / value
    }, 0)
  }
}
