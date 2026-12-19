import type { StringValue, Options, DataUnit } from './types.js'

const b = 1
const kb = b * 1024
const mb = kb * 1024
const gb = mb * 1024
const tb = gb * 1024
const pb = tb * 1024

const unitFactors: Record<DataUnit, number> = {
  b,
  byte: b,
  bytes: b,
  k: kb,
  kb,
  kbs: kb,
  kilobyte: kb,
  kilobytes: kb,
  m: mb,
  mb,
  mbs: mb,
  megabyte: mb,
  megabytes: mb,
  g: gb,
  gb,
  gbs: gb,
  gigabyte: gb,
  gigabytes: gb,
  t: tb,
  tb,
  tbs: tb,
  terabyte: tb,
  terabytes: tb,
  p: pb,
  pb,
  pbs: pb,
  petabyte: pb,
  petabytes: pb,
}

/**
 * Parse a size string to bytes, or format bytes to a size string.
 *
 * @param value Size string (e.g. `"1 KB"`) to parse, or byte count to format.
 * @param options Pass `{ long: true }` to format with long unit names.
 * @returns Bytes when `value` is a string, otherwise a formatted string.
 * @throws Error if `value` is not a non-empty string or a number.
 * @example
 * ```ts
 * b2('1 KB') // 1024
 * b2(1024) // '1 KB'
 * ```
 */
export function b2(value: StringValue, options?: Options): number
export function b2(value: number, options?: Options): string
export function b2(value: StringValue | number, options?: Options): number | string {
  if (typeof value === 'string') {
    return parse(value)
  } else if (typeof value === 'number') {
    return format(value, options)
  }
  throw new Error(
    `Value provided to b2() must be a string or number. value=${JSON.stringify(value)}`,
  )
}

/**
 * Parse a size string to bytes.
 *
 * @param str Size string (e.g. `"1.5 MB"`, `"1024"`, `"2 kb"`).
 * @returns The parsed value in bytes, or `NaN` if the string can't be
 * parsed.
 * @throws Error if `str` is not a string with length between 1 and 100.
 * @example
 * ```ts
 * parse('1 KB') // 1024
 * ```
 */
export function parse(str: string): number {
  if (typeof str !== 'string' || str.length === 0 || str.length > 100) {
    throw new Error(
      `Value provided to b2.parse() must be a string with length between 1 and 100. value=${JSON.stringify(str)}`,
    )
  }

  const match =
    /^(?<value>-?\d*\.?\d+) *(?<unit>bytes?|b|kilobytes?|kbs?|k|megabytes?|mbs?|m|gigabytes?|gbs?|g|terabytes?|tbs?|t|petabytes?|pbs?|p)?$/i.exec(
      str,
    )

  if (!match?.groups) {
    return NaN
  }

  // Named capture groups need to be manually typed today.
  // https://github.com/microsoft/TypeScript/issues/32098
  const { value, unit } = match.groups as {
    value: string
    unit: string | undefined
  }

  const n = parseFloat(value)

  if (unit === undefined) {
    return n
  }

  const matchUnit = unit.toLowerCase() as DataUnit

  /**
   * istanbul ignore next - the regex above guarantees a known unit, but keep
   * the guard in case a future unit is added to the regex before the map
   */
  const factor = unitFactors[matchUnit]
  if (factor === undefined) {
    throw new Error(`Unknown unit "${unit}" provided to b2.parse(). value=${JSON.stringify(str)}`)
  }

  return n * factor
}

/**
 * Parse a typesafe {@link StringValue} to bytes.
 *
 * @param value A typesafe StringValue (e.g. `"1 KB"`) to parse to bytes.
 * @returns The parsed value in bytes, or `NaN` if the string can't be
 * parsed.
 * @example
 * ```ts
 * parseStrict('1 KB') // 1024
 * ```
 */
export function parseStrict(value: StringValue): number {
  return parse(value)
}

/**
 * Long format for data storage units.
 *
 * @param {number} bytes Total size in bytes.
 * @returns {StringValue} Formatted string.
 */
function fmtLong(bytes: number): StringValue {
  const bytesAbs = Math.abs(bytes)

  if (bytesAbs >= pb) {
    return plural(bytes, bytesAbs, pb, 'petabyte')
  }
  if (bytesAbs >= tb) {
    return plural(bytes, bytesAbs, tb, 'terabyte')
  }
  if (bytesAbs >= gb) {
    return plural(bytes, bytesAbs, gb, 'gigabyte')
  }
  if (bytesAbs >= mb) {
    return plural(bytes, bytesAbs, mb, 'megabyte')
  }
  if (bytesAbs >= kb) {
    return plural(bytes, bytesAbs, kb, 'kilobyte')
  }
  return plural(bytes, bytesAbs, b, 'byte')
}

/**
 * Short format for data storage units.
 *
 * @param {number} bytes - Total size in bytes.
 * @returns {string} Formatted string.
 */
function fmtShort(bytes: number): string {
  const bytesAbs = Math.abs(bytes)

  if (bytesAbs >= pb) {
    return `${Math.round(bytes / pb)} PB`
  }
  if (bytesAbs >= tb) {
    return `${Math.round(bytes / tb)} TB`
  }
  if (bytesAbs >= gb) {
    return `${Math.round(bytes / gb)} GB`
  }
  if (bytesAbs >= mb) {
    return `${Math.round(bytes / mb)} MB`
  }
  if (bytesAbs >= kb) {
    return `${Math.round(bytes / kb)} KB`
  }
  return `${bytes} B`
}

/**
 * Format a byte count as a size string.
 *
 * @param bytes Total size in bytes.
 * @param options Pass `{ long: true }` for long unit names (e.g. `"1 kilobyte"`).
 * @returns The formatted string (e.g. `"1 KB"`).
 * @throws Error if `bytes` is not a finite number.
 * @example
 * ```ts
 * format(1024) // '1 KB'
 * ```
 */
export function format(bytes: number, options?: Options): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes)) {
    throw new Error('Value provided to b2.format() must be of type number.')
  }

  return options?.long ? fmtLong(bytes) : fmtShort(bytes)
}

/**
 * Formats a value with its singular or plural unit name based on the calculated count.
 *
 * @param {number} value The total magnitude value.
 * @param {number} valueAbs The absolute magnitude value used for threshold checks.
 * @param {number} unitSize The size of the base unit in bytes.
 * @param {string} unitName The singular name of the unit.
 * @returns {StringValue} The formatted string containing value and unit.
 */
function plural(value: number, valueAbs: number, unitSize: number, unitName: string): StringValue {
  const isPlural = valueAbs >= unitSize * 1.5
  return `${Math.round(value / unitSize)} ${unitName}${isPlural ? 's' : ''}` as StringValue
}
