import { describe, it, expect } from 'vitest'
import { createStorage } from '../index.js'
import { z } from '../src/integrations/zod.js'
import { v } from '../src/integrations/valibot.js'
import { type } from '../src/integrations/arktype.js'

describe('zod integration', () => {
  const UserSchema = z.object({ name: z.string() })

  it('should accept valid values', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await storage.set('user', { name: 'Ada' })
    await expect(storage.get('user')).resolves.toEqual({ name: 'Ada' })
  })

  it('should reject invalid values', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await expect(storage.set('user', { name: 42 })).rejects.toThrow(/user/)
  })
})

describe('valibot integration', () => {
  const UserSchema = v.object({ name: v.string() })

  it('should accept valid values', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await storage.set('user', { name: 'Ada' })
    await expect(storage.get('user')).resolves.toEqual({ name: 'Ada' })
  })

  it('should reject invalid values', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await expect(storage.set('user', { name: 42 })).rejects.toThrow(/user/)
  })
})

describe('arktype integration', () => {
  const UserSchema = type({ name: 'string' })

  it('should accept valid values', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await storage.set('user', { name: 'Ada' })
    await expect(storage.get('user')).resolves.toEqual({ name: 'Ada' })
  })

  it('should reject invalid values', async () => {
    const storage = createStorage({ schemas: { user: UserSchema } })
    await expect(storage.set('user', { name: 42 })).rejects.toThrow(/user/)
  })
})
