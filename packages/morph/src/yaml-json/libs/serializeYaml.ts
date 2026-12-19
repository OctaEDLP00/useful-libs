import type { Json } from '../../types.js'
import { isScalar } from './isScalar.js'
import { quoteIfNeeded } from './quoteIfNeeded.js'
import { scalarToString } from './scalarToString.js'

/**
 * Serializes a JSON value to YAML lines.
 * @param value - Value to serialize.
 * @param indent - Current indent width in spaces.
 * @param indentSize - Spaces per indent level.
 * @returns YAML lines.
 */
export function serializeYaml(value: Json, indent: number, indentSize: number): Array<string> {
  const pad = ' '.repeat(indent)
  const childPad = ' '.repeat(indent + indentSize)

  if (Array.isArray(value)) {
    if (value.length === 0) return [pad + '[]']
    const out: Array<string> = []
    for (const item of value) {
      if (isScalar(item)) {
        out.push(`${pad}- ${scalarToString(item)}`)
      } else {
        const sub = serializeYaml(item, indent + indentSize, indentSize)
        if (Array.isArray(item)) {
          out.push(`${pad}-`)
          out.push(...sub)
        } else if (item !== null && typeof item === 'object') {
          // object in array: first key inline-ish
          const entries = Object.entries(item)
          const first = entries[0]
          out.push(`${pad}- ${first[0]}: ${scalarToString(first[1] as never)}`)
          for (const [k, v] of entries.slice(1)) {
            if (isScalar(v)) out.push(`${childPad}${k}: ${scalarToString(v)}`)
            else {
              out.push(`${childPad}${k}:`)
              out.push(...serializeYaml(v, indent + indentSize * 2, indentSize))
            }
          }
        }
      }
    }
    return out
  }

  if (value !== null && typeof value === 'object') {
    const out: Array<string> = []
    for (const [k, v] of Object.entries(value as Record<string, Json>)) {
      if (isScalar(v)) {
        out.push(`${pad}${quoteIfNeeded(k)}: ${scalarToString(v)}`)
      } else if (Array.isArray(v)) {
        if (v.length === 0) {
          out.push(`${pad}${quoteIfNeeded(k)}: []`)
        } else {
          out.push(`${pad}${quoteIfNeeded(k)}:`)
          out.push(...serializeYaml(v, indent + indentSize, indentSize))
        }
      } else if (v === null) {
        out.push(`${pad}${quoteIfNeeded(k)}:`)
      } else {
        out.push(`${pad}${quoteIfNeeded(k)}:`)
        out.push(...serializeYaml(v, indent + indentSize, indentSize))
      }
    }
    return out
  }

  return [pad + scalarToString(value)]
}
