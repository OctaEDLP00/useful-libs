import { describe, expect, it, vi } from 'vitest'
import {
  createPermissionManager,
  PermissionAdapterError,
  PermissionQueryError,
  type PermissionAdapter,
} from '../src/index.js'
import { FakePermissionStatus, stubNavigator, stubPermissions } from './utils/browser.js'

function createAdapter(
  overrides: Partial<PermissionAdapter> & { name: string },
): PermissionAdapter {
  return {
    isSupported: () => true,
    query: async () => ({ state: 'prompt', supported: true }),
    ...overrides,
  }
}

describe('permissions.query', () => {
  it.each(['granted', 'denied', 'prompt'] as const)(
    'should normalize the native "%s" state',
    async state => {
      stubPermissions(() => new FakePermissionStatus(state))
      const manager = createPermissionManager()

      await expect(manager.query('geolocation')).resolves.toEqual({ state, supported: true })
    },
  )

  it('should report an unavailable Permissions API', async () => {
    stubNavigator({})
    const manager = createPermissionManager()

    await expect(manager.query('geolocation')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'api-unavailable',
    })
  })

  it('should report an unsupported descriptor when the query rejects with TypeError', async () => {
    stubNavigator({
      permissions: {
        query: async () => {
          throw new TypeError('unsupported descriptor')
        },
      },
    })
    const manager = createPermissionManager()

    await expect(manager.query('camera')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'descriptor-unsupported',
    })
  })

  it('should throw PermissionQueryError and preserve the cause for unexpected failures', async () => {
    const cause = new Error('boom')
    stubNavigator({
      permissions: {
        query: async () => {
          throw cause
        },
      },
    })
    const manager = createPermissionManager()

    const error = await manager.query('geolocation').catch((value: unknown) => value)

    expect(error).toBeInstanceOf(PermissionQueryError)
    expect((error as PermissionQueryError).cause).toBe(cause)
    expect((error as PermissionQueryError).permission).toBe('geolocation')
  })

  it('should throw PermissionAdapterError for an invalid native state', async () => {
    stubNavigator({
      permissions: { query: async () => ({ state: 'unknown', addEventListener() {} }) },
    })
    const manager = createPermissionManager()

    await expect(manager.query('geolocation')).rejects.toBeInstanceOf(PermissionAdapterError)
  })

  it('should resolve unknown descriptors as unsupported', async () => {
    const manager = createPermissionManager({ builtins: false })

    await expect(manager.query('nope')).resolves.toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'descriptor-unsupported',
    })
  })
})

describe('permissions.queryMany', () => {
  it('should preserve keys and keep unsupported results', async () => {
    stubPermissions(descriptor => {
      if (descriptor.name === 'camera') throw new TypeError('nope')
      return new FakePermissionStatus('granted')
    })
    vi.stubGlobal('Notification', { permission: 'default', requestPermission: vi.fn() })
    const manager = createPermissionManager()

    const results = await manager.queryMany(['geolocation', 'camera', 'notifications'])

    expect(Object.keys(results)).toEqual(['geolocation', 'camera', 'notifications'])
    expect(results.geolocation).toEqual({ state: 'granted', supported: true })
    expect(results.camera).toEqual({
      state: 'unsupported',
      supported: false,
      reason: 'descriptor-unsupported',
    })
    expect(results.notifications.state).toBe('prompt')
  })

  it('should deduplicate names', async () => {
    const queries: Array<string> = []
    stubNavigator({
      permissions: {
        query: async (descriptor: { name: string }) => {
          queries.push(descriptor.name)
          return new FakePermissionStatus('granted')
        },
      },
    })
    const manager = createPermissionManager()

    const results = await manager.queryMany(['geolocation', 'geolocation'])

    expect(queries).toEqual(['geolocation'])
    expect(Object.keys(results)).toEqual(['geolocation'])
  })

  it('should run sequentially when requested', async () => {
    const order: Array<string> = []
    const manager = createPermissionManager({
      builtins: false,
      adapters: [
        createAdapter({
          name: 'a',
          query: async () => {
            order.push('a:start')
            await Promise.resolve()
            order.push('a:end')
            return { state: 'granted', supported: true }
          },
        }),
        createAdapter({
          name: 'b',
          query: async () => {
            order.push('b:start')
            await Promise.resolve()
            order.push('b:end')
            return { state: 'granted', supported: true }
          },
        }),
      ],
    })

    await manager.queryMany(['a', 'b'], { sequential: true })
    expect(order).toEqual(['a:start', 'a:end', 'b:start', 'b:end'])

    order.length = 0
    await manager.queryMany(['a', 'b'])
    expect(order).toEqual(['a:start', 'b:start', 'a:end', 'b:end'])
  })
})
