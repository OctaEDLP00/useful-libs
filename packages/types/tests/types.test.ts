import { describe, expect, it } from 'vitest'
import * as types from '../index.js'

describe('@useful-libs/types', () => {
  it('is type-only: ships no runtime exports', () => {
    expect(Object.keys(types)).toEqual([])
  })
})
