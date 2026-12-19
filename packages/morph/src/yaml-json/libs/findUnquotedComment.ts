/**
 * Finds an unquoted ` #` comment start.
 * @param value - Scalar text to scan.
 * @returns Comment index, or `-1` when none.
 */
export function findUnquotedComment(value: string): number {
  let quote: string | null = null
  for (let i = 0; i < value.length; i++) {
    const ch = value[i]
    if (quote) {
      if (ch === quote && value[i - 1] !== '\\') quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '#' && (i === 0 || value[i - 1] === ' ')) return i
  }
  return -1
}
