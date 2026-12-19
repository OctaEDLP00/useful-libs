import type { CSVRow } from './types.js'

export class CSVSerializer {
  /**
   * Serializes rows back to CSV text using the first row's keys as headers.
   *
   * @param rows - Row objects to serialize.
   * @returns CSV text (`''` when `rows` is empty).
   * @example
   * ```ts
   * CSVSerializer.stringify([{ a: '1', b: '2' }]) // 'a,b\n1,2'
   * ```
   */
  static stringify(rows: Array<CSVRow>): string {
    if (!rows.length) return ''

    const headers = Object.keys(rows[0])
    const lines = rows.map(row => headers.map(h => row[h] ?? '').join(','))

    return [headers.join(','), ...lines].join('\n')
  }
}
