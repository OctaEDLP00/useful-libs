import type { Json, JsonToYamlOptions } from '../types.js'
import { parseBlock } from './libs/parseBlock.js'
import { prepareLines } from './libs/prepareLines.js'
import { serializeYaml } from './libs/serializeYaml.js'

// ---------------------------------------------------------------------------
// YAML <-> JSON
// ---------------------------------------------------------------------------

/**
 * Convert a YAML string to a JSON value.
 *
 * Supports the common YAML subset: nested mappings, sequences, block and
 * flow style, scalars (strings, numbers, booleans, null), and inline
 * comments. Anchors/aliases and multi-document streams are not supported.
 *
 * @param yaml - The YAML string.
 * @returns The parsed JSON value.
 *
 * @example
 * ```ts
 * YAMLtoJSON('name: Ada\nage: 36') // => { name: 'Ada', age: 36 }
 * ```
 */
export function YAMLtoJSON(yaml: string): Json {
  const lines = prepareLines(yaml)
  const result = parseBlock(lines, 0, 0).value
  return result
}

/**
 * Convert a JSON value to a YAML string.
 *
 * @param json - The JSON value to serialize.
 * @param options - Serialization options.
 * @returns The YAML string.
 *
 * @example
 * ```ts
 * JSONtoYAML({ name: 'Ada', age: 36 }) // => 'name: Ada\nage: 36'
 * ```
 */
export function JSONtoYAML(json: Json, options: JsonToYamlOptions = {}): string {
  const indent = options.indent ?? 2
  return serializeYaml(json, 0, indent).join('\n')
}
