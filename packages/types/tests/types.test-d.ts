import { describe, expectTypeOf, it } from 'vitest'
import type {
  Brand,
  DataOnly,
  ExclusiveUnion,
  Merge,
  MergeAll,
  MergeAllWith,
  MergeAllWithDefault,
  OmitedByType,
  Path,
  PathType,
  PickedByType,
  Prettify,
  RequireAtLeastOne,
  RequireExactlyOne,
  ValueOf,
  WithRequired,
} from '../index.js'

describe('Prettify', () => {
  it('flattens an intersection into a single object type', () => {
    type Flat = Prettify<{ a: string } & { b: number }>
    expectTypeOf<Flat>().toExtend<{ a: string; b: number }>()
    expectTypeOf<{ a: string; b: number }>().toExtend<Flat>()
  })
})

describe('Merge', () => {
  it('overrides conflicting keys with U', () => {
    type M = Merge<{ a: string; b: number }, { b: boolean; c: Date }>
    expectTypeOf<M['a']>().toEqualTypeOf<string>()
    expectTypeOf<M['b']>().toEqualTypeOf<boolean>()
    expectTypeOf<M['c']>().toEqualTypeOf<Date>()
    expectTypeOf<M>().toExtend<{ a: string; b: boolean; c: Date }>()
  })
})

describe('MergeAll', () => {
  it('merges a tuple left to right, later elements win', () => {
    type MA = MergeAll<[{ a: string; x: 'A' }, { b: number; x: 'B' }]>
    expectTypeOf<MA['a']>().toEqualTypeOf<string>()
    expectTypeOf<MA['b']>().toEqualTypeOf<number>()
    expectTypeOf<MA['x']>().toEqualTypeOf<'B'>()
  })
})

describe('MergeAllWith', () => {
  it('appends U as the highest-precedence layer', () => {
    type With = MergeAllWith<[{ a: string; x: 'A' }, { b: number; x: 'B' }], { x: 'U'; c: boolean }>
    expectTypeOf<With['a']>().toEqualTypeOf<string>()
    expectTypeOf<With['b']>().toEqualTypeOf<number>()
    expectTypeOf<With['x']>().toEqualTypeOf<'U'>()
    expectTypeOf<With['c']>().toEqualTypeOf<boolean>()
  })

  it('returns U for an empty tuple', () => {
    expectTypeOf<MergeAllWith<[], { fallback: true }>>().toEqualTypeOf<{ fallback: true }>()
  })
})

describe('MergeAllWithDefault', () => {
  it('applies U with the same precedence as MergeAllWith', () => {
    type WithD = MergeAllWithDefault<
      [{ a: string; x: 'A' }, { b: number; x: 'B' }],
      { x: 'U'; c: boolean }
    >
    expectTypeOf<WithD['a']>().toEqualTypeOf<string>()
    expectTypeOf<WithD['b']>().toEqualTypeOf<number>()
    expectTypeOf<WithD['x']>().toEqualTypeOf<'U'>()
    expectTypeOf<WithD['c']>().toEqualTypeOf<boolean>()
  })
})

type Doc = { title: string; meta: { author: { name: string; age: number } } }

describe('Path', () => {
  it('produces every dot-separated path of a nested object', () => {
    expectTypeOf<Path<Doc>>().toEqualTypeOf<
      'title' | 'meta' | 'meta.author' | 'meta.author.name' | 'meta.author.age'
    >()
  })

  it('is never for non-object types', () => {
    expectTypeOf<Path<string>>().toEqualTypeOf<never>()
  })
})

describe('PathType', () => {
  it('resolves the value type at a dot path', () => {
    expectTypeOf<PathType<Doc, 'title'>>().toEqualTypeOf<string>()
    expectTypeOf<PathType<Doc, 'meta.author.age'>>().toEqualTypeOf<number>()
    expectTypeOf<PathType<Doc, 'meta'>>().toExtend<{ author: { name: string; age: number } }>()
  })
})

describe('Brand', () => {
  it('keeps the base type but blocks mixing with plain values', () => {
    type UserId = Brand<string, 'UserId'>
    expectTypeOf<UserId>().toExtend<string>()
    expectTypeOf<Brand<number, 'Age'>>().toExtend<number>()
    expectTypeOf<string>().not.toExtend<UserId>()
  })
})

describe('WithRequired', () => {
  it('makes the selected keys required, the rest keeps its optionality', () => {
    type R = WithRequired<{ a?: string; b?: number }, 'a'>
    expectTypeOf<R['a']>().toEqualTypeOf<string>()
    expectTypeOf<R['b']>().toEqualTypeOf<number | undefined>()
  })
})

type Filtered = { name: string; count: number; run: () => void; flag: boolean }

describe('OmitedByType', () => {
  it('drops every key whose value matches the given type', () => {
    type O = OmitedByType<Filtered, () => void>
    expectTypeOf<O>().toExtend<{ name: string; count: number; flag: boolean }>()
    expectTypeOf<{ name: string; count: number; flag: boolean }>().toExtend<O>()
    expectTypeOf<O>().not.toHaveProperty('run')
    // @ts-expect-error `run` was filtered out
    type _Run = O['run']
  })
})

describe('PickedByType', () => {
  it('keeps only the keys whose value matches the given type', () => {
    type P = PickedByType<Filtered, () => void>
    expectTypeOf<P>().toExtend<{ run: () => void }>()
    expectTypeOf<{ run: () => void }>().toExtend<P>()
    expectTypeOf<P>().not.toHaveProperty('name')
    // @ts-expect-error `name` was filtered out
    type _Name = P['name']
  })
})

describe('ExclusiveUnion', () => {
  type OneOf = ExclusiveUnion<{ a?: number; b?: string }>

  it('accepts exactly one of the keys', () => {
    expectTypeOf<{ a: 1 }>().toExtend<OneOf>()
    expectTypeOf<{ b: 'x' }>().toExtend<OneOf>()
    expectTypeOf<{ a: 1; b: 'x' }>().not.toExtend<OneOf>()
    expectTypeOf<Record<string, never>>().not.toExtend<OneOf>()
  })
})

describe('RequireAtLeastOne', () => {
  type AtLeast = RequireAtLeastOne<{ a?: number; b?: string }>

  it('requires at least one key while keeping the others optional', () => {
    expectTypeOf<{ a: 1 }>().toExtend<AtLeast>()
    expectTypeOf<{ b: 'x' }>().toExtend<AtLeast>()
    expectTypeOf<{ a: 1; b: 'x' }>().toExtend<AtLeast>()
    expectTypeOf<Record<string, never>>().not.toExtend<AtLeast>()
  })
})

describe('RequireExactlyOne', () => {
  type Exactly = RequireExactlyOne<{ a?: number; b?: string; c?: boolean }>

  it('requires exactly one of the keys', () => {
    expectTypeOf<{ a: 1 }>().toExtend<Exactly>()
    expectTypeOf<{ c: true }>().toExtend<Exactly>()
    expectTypeOf<{ a: 1; b: 'x' }>().not.toExtend<Exactly>()
    expectTypeOf<Record<string, never>>().not.toExtend<Exactly>()
  })
})

describe('DataOnly', () => {
  it('strips functions at any depth but keeps Date/RegExp/Error intact', () => {
    type Src = {
      id: number
      when: Date
      run: () => void
      nested: { cb: () => void; keep: string }
    }
    type Clean = DataOnly<Src>
    expectTypeOf<Clean>().toExtend<{ id: number; when: Date; nested: { keep: string } }>()
    expectTypeOf<{ id: number; when: Date; nested: { keep: string } }>().toExtend<Clean>()
    expectTypeOf<Clean>().not.toHaveProperty('run')
    expectTypeOf<Clean['nested']>().not.toHaveProperty('cb')
  })

  it('maps arrays element-wise and is never for a top-level function', () => {
    type WithArr = DataOnly<{ items: Array<{ cb: () => void; v: number }> }>
    expectTypeOf<WithArr['items']>().toExtend<Array<{ v: number }>>()
    expectTypeOf<Array<{ v: number }>>().toExtend<WithArr['items']>()
    expectTypeOf<DataOnly<() => void>>().toEqualTypeOf<never>()
  })
})

describe('ValueOf', () => {
  it('unions every value of a record', () => {
    expectTypeOf<ValueOf<{ a: 1; b: 'x' }>>().toEqualTypeOf<1 | 'x'>()
  })
})
