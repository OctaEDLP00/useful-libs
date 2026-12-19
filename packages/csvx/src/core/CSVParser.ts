import type { CSVRow } from './types.js'

export class CSVParser {
  /**
   * Parses CSV text into rows of key/value objects.
   *
   * Handles quoted fields (RFC 4180): commas, doubled quotes (`""`) and
   * newlines inside double-quoted fields are supported. A single record is
   * built when a quoted field spans multiple lines.
   *
   * @param text - The CSV content to parse.
   * @returns An array of row objects, header names as keys.
   * @example
   * ```ts
   * CSVParser.parse('a,b\n1,2') // [{ a: '1', b: '2' }]
   * ```
   */
  static parse(text: string): Array<CSVRow> {
    if (typeof text !== 'string' || text.length === 0) return []

    const src = text
      .replace(/\r\n/g, '\n') // CRLF → LF
      .replace(/\r/g, '\n') // CR → LF
      .trim()
    if (!src) return []

    const records: Array<Array<string>> = []
    let record: Array<string> = []
    let field = ''
    let inQuotes = false

    const pushField = (): void => {
      record.push(field.trim())
      field = ''
    }
    const pushRecord = (): void => {
      pushField()
      records.push(record)
      record = []
    }

    for (let i = 0; i < src.length; i++) {
      const ch = src[i]
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"'
            i++
          } else {
            inQuotes = false
          }
        } else {
          field += ch
        }
      } else if (ch === '"') {
        inQuotes = true
      } else if (ch === ',') {
        pushField()
      } else if (ch === '\n') {
        pushRecord()
      } else {
        field += ch
      }
    }

    if (field !== '' || record.length > 0 || inQuotes) {
      pushRecord()
    }

    const headers = records.shift()
    if (!headers) return []

    return records.map(values => Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ''])))
  }
}
