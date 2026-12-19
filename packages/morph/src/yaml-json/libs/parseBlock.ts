import type { BlockResult, Line } from '../../types.js'
import { parseMapping } from './parseMapping.js'
import { parseSequence } from './parseSequence.js'

/**
 * Parses one YAML block (mapping or sequence) at the given indent.
 * @param lines - Prepared lines.
 * @param start - Start index.
 * @param indent - Expected indent level.
 * @returns Parsed value and next unconsumed index.
 */
export function parseBlock(lines: Array<Line>, start: number, indent: number): BlockResult {
  if (start >= lines.length) return { value: null, nextIndex: start }

  const first = lines[start]
  if (first.indent < indent) return { value: null, nextIndex: start }
  if (first.indent > indent) {
    throw new SyntaxError(`Invalid indentation at line ${start + 1}`)
  }

  // sequence
  if (first.content.startsWith('- ')) {
    return parseSequence(lines, start, indent)
  }

  // mapping
  return parseMapping(lines, start, indent)
}
