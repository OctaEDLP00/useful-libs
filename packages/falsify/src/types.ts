/** Classification returned by {@link isFalsy}. */
type TruthyFalsy = 'Truthy' | 'Falsy'
/** Values accepted by {@link isFalsy}. */
type Args =
  | number
  | symbol
  | string
  | boolean
  | undefined
  | null
  | Array<unknown>
  | object
  | bigint
  | Map<string, unknown>
  | Set<unknown>
  | Date
  | ((...args: Array<unknown>) => unknown)

export type { TruthyFalsy, Args }
