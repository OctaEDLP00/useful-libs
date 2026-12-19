import { describe, it, expect } from 'vitest'
import { createStorage, memoryAdapter } from '../index.js'

// Minimal Standard-Schema-shaped stub (zod is not installed;
// the core only consumes `~standard.validate`, sync or async).
function stubSchema<T>(check: (value: unknown) => value is T, message = 'invalid') {
  return {
    '~standard': {
      version: 1 as const,
      vendor: 'test-stub',
      validate: (value: unknown) => (check(value) ? { value } : { issues: [{ message }] }),
    },
  }
}

const isUser = (v: unknown): v is { name: string } =>
  typeof v === 'object' && v !== null && typeof (v as { name?: unknown }).name === 'string'
const UserSchema = stubSchema(isUser, 'expected { name: string }')

describe('createStorage basics (default memory adapter)', () => {
  it('should return undefined for missing keys', async () => {
    const storage = createStorage()
    await expect(storage.get('missing')).resolves.toBeUndefined()
  })

  it('should round-trip values', async () => {
    const storage = createStorage()
    await storage.set('user', { name: 'Ada' })
    await expect(storage.get('user')).resolves.toEqual({ name: 'Ada' })
  })

  it('should overwrite values', async () => {
    const storage = createStorage()
    await storage.set('n', 1)
    await storage.set('n', 2)
    await expect(storage.get('n')).resolves.toBe(2)
  })

  it('should remove keys', async () => {
    const storage = createStorage()
    await storage.set('k', 'v')
    await storage.remove('k')
    await expect(storage.get('k')).resolves.toBeUndefined()
  })

  it('should isolate instances by default', async () => {
    const a = createStorage()
    const b = createStorage()
    await a.set('k', 'a-value')
    await expect(b.get('k')).resolves.toBeUndefined()
  })
})

describe('shared adapter', () => {
  it('should share data through the same adapter instance', async () => {
    const adapter = memoryAdapter()
    const a = createStorage({ adapter })
    const b = createStorage({ adapter })
    await a.set('k', 'shared')
    await expect(b.get('k')).resolves.toBe('shared')
  })
})

describe('define() entries', () => {
  it('should return the default when missing', async () => {
    const storage = createStorage()
    const counter = storage.define('counter', { default: 0 })
    await expect(counter.get()).resolves.toBe(0)
  })

  it('should round-trip through the entry', async () => {
    const storage = createStorage()
    const user = storage.define('user', { default: { name: '?' } })
    await user.set({ name: 'Ada' })
    await expect(user.get()).resolves.toEqual({ name: 'Ada' })
    await expect(storage.get('user')).resolves.toEqual({ name: 'Ada' })
  })

  it('should fall back to default after remove', async () => {
    const storage = createStorage()
    const counter = storage.define('counter', { default: 0 })
    await counter.set(5)
    await counter.remove()
    await expect(counter.get()).resolves.toBe(0)
  })

  it('should apply update() against current or default', async () => {
    const storage = createStorage()
    const counter = storage.define('counter', { default: 0 })
    await counter.update(n => n + 1)
    await counter.update(n => n + 1)
    await expect(counter.get()).resolves.toBe(2)
  })
})

describe('schemas (Standard Schema stub)', () => {
  it('should accept valid values on set', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await storage.set('user', { name: 'Ada' })
    await expect(storage.get('user')).resolves.toEqual({ name: 'Ada' })
  })

  it('should throw on invalid set', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await expect(storage.set('user', { name: 42 })).rejects.toThrow(/user/)
  })

  it('should throw on invalid stored data', async () => {
    const adapter = memoryAdapter()
    const plain = createStorage({ adapter })
    await plain.set('user', 'just-a-string')
    const guarded = createStorage({ adapter, schemas: { user: UserSchema } })
    await expect(guarded.get('user')).rejects.toThrow(/user/)
  })
})

describe('serializers', () => {
  it('should round-trip through a custom serializer', async () => {
    const prefixed = {
      serialize: (value: unknown) => `X:${JSON.stringify(value)}`,
      deserialize: (raw: string) => JSON.parse(raw.slice(2)),
    }
    const storage = createStorage({ serializer: prefixed })
    await storage.set('k', { a: 1 })
    await expect(storage.get('k')).resolves.toEqual({ a: 1 })
  })
})

describe('versions + migrations', () => {
  it('should migrate stored data in ascending order', async () => {
    const adapter = memoryAdapter()
    const v1 = createStorage({ adapter, version: 1 })
    await v1.set('user', { name: 'Ada' })

    const order: Array<number> = []
    const v3 = createStorage({
      adapter,
      version: 3,
      migrations: {
        2: (data: unknown) => {
          order.push(2)
          return { ...(data as object), role: 'user' }
        },
        3: (data: unknown) => {
          order.push(3)
          return { ...(data as object), active: true }
        },
      },
    })
    await expect(v3.get('user')).resolves.toEqual({
      name: 'Ada',
      role: 'user',
      active: true,
    })
    expect(order).toEqual([2, 3])
  })

  it('should persist migrated data (migrations run once)', async () => {
    const adapter = memoryAdapter()
    const v1 = createStorage({ adapter, version: 1 })
    await v1.set('k', 'old')

    let runs = 0
    const v2 = createStorage({
      adapter,
      version: 2,
      migrations: {
        2: (data: unknown) => {
          runs++
          return `${data}!`
        },
      },
    })
    await expect(v2.get('k')).resolves.toBe('old!')
    await expect(v2.get('k')).resolves.toBe('old!')
    expect(runs).toBe(1)
  })

  it('should store plain values without version configured', async () => {
    const storage = createStorage()
    await storage.set('k', { a: 1 })
    await expect(storage.get('k')).resolves.toEqual({ a: 1 })
  })
})
