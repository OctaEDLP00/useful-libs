import type { Json, SchemaToTsOptions } from '../types.js'
import { tsNode } from './libs/tsNode.js'
import { tsSchemaOf } from './libs/tsSchemaOf.js'
import { zodNode } from './libs/zodNode.js'
import { zodSchemaOf } from './libs/zodSchemaOf.js'

// ---------------------------------------------------------------------------
// JSON Schema <-> TypeScript
// ---------------------------------------------------------------------------

/**
 * Convert a JSON Schema (draft-07 subset) to a TypeScript definition string.
 *
 * Supports `type`, `properties`, `items`, `required`, `enum`, `$ref`,
 * `additionalProperties`, `oneOf`/`anyOf` and array/object unions.
 *
 * @param schema - The JSON Schema object.
 * @param options - Conversion options.
 * @returns A TypeScript interface/type declaration string.
 *
 * @example
 * ```ts
 * JSONSchematoTSDefinition({
 *   type: 'object',
 *   properties: { name: { type: 'string' }, age: { type: 'number' } },
 *   required: ['name'],
 * })
 * // => 'export interface Root {\n  name: string\n  age?: number\n}'
 * ```
 */
export function JSONSchematoTSDefinition(
  schema: Record<string, Json>,
  options: SchemaToTsOptions = {},
): string {
  const rootName = options.rootName ?? 'Root'
  const lines = tsNode(schema, rootName, 0)
  if (schema.type === 'object' || schema.properties) {
    return `export interface ${rootName} ${lines}`
  }
  return `export type ${rootName} = ${lines}`
}

/**
 * Generate a minimal JSON Schema (draft-07) from a TypeScript type string.
 *
 * This is a heuristic converter that understands a practical subset of TS
 * type syntax: primitives, `null`, arrays (`T[]` / `Array<T>`), object
 * literals (`{ a: string, b?: number }`), unions of primitives, and `unknown`.
 *
 * @param ts - The TypeScript type source.
 * @returns A JSON Schema object.
 *
 * @example
 * ```ts
 * TSDefinitiontoJSONSchema('{ name: string; age?: number }')
 * // => { type: 'object', properties: {...}, required: ['name'] }
 * ```
 */
export function TSDefinitiontoJSONSchema(ts: string): Record<string, Json> {
  return tsSchemaOf(ts.trim())
}

// ---------------------------------------------------------------------------
// JSON Schema <-> Zod
// ---------------------------------------------------------------------------

/**
 * Convert a JSON Schema (draft-07 subset) to a Zod schema definition string.
 *
 * Outputs a chain like `z.object({ a: z.string().optional() })` that can be
 * evaluated where `zod` is available. No zod dependency is imported; the
 * string is returned as-is.
 *
 * @param schema - The JSON Schema object.
 * @param options - Conversion options.
 * @returns A Zod schema expression string.
 *
 * @example
 * ```ts
 * JSONSchematoZodDefinition({
 *   type: 'object',
 *   properties: { name: { type: 'string' } },
 *   required: ['name'],
 * })
 * // => 'z.object({ name: z.string() })'
 * ```
 */
export function JSONSchematoZodDefinition(
  schema: Record<string, Json>,
  options: { prefix?: string } = {},
): string {
  const prefix = options.prefix ?? 'z'
  return zodNode(schema, prefix)
}

/**
 * Heuristically convert a Zod schema chain (e.g. `z.string()`,
 * `z.object({ a: z.number() }).optional()`) into a JSON Schema.
 *
 * Understands the common builders: `string`, `number`, `boolean`, `date`,
 * `null`, `enum([...])`, `array(...)`, `object({...})`, `record(...)`,
 * `union([...])`, and modifiers `.optional()`, `.nullable()`, `.nullish()`.
 *
 * @param zod — The Zod expression string starting with `z.`.
 * @returns A JSON Schema object.
 */
export function ZodDefinitiontoJSONSchema(zod: string): Record<string, Json> {
  return zodSchemaOf(zod.trim())
}
