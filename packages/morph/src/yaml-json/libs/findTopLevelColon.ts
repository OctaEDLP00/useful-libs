/**
 * Finds the mapping `:` separator at depth 0, ignoring quoted/flow content.
 * @param line - Mapping line content.
 * @returns Colon index, or `-1` when not a mapping line.
 */
export function findTopLevelColon(line: string): number {
  let depth = 0
  let quote: string | null = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === quote && line[i - 1] !== '\\') quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '[' || ch === '{') depth++
    else if (ch === ']' || ch === '}') depth--
    else if (ch === ':' && depth === 0) {
      // colon in a flow value `{a: b}` handled by depth; plain `:` separator
      if (i + 1 < line.length && line[i + 1] === ' ') return i
      if (i + 1 === line.length) return i
    }
  }
  return -1
}
