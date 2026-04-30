import fs from 'node:fs/promises'
import { CSVTable } from '../core/CSVTable.js'

export class NodeCSVReader {
  /**
   * @param path
   */
  static async read(path: string): Promise<CSVTable> {
    const content = await fs.readFile(path, 'utf-8')
    return CSVTable.fromCSV(content)
  }
}
