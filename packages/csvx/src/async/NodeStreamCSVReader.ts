import { createReadStream, type PathLike } from 'node:fs'
import type { CSVRow } from '../core/types.js'
import type { StreamOptions } from './parseAsync.js'

/**
 * Async streaming CSV reader for large files (Node.js only).
 *
 * Yields rows lazily as the file is read, avoiding loading
 * the entire file into memory.
 *
 * @example
 * ```ts
 * for await (const row of NodeStreamCSVReader.read('data.csv')) {
 *   console.log(row.id)
 * }
 * ```
 */
export class NodeStreamCSVReader {
  /**
   * Read a CSV file as an async iterable, yielding rows one at a time.
   *
   * @param path - Path to the CSV file.
   * @param options - Optional parsing/streaming options.
   * @returns An async iterable of CSV rows.
   */
  static async *read(path: PathLike, options: StreamOptions = {}): AsyncIterable<CSVRow> {
    const { encoding = 'utf-8', delimiter = ',', trim = true } = options

    const stream = createReadStream(path, { encoding })
    let buffer = ''
    let headers: Array<string> | null = null

    for await (const chunk of stream) {
      buffer += chunk

      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.trim()) continue

        const values = line.split(delimiter).map(v => (trim ? v.trim() : v))

        if (headers === null) {
          headers = values
          continue
        }

        yield Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ''])) as CSVRow
      }
    }

    if (buffer.trim()) {
      const values = buffer.split(delimiter).map(v => (trim ? v.trim() : v))

      if (headers !== null) {
        yield Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ''])) as CSVRow
      }
    }
  }

  /**
   * Read a CSV file fully (not streaming). Returns all rows at once.
   *
   * @param path - Path to the CSV file.
   * @param options - Optional parsing/streaming options.
   * @returns A promise that resolves to an array of rows.
   */
  static async readAll(path: PathLike, options: StreamOptions = {}): Promise<Array<CSVRow>> {
    const rows: Array<CSVRow> = []
    for await (const row of this.read(path, options)) {
      rows.push(row)
    }
    return rows
  }
}
