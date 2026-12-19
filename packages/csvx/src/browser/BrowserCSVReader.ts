import { CSVTable } from '../core/CSVTable.js'

export class BrowserCSVReader {
  /**
   * Reads a user-picked file as a CSV table (browser only).
   *
   * @param file - File selected via `<input type="file">` or drag-and-drop.
   * @returns A promise resolving to the parsed {@link CSVTable}.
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
