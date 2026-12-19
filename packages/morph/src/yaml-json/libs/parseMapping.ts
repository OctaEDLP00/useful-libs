import type { BlockResult, Json, Line } from '../../types.js'
import { parseMapRest } from './parseMapRest.js'

/**
 * Parses a block mapping at the given indent.
 * @param lines - Prepared lines.
 * @param start - Start index.
 * @param indent - Expected indent level.
 * @returns Parsed mapping and next unconsumed index.
 */
export function parseMapping(lines: Array<Line>, start: number, indent: number): BlockResult {
  const map: Record<string, Json> = {}
  const next = parseMapRest(lines, start, indent, map)
  return { value: map, nextIndex: next }
}
