import type { Json } from '../../types.js'

/**
 * Converts one JSON Schema node to a Zod expression string.
 * @param schema - JSON Schema object.
 * @param prefix - Zod namespace prefix (e.g. `'z'`).
 * @returns Zod expression string.
 */
export function zodNode(schema: Record<string, Json>, prefix: string): string {
  if (schema.oneOf || schema.anyOf) {
    const variants = (schema.oneOf ?? schema.anyOf) as Array<Record<string, Json>>
    const union = variants.map(v => zodNode(v, prefix)).join(', ')
    return `${prefix}.union([${union}])`
  }

  const type = schema.type as string | undefined
  const nullable = (schema as Record<string, Json>).nullable === true

  if (schema['$ref']) {
    const name = String(schema['$ref']).replace(/^#\/definitions\/(.+)$/, '')
    return name
  }

  let expr: string
  switch (type) {
    case 'string':
      expr = `${prefix}.string()`
      if (schema.enum)
        expr = `${prefix}.enum([${(schema.enum as Array<string>).map(e => JSON.stringify(e)).join(', ')}])`
      break
    case 'number':
    case 'integer':
      expr = `${prefix}.number()`
      break
    case 'boolean':
      expr = `${prefix}.boolean()`
      break
    case 'null':
      expr = `${prefix}.null()`
      break
    case 'array':
      expr = `${prefix}.array(${schema.items ? zodNode(schema.items as Record<string, Json>, prefix) : `${prefix}.any()`})`
      break
    case 'object':
    case undefined:
      if (schema.properties) {
        const props = schema.properties as Record<string, Record<string, Json>>
        const required = new Set((schema.required as Array<string>) ?? [])
        const fields = Object.entries(props)
          .map(([k, ps]) => {
            const inner = zodNode(ps, prefix)
            return `  ${JSON.stringify(k)}: ${required.has(k) ? inner : `${inner}.optional()`}`
          })
          .join(',\n')
        expr = `${prefix}.object({\n${fields}\n})`
        if (schema.additionalProperties) expr = `${expr}.catchall(${prefix}.unknown())`
      } else if (schema.additionalProperties) {
        expr = `${prefix}.record(${zodNode(schema.additionalProperties as Record<string, Json>, prefix)})`
      } else {
        expr = `${prefix}.object({})`
      }
      break
    default:
      if (schema.enum) {
        expr = `${prefix}.enum([${(schema.enum as Array<string>).map(e => JSON.stringify(e)).join(', ')}])`
      } else {
        expr = `${prefix}.any()`
      }
  }

  if (nullable && !expr.includes(`.nullable()`)) expr = `${expr}.nullable()`
  return expr
}
