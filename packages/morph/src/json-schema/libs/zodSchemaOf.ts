import type { Json } from '../../types.js'
import { extractSingleArg } from './extractSingleArg.js'
import { splitTopLevel } from './splitTopLevel.js'
import { topLevelArray } from './topLevelArray.js'

/**
 * Converts a Zod expression string to a JSON Schema object.
 * @param src - Zod expression starting with `z.`.
 * @returns JSON Schema object.
 */
export function zodSchemaOf(src: string): Record<string, Json> {
  const s = src.trim()

  // modifiers
  let base = s
  let optional = false
  let nullable = false
  const optMatch = s.match(/^(.+)\.optional\(\)$/)
  const nulMatch = s.match(/^(.+)\.nullable\(\)$/)
  const nullishMatch = s.match(/^(.+)\.nullish\(\)$/)
  if (optMatch && !optional) {
    base = optMatch[1]
    optional = true
  }
  if (nulMatch && !nullable) {
    base = nulMatch[1]
    nullable = true
  }
  if (nullishMatch) {
    base = nullishMatch[1]
    optional = true
    nullable = true
  }

  const m = base.match(/^z\.(\w+)\((.*)\)$/)
  if (!m) return {}

  const builder = m[1]
  const args = m[2]

  let schema: Record<string, Json>
  switch (builder) {
    case 'string':
      schema = { type: 'string' }
      break
    case 'number':
      schema = { type: 'number' }
      break
    case 'boolean':
      schema = { type: 'boolean' }
      break
    case 'date':
      schema = { type: 'string', format: 'date-time' }
      break
    case 'null':
      schema = { type: 'null' }
      break
    case 'any':
    case 'unknown':
      schema = {}
      break
    case 'enum':
      schema = { enum: topLevelArray(args) as Array<Json> }
      break
    case 'array':
      schema = { type: 'array', items: zodSchemaOf(extractSingleArg(args)) }
      break
    case 'object': {
      const fields = extractSingleArg(args)
        .replace(/^\s*{/, '')
        .replace(/\}\s*$/, '')
      const props: Record<string, Json> = {}
      const required: Array<string> = []
      const entries = splitTopLevel(fields, ',')
      for (const entry of entries) {
        const trimmed = entry.trim()
        const keyM = trimmed.match(/^\s*["']?([^"':]+)["']?\s*:\s*([\s\S]+)$/)
        if (!keyM) continue
        const key = keyM[1].trim()
        const val = keyM[2].trim()
        const valOpt = /\.optional\(\)$/.test(val) || /\.nullish\(\)$/.test(val)
        props[key] = zodSchemaOf(val)
        if (!valOpt && required.indexOf(key) < 0) required.push(key)
      }
      schema = { type: 'object', properties: props }
      if (required.length) schema.required = required
      break
    }
    case 'union': {
      const variants = splitTopLevel(extractSingleArg(args), ',').map(v => zodSchemaOf(v.trim()))
      // detect enum-ish union of literals? keep anyOf
      schema = { anyOf: variants }
      break
    }
    case 'record':
      schema = { type: 'object', additionalProperties: zodSchemaOf(extractSingleArg(args)) }
      break
    default:
      schema = {}
  }

  if (nullable && schema.type) schema.nullable = true
  if (
    optional &&
    (schema.type || schema.anyOf || schema.enum) &&
    typeof schema.required === 'undefined'
  ) {
    // optionality affects object fields, handled there
  }
  return schema
}
