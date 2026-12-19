import { describe, expect, it, vi } from 'vitest'
import {
  createPermissionManager,
  createRegistry,
  PermissionAdapterError,
  type PermissionAdapter,
} from '../src/index.js'

function createAdapter(
  overrides: Partial<PermissionAdapter> & { name: string },
): PermissionAdapter {
  return {
    isSupported: () => true,
    query: async () => ({ state: 'prompt', supported: true }),
    ...overrides,
  }
}

describe('createRegistry', () => {
  it('should register, look up, list and unregister adapters', () => {
    const adapter = createAdapter({ name: 'feature' })
    const registry = createRegistry([adapter])

    expect(registry.has('feature')).toBe(true)
    expect(registry.getAdapter('feature')).toBe(adapter)
    expect(registry.names()).toEqual(['feature'])
    expect(registry.unregister('feature')).toBe(true)
    expect(registry.unregister('feature')).toBe(false)
    expect(registry.has('feature')).toBe(false)
  })

  it('should clear every adapter', () => {
    const registry = createRegistry([createAdapter({ name: 'a' }), createAdapter({ name: 'b' })])

    registry.clear()

    expect(registry.names()).toEqual([])
  })

  it('should reject duplicate names unless replace is requested', () => {
    const registry = createRegistry()
    const first = createAdapter({ name: 'dup' })
    const second = createAdapter({ name: 'dup' })
    registry.register(first)

    expect(() => registry.register(second)).toThrow(PermissionAdapterError)

    registry.register(second, { replace: true })
    expect(registry.getAdapter('dup')).toBe(second)
  })

  it('should reject adapters without a name, query or isSupported', () => {
    const registry = createRegistry()

    expect(() => registry.register({ name: '' } as PermissionAdapter)).toThrow(
      PermissionAdapterError,
    )
    expect(() =>
      registry.register({ name: 'x', isSupported: () => true } as unknown as PermissionAdapter),
    ).toThrow(/query/)
    expect(() =>
      registry.register({
        name: 'x',
        query: async () => ({ state: 'prompt', supported: true }),
      } as unknown as PermissionAdapter),
    ).toThrow(/isSupported/)
  })
})

describe('createPermissionManager registration', () => {
  it('should register built-ins by default and allow opting out', () => {
    expect(createPermissionManager().names()).toContain('geolocation')
    expect(createPermissionManager({ builtins: false }).names()).toEqual([])
  })

  it('should register custom adapters and replace built-ins with the same name', async () => {
    const custom = createAdapter({
      name: 'geolocation',
      query: async () => ({ state: 'granted', supported: true }),
    })
    const manager = createPermissionManager({ adapters: [custom] })

    expect(manager.getAdapter('geolocation')).toBe(custom)
    await expect(manager.query('geolocation')).resolves.toEqual({
      state: 'granted',
      supported: true,
    })
  })

  it('should isolate managers from each other', () => {
    const manager = createPermissionManager({ builtins: false })
    const other = createPermissionManager({ builtins: false })
    const adapter = createAdapter({ name: 'only-here' })

    manager.register(adapter)

    expect(manager.has('only-here')).toBe(true)
    expect(other.has('only-here')).toBe(false)
    expect(manager.unregister('only-here')).toBe(true)
  })

  it('should expose custom adapters through query and watch', async () => {
    const listener = vi.fn()
    const unsubscribe = vi.fn()
    const manager = createPermissionManager({
      builtins: false,
      adapters: [
        createAdapter({
          name: 'custom',
          watch: async handler => {
            handler({ state: 'granted', supported: true })
            listener()
            return unsubscribe
          },
        }),
      ],
    })

    await expect(manager.query('custom')).resolves.toEqual({
      state: 'prompt',
      supported: true,
    })

    const off = await manager.watch('custom', () => undefined)
    expect(listener).toHaveBeenCalledTimes(1)
    off()
    expect(unsubscribe).toHaveBeenCalledTimes(1)
  })
})
