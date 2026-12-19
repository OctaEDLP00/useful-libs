import type { TruncateOptions } from './types.js'

/**
 * Truncates a string to a maximum length, appending an omission marker.
 *
 * Length is counted in code points (not UTF-16 units), so emoji and
 * other astral characters count as one.
 *
 * @param text - Text to truncate.
 * @param maxLength - Maximum length of the result, omission included.
 * @param options - Omission marker and word-boundary behavior.
 * @returns The original text when it fits, otherwise the cut text + omission.
 * @example
 * ```ts
 * truncate('Hello world', 8) // 'Hello w…'
 * truncate('Hello world', 8, { wordBoundary: true }) // 'Hello…'
 * truncate('😀😀😀😀', 3) // '😀😀…'
 * ```
 */
export function truncate(text: string, maxLength: number, options: TruncateOptions = {}): string {
  const { omission = '…', wordBoundary = false } = options
  const chars = Array.from(text)
  if (chars.length <= maxLength) return text
  const omissionChars = Array.from(omission)
  if (maxLength <= omissionChars.length) return omissionChars.slice(0, maxLength).join('')
  const end = maxLength - omissionChars.length
  let cut = chars.slice(0, end).join('')
  if (wordBoundary) {
    const lastSpace = cut.lastIndexOf(' ')
    if (lastSpace > 0) cut = cut.slice(0, lastSpace)
  }
  return `${cut}${omission}`
}
