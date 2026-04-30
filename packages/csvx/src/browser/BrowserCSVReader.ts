import { CSVTable } from '../core/CSVTable.js'

export class BrowserCSVReader {
  /**
   * @param file
   */
  static read(file: File): Promise<CSVTable> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => resolve(CSVTable.fromCSV(reader.result as string))

      reader.onerror = reject
      reader.readAsText(file)
    })
  }
}
