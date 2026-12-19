import type { BlockResult, Json, Line } from '../../types.js'
import { findTopLevelColon } from './findTopLevelColon.js'
import { parseBlock } from './parseBlock.js'
import { parseMapRest } from './parseMapRest.js'
import { parseScalar } from './parseScalar.js'

/**
 * Parses a block sequence (`- ...` lines) at the given indent.
 * @param lines - Prepared lines.
 * @param start - Start index.
 * @param indent - Expected indent level.
 * @returns Parsed array and next unconsumed index.
 */
export function parseSequence(lines: Array<Line>, start: number, indent: number): BlockResult {
  const arr: Array<Json> = []
  let i = start
  while (i < lines.length && lines[i].indent === indent && lines[i].content.startsWith('- ')) {
    const rest = lines[i].content.slice(2).trim()

    if (rest.startsWith('"') || rest.startsWith("'")) {
      arr.push(parseScalar(rest))
      i++
    } else {
      const colon = findTopLevelColon(rest)
      if (colon >= 0) {
        const key = rest.slice(0, colon).trim()
        const inlineVal = rest.slice(colon + 1).trim()
        const map: Record<string, Json> = {}
        map[key] = inlineVal ? parseScalar(inlineVal) : parseBlock(lines, i + 1, indent + 1).value
        // remaining keys of the inline map at deeper or same-sub indent
        i = parseMapRest(lines, i + 1, indent + 1, map)
        arr.push(map)
      } else if (rest === '') {
        const nested = parseBlock(lines, i + 1, indent + 1)
        arr.push(nested.value)
        i = nested.nextIndex
      } else {
        arr.push(parseScalar(rest))
        i++
      }
    }
  }
  return { value: arr, nextIndex: i }
}
