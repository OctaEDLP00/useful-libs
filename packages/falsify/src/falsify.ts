import type { Args, TruthyFalsy } from './types.js'

/**
 * Checks whether a value counts as falsy, returning `'Falsy'` or `'Truthy'`.
 *
 * Empty values (`0`, `0n`, `''`, `false`, `null`, `undefined`, `[]`, `{}`)
 * and arrays/objects whose items are all falsy return `'Falsy'`;
 * everything else (including `NaN`, functions, and symbols) returns `'Truthy'`.
 *
 * @param args - Value to classify.
 * @returns `'Falsy'` or `'Truthy'`.
 * @example
 * ```ts
 * isFalsy([]) // 'Falsy'
 * isFalsy([1]) // 'Truthy'
 * ```
 */
export function isFalsy(args: Args): TruthyFalsy {
  if (typeof args === 'number') {
    if ((args === 0 || !Number(args)) && !Number.isNaN(args)) return 'Falsy'
  }
  if (typeof args === 'bigint') {
    if (args === 0n) return 'Falsy'
  }
  if (typeof args === 'function') {
    if (args.toString() === '') return 'Falsy'
    return 'Truthy'
  }
  if (typeof args === 'symbol') {
    if (args.toString() === '') return 'Falsy'
    return 'Truthy'
  }
  if (typeof args === 'string') {
    if (args === '' && args.length === 0) return 'Falsy'
  }
  if (typeof args === 'boolean' && args === false) {
    return 'Falsy'
  }
  if (args == null) return 'Falsy'
  if (Array.isArray(args) && args instanceof Array) {
    if (args.length === 0) return 'Falsy'
    if (args.every(value => isFalsy(value) === 'Falsy')) return 'Falsy'
  }
  if (
    typeof args === 'object' &&
    args !== null &&
    !(args instanceof Array) &&
    !Array.isArray(args)
  ) {
    if (Object.keys(args).length === 0) return 'Falsy'
    if (Object.values(args).every(value => isFalsy(value) === 'Falsy')) return 'Falsy'
  }
  return 'Truthy'
}
