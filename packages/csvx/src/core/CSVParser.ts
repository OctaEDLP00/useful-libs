import type { CSVRow } from './types.d.js'

export class CSVParser {
  /**
   * @param text
   */
  static parse(text: string): CSVRow[] {
    const normalized = text
      .replace(/\r\n/g, '\n') // CRLF → LF
      .replace(/\r/g, '\n') // CR → LF
      .trim()

    const lines = normalized.split('\n')
    if (lines.length === 0) return []

    const headers = lines
      .shift()!
      .split(',')
      .map(h => h.trim())

    return lines.map(line => {
      const values = line.split(',').map(v => v.trim())

      return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
    })

    /*
    const headers = headerLine.split(',')

    return lines.map(line => {
      const values = line.split(',')
      return Object.fromEntries(headers.map((h, i) => [h, values[i]?.trim() ?? '']))
    })
    */
  }
}
