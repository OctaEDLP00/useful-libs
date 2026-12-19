export type Prettify<T> = { [K in keyof T]: T[K] } & {}

export type Merge<T, U> = Prettify<Omit<T, keyof U> & U>

export type MergeAll<T extends Array<object>> =
  T extends [infer F, ...infer R] ? Merge<F, MergeAll<R extends Array<object> ? R : []>> : unknown

export type MergeAllWith<T extends Array<object>, U> =
  T extends [infer F, ...infer R] ? Merge<F, MergeAllWith<R extends Array<object> ? R : [], U>> : U

export type MergeAllWithDefault<T extends Array<object>, U> =
  T extends [infer F, ...infer R] ?
    Merge<F, MergeAllWithDefault<R extends Array<object> ? R : [], U>>
  : U

export type Path<T> =
  T extends object ?
    {
      [K in keyof T]: K extends string ?
        T[K] extends object ?
          `${K}` | `${K}.${Path<T[K]>}`
        : `${K}`
      : never
    }[keyof T]
  : never

export declare const _: unique symbol
export type Brand<T, S extends string> = T & { readonly [_]: S }

export type WithRequired<T, K extends keyof T> = T & Required<Pick<T, K>>

export type OmitedByType<T, ValueType> = {
  [K in keyof T as T[K] extends ValueType ? never : K]: T[K]
}

export type PickedByType<T, ValueType> = {
  [K in keyof T as T[K] extends ValueType ? K : never]: T[K]
}

export type ExclusiveUnion<T, Keys extends keyof T = keyof T> =
  Keys extends keyof T ? Required<Pick<T, Keys>> & Partial<Record<Exclude<keyof T, Keys>, never>>
  : never

export type RequireAtLeastOne<T> = {
  [K in keyof T]: Required<Pick<T, K>> & Partial<Omit<T, K>>
}[keyof T]

export type PathType<T, P extends Path<T>> =
  P extends `${infer Key}.${infer Rest}` ?
    Key extends keyof T ?
      Rest extends Path<T[Key]> ?
        PathType<T[Key], Rest>
      : never
    : never
  : P extends keyof T ? T[P]
  : never

type Builtin = Date | RegExp | Error

export type DataOnly<T> =
  T extends Builtin ? T
  : T extends (...args: Array<unknown>) => unknown ? never
  : T extends Array<infer U> ? Array<DataOnly<U>>
  : T extends object ?
    {
      [K in keyof T as T[K] extends (...args: Array<unknown>) => unknown ? never : K]: DataOnly<
        T[K]
      >
    }
  : T

export type RequireExactlyOne<T, Keys extends keyof T = keyof T> = Pick<T, Exclude<keyof T, Keys>> &
  {
    [K in Keys]: Required<Pick<T, K>> & Partial<Record<Exclude<Keys, K>, never>>
  }[Keys]

export type ValueOf<T extends Record<PropertyKey, unknown>> = T[keyof T]
