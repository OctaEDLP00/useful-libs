import type { CSVRow } from '../core/types.js'

/**
 * Options for {@link parseAsync}.
 */
export interface ParseAsyncOptions {
  /** Delimiter to use for splitting fields. Default: `,`. */
  delimiter?: string
  /** Whether to trim values. Default: `true`. */
  trim?: boolean
  /** Whether to skip empty lines. Default: `true`. */
  skipEmpty?: boolean
}

/**
 * Extended options for {@link NodeStreamCSVReader}.
 */
export interface StreamOptions extends ParseAsyncOptions {
  /** Encoding of the file. Default: `utf-8`. */
  encoding?: BufferEncoding
}

/**
 * Parse CSV text asynchronously.
 *
 * This is a thin async wrapper around {@link CSVParser.parse} for API
 * consistency with {@link NodeStreamCSVReader}.
 *
 * @param text - CSV text to parse.
 * @param options - Optional parsing options.
 * @returns A promise that resolves to an array of rows.
 *
 * @example
 * ```ts
 * const rows = await parseAsync('a,b\n1,2', { trim: false })
 * ```
 */
export async function parseAsync(
  text: string,
  options: ParseAsyncOptions = {},
): Promise<Array<CSVRow>> {
  const { delimiter = ',', trim = true, skipEmpty = true } = options

  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')

  const allLines = normalized.split('\n').filter(line => {
    if (skipEmpty) return line.trim() !== ''
    return true
  })

  if (allLines.length === 0) return []

  const headers = allLines
    .shift()!
    .split(delimiter)
    .map(h => (trim ? h.trim() : h))

  return allLines.map(line => {
    const values = line.split(delimiter).map(v => (trim ? v.trim() : v))
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  })
}
