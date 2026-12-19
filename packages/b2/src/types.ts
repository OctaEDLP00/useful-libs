/**
 * Type representing Bytes variants.
 *
 * @typedef {('bytes' | 'byte' | 'b')} Bytes
 */
export type Bytes = 'bytes' | 'byte' | 'b'

/**
 * Type representing Kilobytes variants.
 *
 * @typedef {('kilobytes' | 'kilobyte' | 'kbs' | 'kb' | 'k')} Kilobytes
 */
export type Kilobytes = 'kilobytes' | 'kilobyte' | 'kbs' | 'kb' | 'k'

/**
 * Type representing Megabytes variants.
 *
 * @typedef {('megabytes' | 'megabyte' | 'mbs' | 'mb' | 'm')} Megabytes
 */
export type Megabytes = 'megabytes' | 'megabyte' | 'mbs' | 'mb' | 'm'

/**
 * Type representing Gigabytes variants.
 *
 * @typedef {('gigabytes' | 'gigabyte' | 'gbs' | 'gb' | 'g')} Gigabytes
 */
export type Gigabytes = 'gigabytes' | 'gigabyte' | 'gbs' | 'gb' | 'g'

/**
 * Type representing Terabytes variants.
 *
 * @typedef {('terabytes' | 'terabyte' | 'tbs' | 'tb' | 't')} Terabytes
 */
export type Terabytes = 'terabytes' | 'terabyte' | 'tbs' | 'tb' | 't'

/**
 * Type representing Petabytes variants.
 *
 * @typedef {('petabytes' | 'petabyte' | 'pbs' | 'pb' | 'p')} Petabytes
 */
export type Petabytes = 'petabytes' | 'petabyte' | 'pbs' | 'pb' | 'p'

/**
 * Union of all digital storage unit variants.
 *
 * @typedef {(Bytes | Kilobytes | Megabytes | Gigabytes | Terabytes | Petabytes)} DataUnits
 */
export type DataUnit = Bytes | Kilobytes | Megabytes | Gigabytes | Terabytes | Petabytes

/**
 * Any-cased unit accepted by {@link StringValue} (lowercase, capitalized, or uppercase).
 */
export type UnitAnyCase = Capitalize<DataUnit> | Uppercase<DataUnit> | DataUnit

/**
 * Typesafe string accepted by {@link parseStrict} and returned by long formatting.
 *
 * Either a bare number (`"1024"`) or a number plus unit (`"1KB"`, `"1 KB"`).
 */
export type StringValue = `${number}` | `${number}${UnitAnyCase}` | `${number} ${UnitAnyCase}`

/**
 * Options for {@link format} and {@link b2}.
 */
export interface Options {
  /**
   * Set to `true` to use verbose formatting. Defaults to `false`.
   */
  long?: boolean
}
