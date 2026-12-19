import type { Json } from '../../types.js'
import { quoteKey } from './quoteKey.js'
import { schemaType } from './schemaType.js'

/**
 * Converts one JSON Schema node to a TS type string.
 * @param schema - JSON Schema object.
 * @param name - Property name (unused for most nodes, used for recursion context).
 * @param depth - Indent depth.
 * @returns TS type string.
 */
export function tsNode(schema: Record<string, Json>, name: string, depth: number): string {
  const pad = '  '.repeat(depth)

  if (schema.oneOf || schema.anyOf) {
    const variants = (schema.oneOf ?? schema.anyOf) as Array<Record<string, Json>>
    const inner = variants
      .map(v => tsNode(v, '', depth + 1))
      .map(s => `${pad}  ${s.replace(/\n/g, '\n' + pad + '  ')}`)
      .join('\n')
    return `\n${inner}\n${pad}`
  }

  if (schema['$ref']) {
    return String(schema['$ref']).replace(/^#\/definitions\/(.+)$/, '$1')
  }

  const tsType = schemaType(schema)
  if (schema.type === 'object' || schema.properties) {
    const props = schema.properties as Record<string, Record<string, Json>>
    const required = new Set((schema.required as Array<string>) ?? [])
    const entries = Object.entries(props ?? {})
    if (entries.length === 0) return 'Record<string, unknown>'
    const lines: Array<string> = ['{']
    for (const [key, propSchema] of entries) {
      const opt = required.has(key) ? '' : '?'
      lines.push(`${pad}  ${quoteKey(key)}${opt}: ${tsNode(propSchema, key, depth + 1)}`)
    }
    if (schema.additionalProperties) {
      lines.push(`${pad}  [key: string]: unknown`)
    }
    lines.push(`${pad}}`)
    return lines.join('\n')
  }

  if (tsType === 'Array' || schema.items) {
    const item = schema.items as Record<string, Json>
    const inner = item ? tsNode(item, '', depth + 1) : 'unknown'
    return `Array<${inner.replace(/\n/g, ' ')}>`
  }

  return tsType
}
