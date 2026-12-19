import type { Serializer } from './types.js'

/**
 * Default JSON codec.
 *
 * @example
 * ```ts
 * jsonSerializer.serialize({ a: 1 }) // '{"a":1}'
 * ```
 */
export const jsonSerializer: Serializer = {
  serialize: (value: unknown): string => JSON.stringify(value) as string,
  deserialize: (raw: string): unknown => JSON.parse(raw) as unknown,
}
