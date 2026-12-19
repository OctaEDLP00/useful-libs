import type { GenerateOptions } from './types.js'

/**
 * Creates a sequential id generator.
 *
 * Each call returns the next id of the sequence; counters can be prefixed,
 * zero-padded, stepped and encoded in any radix from 2 to 36 (e.g. base36
 * for compact ids).
 *
 * @param options - Prefix, starting value, padding, step and radix.
 * @returns A function producing the next id.
 * @throws {RangeError} When `radix` is outside 2–36 or `start`/`step`/`pad`
 * are not (non-negative, for `pad`) integers.
 * @example
 * ```ts
 * const next = generateId({ prefix: 'usr_', pad: 4 })
 * next() // 'usr_0000'
 * next() // 'usr_0001'
 *
 * const hex = generateId({ radix: 16, pad: 2 })
 * hex() // '00'
 * ```
 */
export function generateId({
  prefix = '',
  start = 0,
  pad = 0,
  step = 1,
  radix = 10,
}: GenerateOptions = {}): () => string {
  if (!Number.isInteger(radix) || radix < 2 || radix > 36)
    throw new RangeError(`radix must be an integer between 2 and 36, received ${radix}`)
  if (!Number.isInteger(start)) throw new RangeError(`start must be an integer, received ${start}`)
  if (!Number.isInteger(step)) throw new RangeError(`step must be an integer, received ${step}`)
  if (!Number.isInteger(pad) || pad < 0)
    throw new RangeError(`pad must be a non-negative integer, received ${pad}`)

  let value = start
  return () => {
    const id = `${prefix}${value.toString(radix).padStart(pad, '0')}`
    value += step
    return id
  }
}
