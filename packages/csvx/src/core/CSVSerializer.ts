import type { CSVRow } from './types.d.js'

export class CSVSerializer {
  /**
   * @param rows
   */
  static stringify(rows: CSVRow[]): string {
    if (!rows.length) return ''

    const headers = Object.keys(rows[0])
    const lines = rows.map(row => headers.map(h => row[h] ?? '').join(','))

    return [headers.join(','), ...lines].join('\n')
  }
}
