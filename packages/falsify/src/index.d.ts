type TruthyFalsy = 'Truthy' | 'Falsy'
type Args =
  | number
  | Function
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

export type { TruthyFalsy, Args }
