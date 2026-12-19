import type { Json, Line } from '../../types.js'
import { findTopLevelColon } from './findTopLevelColon.js'
import { parseBlock } from './parseBlock.js'
import { parseScalar } from './parseScalar.js'

/**
 * Parses consecutive mapping lines at one indent into `map`.
 * @param lines - Prepared lines.
 * @param start - Start index.
 * @param indent - Expected indent level.
 * @param map - Target mapping to fill.
 * @returns Next unconsumed line index.
 */
export function parseMapRest(
  lines: Array<Line>,
  start: number,
  indent: number,
  map: Record<string, Json>,
): number {
  let i = start
  while (i < lines.length && lines[i].indent === indent) {
    const line = lines[i].content
    if (line.startsWith('- ')) break
    const colon = findTopLevelColon(line)
    if (colon < 0) break
    const key = line.slice(0, colon).trim()
    const inlineVal = line.slice(colon + 1).trim()
    if (!key) throw new SyntaxError(`Invalid mapping key at line ${i + 1}`)

    if (inlineVal) {
      map[key] = parseScalar(inlineVal)
      i++
    } else {
      // value is nested below
      if (i + 1 >= lines.length || lines[i + 1].indent <= indent) {
        map[key] = null
        i++
      } else {
        const nested = parseBlock(lines, i + 1, lines[i + 1].indent)
        map[key] = nested.value
        i = nested.nextIndex
      }
    }
  }
  return i
}
