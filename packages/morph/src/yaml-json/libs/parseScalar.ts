import type { Json } from '../../types.js'
import { findUnquotedComment } from './findUnquotedComment.js'
import { parseFlow } from './parseFlow.js'

/**
 * Parses a scalar string (quoted strings, null/booleans/numbers, flow values).
 * @param raw - Raw scalar text.
 * @returns Parsed JSON value.
 */
export function parseScalar(raw: string): Json {
  let value = raw.trim()
  // strip trailing comment
  const commentIdx = findUnquotedComment(value)
  if (commentIdx >= 0) value = value.slice(0, commentIdx).trim()

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1)
  }

  if (value === '~' || value === 'null' || value === 'Null' || value === 'NULL') return null
  if (value === 'true' || value === 'True' || value === 'TRUE') return true
  if (value === 'false' || value === 'False' || value === 'FALSE') return false

  // YAML 1.2: integers with leading zeros are strings, e.g. "007" is not 7
  if (/^0\d+$/.test(value)) return value
  if (/^-?\d+$/.test(value)) {
    const n = Number(value)
    return Number.isSafeInteger(n) ? n : value
  }
  if (/^-?\d*\.\d+$/.test(value) || /^-?\d+e-?\d+$/i.test(value)) {
    const n = Number(value)
    return Number.isFinite(n) ? n : value
  }

  if (value.startsWith('[') && value.endsWith(']')) return parseFlow(value)
  if (value.startsWith('{') && value.endsWith('}')) return parseFlow(value)

  return value
}
