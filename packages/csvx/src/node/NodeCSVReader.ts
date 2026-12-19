import fs from 'node:fs/promises'
import { CSVTable } from '../core/CSVTable.js'

/** File-based CSV reader (Node.js only). */
export class NodeCSVReader {
  /**
   * Reads a CSV file fully into a table.
   *
   * @param path - Path to the CSV file (read as UTF-8).
   * @returns A promise resolving to the parsed {@link CSVTable}.
   */
  static async read(path: string): Promise<CSVTable> {
    const content = await fs.readFile(path, 'utf-8')
    return CSVTable.fromCSV(content)
  }
}
