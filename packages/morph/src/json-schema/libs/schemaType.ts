import type { Json } from '../../types.js'

/**
 * Maps a JSON Schema node to its TS type name.
 * @param schema - JSON Schema object.
 * @returns TS type string.
 */
export function schemaType(schema: Record<string, Json>): string {
  const type = schema.type as string | undefined
  switch (type) {
    case 'string':
      if (schema.enum)
        return (schema.enum as Array<string>).map((e: string) => JSON.stringify(e)).join(' | ')
      return 'string'
    case 'number':
    case 'integer':
      return 'number'
    case 'boolean':
      return 'boolean'
    case 'null':
      return 'null'
    case 'array':
      return 'Array<unknown>'
    case 'object':
      return 'Record<string, unknown>'
    default:
      if (schema.enum)
        return (schema.enum as Array<unknown>).map((e: unknown) => JSON.stringify(e)).join(' | ')
      return 'unknown'
  }
}
