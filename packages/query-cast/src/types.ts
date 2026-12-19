/**
 * Options to configure the query casting behavior.
 * @template T The target object shape.
 */
export interface QueryCastOptions<T extends object = Record<string, unknown>> {
  /**
   * Automatically convert string representation to native types
   * @default true
   */
  autoCast?: boolean
  /**
   * Custom casting schema or transform functions for specific keys
   */
  schema?: {
    [K in keyof T]?: (value: string | Array<string>) => T[K]
  }
  /**
   * Array handling behavior for comma-separated values
   * @default true
   */
  parseArrays?: boolean
  /**
   * Delimiter used to split array values. Ignored when `parseArrays` is `false`.
   * @default ','
   */
  arrayDelimiter?: string
  /**
   * When `true`, only simple decimal/float strings become numbers, avoiding
   * surprises like `1e5`, `0x10` or `Infinity`.
   * @default false
   */
  strictNumbers?: boolean
  /**
   * Default values applied for keys not present in the query string.
   */
  defaults?: Partial<T>
}

/**
 * Options to configure the query stringify behavior.
 */
export interface QueryStringifyOptions {
  /**
   * Delimiter used to join array values into a single string.
   * @default ','
   */
  arrayDelimiter?: string
  /**
   * Skip keys whose value is `undefined`
   * @default false
   */
  skipUndefined?: boolean
  /**
   * Skip keys whose value is `null`
   * @default false
   */
  skipNull?: boolean
  /**
   * Encode keys and values using `encodeURIComponent`.
   * @default true
   */
  encode?: boolean
}
